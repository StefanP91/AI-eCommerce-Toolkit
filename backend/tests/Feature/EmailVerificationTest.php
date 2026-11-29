<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\URL;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_sends_verification_notification(): void
    {
        Notification::fake();

        $response = $this->postJson('/api/register', [
            'name' => 'New User',
            'email' => 'new@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        $response->assertCreated();
        $this->assertNull($response->json('user.email_verified_at'));

        $user = User::where('email', 'new@example.com')->firstOrFail();
        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_signed_link_marks_email_verified_and_redirects(): void
    {
        $user = User::factory()->unverified()->create();

        $url = URL::temporarySignedRoute(
            'verification.verify',
            now()->addMinutes(60),
            ['id' => $user->id, 'hash' => sha1($user->email)]
        );

        $this->get($url)
            ->assertRedirect(rtrim((string) config('app.frontend_url'), '/').'/dashboard?verified=1');

        $this->assertNotNull($user->fresh()->email_verified_at);
    }

    public function test_checkout_requires_verified_email(): void
    {
        $user = User::factory()->unverified()->create([
            'plan' => 'free',
            'status' => 'active',
        ]);
        Sanctum::actingAs($user);

        $this->postJson('/api/billing/checkout')
            ->assertStatus(422)
            ->assertJsonPath('email_verification_required', true);
    }

    public function test_resend_verification_email(): void
    {
        Notification::fake();

        $user = User::factory()->unverified()->create(['status' => 'active']);
        Sanctum::actingAs($user);

        $this->postJson('/api/email/verification-notification')
            ->assertOk()
            ->assertJsonPath('message', 'Verification link sent.');

        Notification::assertSentTo($user, VerifyEmail::class);
    }
}
