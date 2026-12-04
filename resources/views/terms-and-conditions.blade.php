<!doctype html>
<html lang="en">
<head>
    @php($assetManifest = json_decode(file_get_contents(public_path('assets/legacy/manifest.json')), true, 512, JSON_THROW_ON_ERROR))
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#f4ad19">
    <meta name="description" content="Mom's Touch Philippines website terms and conditions">
    <title>Mom's Touch PH Website Terms and Conditions</title>
    <link rel="icon" type="image/png" sizes="512x512" href="/assets/home-screen-icon-512.png">
    <link rel="stylesheet" href="{{ $assetManifest['fonts.css'] }}">
    <link rel="stylesheet" href="{{ $assetManifest['style.css'] }}">
    <style>
        body { background: #f7f8fa; color: #343b48; }
        .terms-page { width: min(860px, calc(100% - 32px)); margin: 32px auto 64px; }
        .terms-card { background: #fff; border: 1px solid #e7eaf0; border-radius: 20px; padding: clamp(24px, 5vw, 56px); box-shadow: 0 12px 36px rgba(31, 41, 55, .06); }
        .terms-card h1 { margin: 0 0 8px; font-size: clamp(28px, 5vw, 42px); }
        .terms-card h2 { margin-top: 36px; }
        .terms-card p, .terms-card li { line-height: 1.75; }
        .terms-card a { color: #9d5900; }
        .terms-back { display: inline-block; margin-bottom: 18px; color: #343b48; text-decoration: none; font-weight: 700; }
        @media (max-width: 640px) {
            .terms-page { width: calc(100% - 20px); margin-top: 10px; }
            .terms-card { padding: 20px 16px; border-radius: 14px; overflow-wrap: anywhere; }
            .terms-card h1 { font-size: 28px; line-height: 1.15; }
            .terms-card h2 { margin-top: 28px; line-height: 1.25; }
            .terms-card p, .terms-card li { font-size: 14px; line-height: 1.65; }
            .terms-card table { display: block; width: 100%; table-layout: fixed; overflow-x: hidden; white-space: normal; }
            .terms-card th, .terms-card td { padding: 7px 5px; font-size: 12px; line-height: 1.45; overflow-wrap: anywhere; }
        }
    </style>
</head>
<body>
    <main class="terms-page">
        <a class="terms-back" href="/#/dashboard">← Back to Mom’s Touch</a>
        <article class="terms-card">
            {!! $content !!}
        </article>
    </main>
</body>
</html>
