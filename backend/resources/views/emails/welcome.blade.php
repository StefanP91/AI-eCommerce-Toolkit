<x-mail::message>
# Welcome, {{ $userName }}

Thanks for creating your AI Commerce Suite account. You can start optimizing product titles, descriptions, meta tags, and more from your dashboard.

<x-mail::button :url="$dashboardUrl">
Open dashboard
</x-mail::button>

If you did not create this account, you can ignore this email.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
