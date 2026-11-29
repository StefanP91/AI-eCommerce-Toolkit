<?php

namespace App\Mail;

use App\Models\User;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ProUpgradedMail extends Mailable
{
    use Queueable, SerializesModels;

    /**
     * @var list<string>
     */
    public array $benefits = [
        'Unlimited AI generations',
        'Unlimited saved products',
        'Everything in Free',
        'Store connect & SEO overview',
        'Bulk upload (up to 100 rows)',
        'Priority support',
        'Early access to new tools',
    ];

    public function __construct(public User $user) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "You're Pro — welcome to unlimited AI Commerce Suite",
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.pro-upgraded',
            with: [
                'userName' => $this->user->name,
                'benefits' => $this->benefits,
                'dashboardUrl' => rtrim((string) config('app.frontend_url'), '/').'/dashboard',
            ],
        );
    }
}
