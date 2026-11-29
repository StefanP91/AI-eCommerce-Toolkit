<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class AiClientService
{
    public function provider(): string
    {
        return config('services.ai.provider', 'gemini');
    }

    public function isConfigured(): bool
    {
        return $this->providerChain() !== [];
    }

    /**
     * @param  array<int, array{role: string, content: string|array}>  $messages
     * @param  array{temperature?: float, timeout?: int}  $options
     * @return array{ok: bool, data?: array, error?: string, code?: string}
     */
    public function chatJson(array $messages, array $options = []): array
    {
        $chain = $this->providerChain();

        if ($chain === []) {
            return ['ok' => false, 'error' => 'AI API key is not configured.', 'code' => 'missing_api_key'];
        }

        $last = ['ok' => false, 'error' => 'All AI providers failed.', 'code' => 'api_error'];
        $preferred = $this->provider();

        foreach ($chain as $provider) {
            $result = match ($provider) {
                'openai' => $this->openAiCompatibleChatJson(
                    $messages,
                    $options,
                    'https://api.openai.com/v1/chat/completions',
                    (string) config('services.openai.api_key'),
                    $this->modelChain(
                        (string) config('services.openai.model', 'gpt-4o-mini'),
                        (string) config('services.openai.model_fallbacks', ''),
                        ['gpt-4o-mini', 'gpt-4.1-mini']
                    ),
                    'openai',
                    true,
                ),
                'groq' => $this->openAiCompatibleChatJson(
                    $messages,
                    $options,
                    'https://api.groq.com/openai/v1/chat/completions',
                    (string) config('services.groq.api_key'),
                    $this->modelChain(
                        (string) config('services.groq.model', 'openai/gpt-oss-20b'),
                        (string) config('services.groq.model_fallbacks', ''),
                        ['openai/gpt-oss-20b', 'openai/gpt-oss-120b', 'qwen/qwen3.8-27b']
                    ),
                    'groq',
                    true,
                ),
                'openrouter' => $this->openAiCompatibleChatJson(
                    $messages,
                    $options,
                    'https://openrouter.ai/api/v1/chat/completions',
                    (string) config('services.openrouter.api_key'),
                    $this->modelChain(
                        (string) config('services.openrouter.model', 'liquid/lfm-3-1.7b:free'),
                        (string) config('services.openrouter.model_fallbacks', ''),
                        [
                            'liquid/lfm-3-1.7b:free',
                            'google/gemma-4-31b-it:free',
                            'google/gemma-4-26b-a4b-it:free',
                            'nvidia/nemotron-3.5-lightning:free',
                        ]
                    ),
                    'openrouter',
                    true,
                ),
                default => $this->geminiChatJson($messages, $options),
            };

            if ($result['ok'] ?? false) {
                if ($provider !== $preferred) {
                    Log::warning('AI provider fallback used', [
                        'preferred' => $preferred,
                        'provider' => $provider,
                    ]);
                }

                return $result;
            }

            $last = $result;
            Log::warning('AI provider attempt failed', [
                'provider' => $provider,
                'error' => $result['error'] ?? 'unknown',
            ]);
        }

        return $last;
    }

    /**
     * @param  array{temperature?: float, timeout?: int}  $options
     * @return array{ok: bool, data?: array, error?: string, code?: string}
     */
    public function chatJsonWithImage(
        string $userPrompt,
        ?string $systemPrompt,
        string $imageBase64,
        string $mimeType,
        array $options = [],
    ): array {
        if (! $this->isConfigured()) {
            return ['ok' => false, 'error' => 'AI API key is not configured.', 'code' => 'missing_api_key'];
        }

        $chain = array_values(array_filter(
            $this->providerChain(),
            fn (string $provider) => in_array($provider, ['gemini', 'openai'], true)
        ));

        $last = ['ok' => false, 'error' => 'All vision providers failed.', 'code' => 'api_error'];
        $preferred = $this->provider();

        foreach ($chain as $provider) {
            $result = match ($provider) {
                'openai' => $this->openAiVisionJson($userPrompt, $imageBase64, $mimeType, $options),
                default => $this->geminiVisionJson($userPrompt, $systemPrompt, $imageBase64, $mimeType, $options),
            };

            if ($result['ok'] ?? false) {
                if ($provider !== $preferred) {
                    Log::warning('AI vision provider fallback used', [
                        'preferred' => $preferred,
                        'provider' => $provider,
                    ]);
                }

                return $result;
            }

            $last = $result;
        }

        return $last;
    }

    /**
     * Ordered unique providers that have API keys configured.
     *
     * @return list<string>
     */
    private function providerChain(): array
    {
        $preferred = $this->provider();
        $fromEnv = array_values(array_filter(array_map(
            'trim',
            explode(',', (string) config('services.ai.fallback_providers', 'gemini,groq,openrouter,openai'))
        )));

        $ordered = [];
        $seen = [];
        foreach ([$preferred, ...$fromEnv] as $provider) {
            $key = strtolower($provider);
            if ($provider === '' || isset($seen[$key]) || ! $this->providerHasKey($key)) {
                continue;
            }
            $seen[$key] = true;
            $ordered[] = $key;
        }

        return $ordered;
    }

    private function providerHasKey(string $provider): bool
    {
        return match ($provider) {
            'openai' => ! empty(config('services.openai.api_key')),
            'groq' => ! empty(config('services.groq.api_key')),
            'openrouter' => ! empty(config('services.openrouter.api_key')),
            'gemini' => ! empty(config('services.gemini.api_key')),
            default => false,
        };
    }

    /**
     * @param  array<int, array{role: string, content: string|array}>  $messages
     * @param  array{temperature?: float, timeout?: int}  $options
     * @param  list<string>  $models
     * @return array{ok: bool, data?: array, error?: string, code?: string}
     */
    private function openAiCompatibleChatJson(
        array $messages,
        array $options,
        string $endpoint,
        string $apiKey,
        array $models,
        string $label,
        bool $forceJsonObject,
    ): array {
        if ($apiKey === '' || $models === []) {
            return ['ok' => false, 'error' => ucfirst($label).' is not configured.', 'code' => 'missing_api_key'];
        }

        $normalizedMessages = $this->normalizeOpenAiMessages($messages);
        $last = ['ok' => false, 'error' => ucfirst($label).' request failed', 'code' => 'api_error'];

        foreach ($models as $model) {
            try {
                $payload = [
                    'model' => $model,
                    'messages' => $normalizedMessages,
                    'temperature' => $options['temperature'] ?? 0.7,
                ];

                if ($forceJsonObject) {
                    $payload['response_format'] = ['type' => 'json_object'];
                }

                $request = Http::withToken($apiKey)->timeout($options['timeout'] ?? 90);

                if ($label === 'openrouter') {
                    $request = $request->withHeaders([
                        'HTTP-Referer' => (string) config('app.url', 'http://localhost'),
                        'X-Title' => (string) config('app.name', 'AI Commerce Suite'),
                    ]);
                }

                $response = $request->post($endpoint, $payload);

                if (! $response->successful()) {
                    $error = $response->json('error.message') ?? (ucfirst($label).' request failed');
                    $code = $response->json('error.code') ?? $response->json('error.type') ?? 'api_error';
                    Log::warning(ucfirst($label).' API error', [
                        'model' => $model,
                        'status' => $response->status(),
                        'body' => $response->body(),
                    ]);
                    $last = ['ok' => false, 'error' => $error, 'code' => (string) $code];

                    if ($this->shouldTryNextCompatibleModel($last, $response->status())) {
                        continue;
                    }

                    return $last;
                }

                $content = (string) $response->json('choices.0.message.content');
                $parsed = $this->decodeJsonContent($content);

                if (! is_array($parsed)) {
                    $last = ['ok' => false, 'error' => 'Invalid JSON response from '.$label.'.', 'code' => 'invalid_response'];
                    continue;
                }

                if ($model !== $models[0]) {
                    Log::warning(ucfirst($label).' fallback model used', [
                        'preferred' => $models[0],
                        'model' => $model,
                    ]);
                }

                return ['ok' => true, 'data' => $parsed];
            } catch (\Exception $e) {
                Log::warning(ucfirst($label).' request failed', [
                    'model' => $model,
                    'message' => $e->getMessage(),
                ]);
                $last = ['ok' => false, 'error' => $e->getMessage(), 'code' => 'api_error'];
            }
        }

        return $last;
    }

    /**
     * @param  array<int, array{role: string, content: string|array}>  $messages
     * @return list<array{role: string, content: string}>
     */
    private function normalizeOpenAiMessages(array $messages): array
    {
        $normalized = [];

        foreach ($messages as $message) {
            $normalized[] = [
                'role' => $message['role'],
                'content' => $this->messageContentToText($message['content']),
            ];
        }

        return $normalized;
    }

    private function openAiVisionJson(string $userPrompt, string $imageBase64, string $mimeType, array $options): array
    {
        $apiKey = (string) config('services.openai.api_key');
        if ($apiKey === '') {
            return ['ok' => false, 'error' => 'OpenAI is not configured.', 'code' => 'missing_api_key'];
        }

        $dataUrl = 'data:'.$mimeType.';base64,'.$imageBase64;
        $models = $this->modelChain(
            (string) config('services.openai.model', 'gpt-4o-mini'),
            (string) config('services.openai.model_fallbacks', ''),
            ['gpt-4o-mini']
        );
        $last = ['ok' => false, 'error' => 'OpenAI vision request failed', 'code' => 'api_error'];

        foreach ($models as $model) {
            try {
                $response = Http::withToken($apiKey)
                    ->timeout($options['timeout'] ?? 60)
                    ->post('https://api.openai.com/v1/chat/completions', [
                        'model' => $model,
                        'messages' => [[
                            'role' => 'user',
                            'content' => [
                                ['type' => 'text', 'text' => $userPrompt],
                                ['type' => 'image_url', 'image_url' => ['url' => $dataUrl]],
                            ],
                        ]],
                        'response_format' => ['type' => 'json_object'],
                        'temperature' => $options['temperature'] ?? 0.4,
                    ]);

                if (! $response->successful()) {
                    $error = $response->json('error.message') ?? 'OpenAI vision request failed';
                    $code = $response->json('error.code') ?? 'api_error';
                    $last = ['ok' => false, 'error' => $error, 'code' => (string) $code];
                    if ($this->shouldTryNextCompatibleModel($last, $response->status())) {
                        continue;
                    }

                    return $last;
                }

                $parsed = $this->decodeJsonContent((string) $response->json('choices.0.message.content'));
                if (! is_array($parsed)) {
                    $last = ['ok' => false, 'error' => 'Invalid JSON response from OpenAI.', 'code' => 'invalid_response'];
                    continue;
                }

                return ['ok' => true, 'data' => $parsed];
            } catch (\Exception $e) {
                $last = ['ok' => false, 'error' => $e->getMessage(), 'code' => 'api_error'];
            }
        }

        return $last;
    }

    private function geminiChatJson(array $messages, array $options): array
    {
        $systemInstruction = null;
        $contents = [];

        foreach ($messages as $message) {
            if ($message['role'] === 'system') {
                $systemInstruction = [
                    'parts' => [['text' => (string) $message['content']]],
                ];
                continue;
            }

            $role = $message['role'] === 'assistant' ? 'model' : 'user';
            $contents[] = [
                'role' => $role,
                'parts' => [['text' => $this->messageContentToText($message['content'])]],
            ];
        }

        if (empty($contents)) {
            return ['ok' => false, 'error' => 'No user messages provided.', 'code' => 'invalid_request'];
        }

        $body = [
            'contents' => $contents,
            'generationConfig' => [
                'responseMimeType' => 'application/json',
                'temperature' => $options['temperature'] ?? 0.7,
            ],
        ];

        if ($systemInstruction) {
            $body['systemInstruction'] = $systemInstruction;
        }

        return $this->geminiRequestWithModelFallback($body, $options['timeout'] ?? 90);
    }

    private function geminiVisionJson(
        string $userPrompt,
        ?string $systemPrompt,
        string $imageBase64,
        string $mimeType,
        array $options,
    ): array {
        $body = [
            'contents' => [[
                'role' => 'user',
                'parts' => [
                    ['text' => $userPrompt],
                    ['inline_data' => ['mime_type' => $mimeType, 'data' => $imageBase64]],
                ],
            ]],
            'generationConfig' => [
                'responseMimeType' => 'application/json',
                'temperature' => $options['temperature'] ?? 0.4,
            ],
        ];

        if ($systemPrompt) {
            $body['systemInstruction'] = ['parts' => [['text' => $systemPrompt]]];
        }

        return $this->geminiRequestWithModelFallback($body, $options['timeout'] ?? 60);
    }

    /**
     * @return array{ok: bool, data?: array, error?: string, code?: string}
     */
    private function geminiRequestWithModelFallback(array $body, int $timeout): array
    {
        $apiKey = (string) config('services.gemini.api_key');
        if ($apiKey === '') {
            return ['ok' => false, 'error' => 'Gemini is not configured.', 'code' => 'missing_api_key'];
        }

        $preferred = (string) config('services.gemini.model', 'gemini-2.5-flash');
        $last = ['ok' => false, 'error' => 'Gemini request failed', 'code' => 'api_error'];

        foreach ($this->geminiModelChain($preferred) as $model) {
            try {
                $response = Http::timeout($timeout)
                    ->withHeaders(['x-goog-api-key' => $apiKey])
                    ->post(
                        "https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent",
                        $body,
                    );

                $parsed = $this->parseGeminiResponse($response, $model);

                if ($parsed['ok'] ?? false) {
                    if ($model !== $preferred) {
                        Log::warning('Gemini fallback model used', [
                            'preferred' => $preferred,
                            'model' => $model,
                        ]);
                    }

                    return $parsed;
                }

                $last = $parsed;

                if ($this->shouldTryNextGeminiModel($parsed, $response->status())) {
                    continue;
                }

                return $parsed;
            } catch (\Exception $e) {
                Log::warning('Gemini request failed', [
                    'model' => $model,
                    'message' => $e->getMessage(),
                ]);
                $last = ['ok' => false, 'error' => $e->getMessage(), 'code' => 'api_error'];
            }
        }

        return $last;
    }

    /**
     * @return list<string>
     */
    private function geminiModelChain(string $preferred): array
    {
        return $this->modelChain(
            $preferred,
            (string) config('services.gemini.model_fallbacks', ''),
            [
                'gemini-2.5-flash-lite',
                'gemini-2.0-flash',
                'gemini-2.0-flash-lite',
                'gemini-2.5-flash',
                'gemini-flash-latest',
            ]
        );
    }

    /**
     * @param  list<string>  $defaults
     * @return list<string>
     */
    private function modelChain(string $preferred, string $fallbackCsv, array $defaults): array
    {
        $fromEnv = array_values(array_filter(array_map('trim', explode(',', $fallbackCsv))));
        $seen = [];
        $chain = [];

        foreach ([$preferred, ...$fromEnv, ...$defaults] as $model) {
            $key = strtolower($model);
            if ($model === '' || isset($seen[$key])) {
                continue;
            }
            $seen[$key] = true;
            $chain[] = $model;
        }

        return $chain;
    }

    /**
     * @param  array{ok: bool, error?: string, code?: string}  $parsed
     */
    private function shouldTryNextGeminiModel(array $parsed, int $status): bool
    {
        return $this->shouldTryNextCompatibleModel($parsed, $status);
    }

    /**
     * @param  array{ok: bool, error?: string, code?: string}  $parsed
     */
    private function shouldTryNextCompatibleModel(array $parsed, int $status): bool
    {
        if (in_array($status, [404, 429], true)) {
            return true;
        }

        $error = (string) ($parsed['error'] ?? '');
        $code = (string) ($parsed['code'] ?? '');

        return (bool) preg_match('/RESOURCE_EXHAUSTED|quota|rate limit|not found|NOT_FOUND|model_not_found|insufficient_quota/i', $error.' '.$code);
    }

    private function parseGeminiResponse($response, ?string $model = null): array
    {
        if (! $response->successful()) {
            $error = $response->json('error.message') ?? 'Gemini request failed';
            $code = $response->json('error.status') ?? 'api_error';
            Log::warning('Gemini API error', [
                'model' => $model,
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return ['ok' => false, 'error' => $error, 'code' => $code];
        }

        $text = $response->json('candidates.0.content.parts.0.text');
        $parsed = $this->decodeJsonContent((string) $text);

        if (! is_array($parsed)) {
            return ['ok' => false, 'error' => 'Invalid JSON response from Gemini.', 'code' => 'invalid_response'];
        }

        return ['ok' => true, 'data' => $parsed];
    }

    private function decodeJsonContent(string $content): ?array
    {
        $content = trim($content);
        if ($content === '') {
            return null;
        }

        $parsed = json_decode($content, true);
        if (is_array($parsed)) {
            return $parsed;
        }

        if (preg_match('/\{.*\}/s', $content, $matches)) {
            $parsed = json_decode($matches[0], true);
            if (is_array($parsed)) {
                return $parsed;
            }
        }

        return null;
    }

    private function messageContentToText(string|array $content): string
    {
        if (is_string($content)) {
            return $content;
        }

        // Vision-style content arrays are left for providers that support them.
        if (isset($content[0]) && is_array($content[0]) && isset($content[0]['type'])) {
            return json_encode($content, JSON_UNESCAPED_UNICODE) ?: '';
        }

        return json_encode($content, JSON_UNESCAPED_UNICODE) ?: '';
    }
}
