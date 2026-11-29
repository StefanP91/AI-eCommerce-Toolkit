<x-mail::message>
# Confirm your email

Hello {{ $userName }},

Please confirm your email address to unlock Pro checkout and keep your account secure.

<x-mail::button :url="$url">
Confirm email
</x-mail::button>

This link expires in 60 minutes. Free tools work without confirmation.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
