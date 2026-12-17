@extends(config('chatify.web.layout', 'Chatify::layouts.app'))

@php
    $versionedChatifyAsset = static function (string $url): string {
        $path = public_path(ltrim((string) parse_url($url, PHP_URL_PATH), '/'));

        return is_file($path) ? $url.'?v='.filemtime($path) : $url;
    };
@endphp

@push('styles')
    <link rel="stylesheet" href="{{ $versionedChatifyAsset($assetCss) }}">
@endpush

@section('content')
    @php
        $chatifyBoot['polling'] = [
            'enabled' => (bool) config('chatify.polling.enabled', true),
            'intervalMs' => max(1000, (int) config('chatify.polling.interval_ms', 4000)),
        ];
    @endphp
    <div id="chatify-app" data-config='@json($chatifyBoot)'></div>
    <script src="{{ $versionedChatifyAsset($assetJs) }}" defer></script>
@endsection
