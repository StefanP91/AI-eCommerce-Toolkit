<x-mail::message>
# Congratulations, {{ $userName }} — you're Pro

Your AI Commerce Suite Pro plan is active. Here’s what you unlocked:

@foreach ($benefits as $benefit)
- {{ $benefit }}
@endforeach

<x-mail::button :url="$dashboardUrl">
Open dashboard
</x-mail::button>

Thanks for upgrading,<br>
{{ config('app.name') }}
</x-mail::message>
