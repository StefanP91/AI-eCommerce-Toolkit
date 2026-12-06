<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\WelcomeMail;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;

class GoogleAuthController extends Controller
{
    public function redirect(Request $request): RedirectResponse
    {
        if (! $this->isConfigured()) {
            return $this->frontendRedirect('error', 'Google sign-in is not configured.');
        }

        $plan = $request->query('plan') === 'pro' ? 'pro' : 'free';
        $state = Str::random(40);

        Cache::put("google_oauth_state:{$state}", [
            'plan' => $plan,
        ], now()->addMinutes(15));

        return Socialite::driver('google')
            ->stateless()
            ->scopes(['openid', 'profile', 'email'])
            ->with(['state' => $state, 'prompt' => 'select_account'])
            ->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        if (! $this->isConfigured()) {
            return $this->frontendRedirect('error', 'Google sign-in is not configured.');
        }

        if ($request->query('error')) {
            return $this->frontendRedirect('error', 'Google sign-in was cancelled.');
        }

        $state = (string) $request->query('state', '');
        $statePayload = $state !== '' ? Cache::pull("google_oauth_state:{$state}") : null;

        if (! is_array($statePayload)) {
            return $this->frontendRedirect('error', 'Google sign-in expired. Please try again.');
        }

        try {
            $googleUser = Socialite::driver('google')->stateless()->user();
        } catch (\Throwable $e) {
            Log::warning('Google OAuth callback failed', ['error' => $e->getMessage()]);

            return $this->frontendRedirect('error', 'Google sign-in failed. Please try again.');
        }

        $email = strtolower(trim((string) $googleUser->getEmail()));
        $googleId = (string) $googleUser->getId();

        if ($email === '' || $googleId === '') {
            return $this->frontendRedirect('error', 'Google did not return a valid account email.');
        }

        $user = User::query()->where('google_id', $googleId)->first();

        if (! $user) {
            $user = User::query()->where('email', $email)->first();
        }

        $isNewUser = false;

        if ($user) {
            if (! $user->isActive()) {
                return $this->frontendRedirect('error', 'Your account has been suspended. Contact support.');
            }

            $updates = [
                'last_login_at' => now(),
            ];

            if (! $user->google_id) {
                $updates['google_id'] = $googleId;
            }

            if (! $user->email_verified_at) {
                $updates['email_verified_at'] = now();
            }

            if (! $user->name && $googleUser->getName()) {
                $updates['name'] = $googleUser->getName();
            }

            $user->update($updates);
        } else {
            $isNewUser = true;
            $user = User::create([
                'name' => $googleUser->getName() ?: Str::before($email, '@'),
                'email' => $email,
                'google_id' => $googleId,
                'password' => Str::password(32),
                'plan' => 'free',
                'email_verified_at' => now(),
                'last_login_at' => now(),
            ]);

            try {
                Mail::to($user->email)->send(new WelcomeMail($user));
            } catch (\Throwable $e) {
                Log::warning('Welcome email failed', [
                    'user_id' => $user->id,
                    'error' => $e->getMessage(),
                ]);
            }
        }

        $token = $user->createToken('auth-token')->plainTextToken;
        $plan = ($statePayload['plan'] ?? 'free') === 'pro' ? 'pro' : 'free';
        $code = Str::random(64);

        Cache::put("google_auth_code:{$code}", [
            'token' => $token,
            'user_id' => $user->id,
            'plan' => $isNewUser ? $plan : 'free',
            'is_new' => $isNewUser,
        ], now()->addMinutes(2));

        return $this->frontendRedirect('success', null, [
            'code' => $code,
        ]);
    }

    public function exchange(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'code' => ['required', 'string', 'max:128'],
        ]);

        $code = $validated['code'];
        $codeKey = "google_auth_code:{$code}";
        $resultKey = "google_auth_result:{$code}";

        $cachedResult = Cache::get($resultKey);
        if (is_array($cachedResult) && ! empty($cachedResult['token'])) {
            return response()->json($cachedResult);
        }

        // Use get+forget (not pull) so concurrent React Strict Mode calls can all read the code.
        $payload = Cache::get($codeKey);

        if (! is_array($payload) || empty($payload['token'])) {
            $cachedResult = Cache::get($resultKey);
            if (is_array($cachedResult) && ! empty($cachedResult['token'])) {
                return response()->json($cachedResult);
            }

            return response()->json([
                'message' => 'Google sign-in expired. Please try again.',
            ], 422);
        }

        $user = User::query()->find($payload['user_id'] ?? null);

        if (! $user || ! $user->isActive()) {
            return response()->json([
                'message' => 'Unable to complete Google sign-in.',
            ], 422);
        }

        $response = [
            'user' => $user,
            'token' => $payload['token'],
            'plan' => ($payload['plan'] ?? 'free') === 'pro' ? 'pro' : 'free',
            'is_new' => (bool) ($payload['is_new'] ?? false),
        ];

        Cache::put($resultKey, $response, now()->addMinutes(2));
        Cache::forget($codeKey);

        return response()->json($response);
    }

    private function isConfigured(): bool
    {
        return filled(config('services.google.client_id'))
            && filled(config('services.google.client_secret'))
            && filled(config('services.google.redirect'));
    }

    private function frontendRedirect(string $status, ?string $message = null, array $extra = []): RedirectResponse
    {
        $base = rtrim((string) config('app.frontend_url', env('FRONTEND_URL', 'http://localhost:5173')), '/');
        $query = array_filter([
            'status' => $status,
            'message' => $message,
            ...$extra,
        ], fn ($value) => $value !== null && $value !== '');

        return redirect()->away($base.'/auth/google/callback?'.http_build_query($query));
    }
}
