<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" dir="{{ in_array(app()->getLocale(), config('chatify.rtl_locales', ['ar']), true) ? 'rtl' : 'ltr' }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <script>
        // Chatify's send flow generates optimistic message ids with
        // crypto.randomUUID(), which is unavailable in insecure contexts
        // (plain http), silently breaking message sending there.
        if (typeof crypto !== 'undefined' && typeof crypto.randomUUID !== 'function' && typeof crypto.getRandomValues === 'function') {
            crypto.randomUUID = function () {
                var b = new Uint8Array(16);
                crypto.getRandomValues(b);
                b[6] = (b[6] & 0x0f) | 0x40;
                b[8] = (b[8] & 0x3f) | 0x80;
                var h = Array.from(b, function (x) { return x.toString(16).padStart(2, '0'); }).join('');
                return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20);
            };
        }
    </script>
    <title>{{ __('chatify::chatify.ui.app_name', ['name' => config('chatify.name', 'Chatify Messenger')]) }}</title>
    @stack('styles')
</head>
<body class="chatify:antialiased chatify:m-0 chatify:overflow-hidden" style="overscroll-behavior: none; touch-action: manipulation;">
    @yield('content')
</body>
</html>
