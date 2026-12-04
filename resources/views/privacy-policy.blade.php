<!doctype html>
<html lang="en">
<head>
    @php($assetManifest = json_decode(file_get_contents(public_path('assets/legacy/manifest.json')), true, 512, JSON_THROW_ON_ERROR))
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#f4ad19">
    <meta name="description" content="Mom's Touch Philippines website privacy policy">
    <title>Mom's Touch PH Website Privacy Policy</title>
    <link rel="icon" type="image/png" sizes="512x512" href="/assets/home-screen-icon-512.png">
    <link rel="stylesheet" href="{{ $assetManifest['fonts.css'] }}">
    <link rel="stylesheet" href="{{ $assetManifest['style.css'] }}">
    <style>
        body { background: #f7f8fa; color: #343b48; }
        .privacy-page { width: min(860px, calc(100% - 32px)); margin: 32px auto 64px; }
        .privacy-card { background: #fff; border: 1px solid #e7eaf0; border-radius: 20px; padding: clamp(24px, 5vw, 56px); box-shadow: 0 12px 36px rgba(31, 41, 55, .06); }
        .privacy-card h1 { margin: 0 0 8px; font-size: clamp(28px, 5vw, 42px); }
        .privacy-card h2 { margin-top: 36px; }
        .privacy-card p, .privacy-card li { line-height: 1.75; }
        .privacy-card table { width: 100%; border-collapse: collapse; table-layout: fixed; margin: 18px 0 28px; }
        .privacy-card th, .privacy-card td { border: 1px solid #e7eaf0; padding: 10px 12px; text-align: left; vertical-align: top; overflow-wrap: anywhere; word-break: normal; }
        .privacy-card th { background: #f7f8fa; }
        .privacy-card a { color: #9d5900; }
        .privacy-back { display: inline-block; margin-bottom: 18px; color: #343b48; text-decoration: none; font-weight: 700; }
        @media (max-width: 640px) {
            .privacy-page { width: calc(100% - 20px); margin-top: 10px; }
            .privacy-card { padding: 20px 12px; border-radius: 14px; overflow: hidden; }
            .privacy-card table { display: block; width: 100%; table-layout: fixed; overflow-x: hidden; white-space: normal; }
            .privacy-card thead { display: table-header-group; }
            .privacy-card tbody { display: table-row-group; }
            .privacy-card tr { display: table-row; }
            .privacy-card th, .privacy-card td { display: table-cell; width: auto; padding: 7px 5px; font-size: 12px; line-height: 1.45; }
        }
    </style>
</head>
<body>
    <main class="privacy-page">
        <a class="privacy-back" href="/#/dashboard">← Back to Mom’s Touch</a>
        <article class="privacy-card">
            {!! $content !!}
        </article>
    </main>
</body>
</html>
