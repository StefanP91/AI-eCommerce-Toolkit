<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ClientError;
use App\Models\User;
use App\Services\VisitorGeoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Laravel\Sanctum\PersonalAccessToken;

class ClientErrorController extends Controller
{
    public function store(Request $request, VisitorGeoService $geo): JsonResponse
    {
        $validated = $request->validate([
            'type' => ['required', 'string', 'max:64'],
            'message' => ['required', 'string', 'max:1000'],
            'source' => ['nullable', 'string', 'max:500'],
            'line' => ['nullable', 'integer', 'min:0'],
            'column' => ['nullable', 'integer', 'min:0'],
            'url' => ['nullable', 'string', 'max:1000'],
            'path' => ['nullable', 'string', 'max:255'],
            'stack' => ['nullable', 'string', 'max:5000'],
        ]);

        if ($this->shouldIgnore($request, $validated)) {
            return response()->json(['ok' => true, 'ignored' => true]);
        }

        $visitorHash = $geo->visitorHash($request);
        $throttleKey = 'client_error_throttle:'.$visitorHash;
        $count = (int) Cache::get($throttleKey, 0);
        if ($count >= 30) {
            return response()->json(['ok' => true, 'throttled' => true]);
        }
        Cache::put($throttleKey, $count + 1, now()->addMinute());

        $user = $this->resolveUser($request);

        $existing = ClientError::query()
            ->where('visitor_hash', $visitorHash)
            ->where('type', $validated['type'])
            ->where('message', $validated['message'])
            ->when(
                ($validated['path'] ?? null) === null,
                fn ($q) => $q->whereNull('path'),
                fn ($q) => $q->where('path', $validated['path'])
            )
            ->where('created_at', '>=', now()->subHour())
            ->first();

        if ($existing) {
            $existing->update([
                'occurrences' => $existing->occurrences + 1,
                'last_seen_at' => now(),
                'stack' => $validated['stack'] ?? $existing->stack,
                'user_id' => $user?->id ?? $existing->user_id,
            ]);

            return response()->json(['ok' => true, 'id' => $existing->id, 'deduped' => true]);
        }

        $error = ClientError::create([
            ...$validated,
            'user_agent' => mb_substr((string) $request->userAgent(), 0, 500),
            'user_id' => $user?->id,
            'visitor_hash' => $visitorHash,
            'occurrences' => 1,
            'last_seen_at' => now(),
        ]);

        return response()->json(['ok' => true, 'id' => $error->id], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $errors = ClientError::query()
            ->with('user:id,name,email')
            ->when($request->query('type'), fn ($q, $type) => $q->where('type', $type))
            ->orderByDesc('last_seen_at')
            ->paginate(30);

        return response()->json($errors);
    }

    private function shouldIgnore(Request $request, array $validated): bool
    {
        $ua = strtolower((string) $request->userAgent());
        if (preg_match('/bot|crawl|spider|slurp|ahrefs|semrush|mj12|dotbot|bytespider|petalbot|facebookexternalhit/', $ua)) {
            return true;
        }

        $haystack = strtolower(($validated['message'] ?? '').' '.($validated['source'] ?? ''));

        return str_contains($haystack, 'googletagmanager.com')
            || str_contains($haystack, 'google-analytics.com')
            || str_contains($haystack, 'gtag/js');
    }

    private function resolveUser(Request $request): ?User
    {
        $token = $request->bearerToken();
        if (! $token) {
            return null;
        }

        return PersonalAccessToken::findToken($token)?->tokenable;
    }
}
