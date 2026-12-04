const fs = require('node:fs');
const crypto = require('node:crypto');
const path = require('node:path');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const sourceDirectory = path.join(root, 'public', 'assets');
const outputDirectory = path.join(sourceDirectory, 'legacy');
const files = [
    'account-workflows.js',
    'admin.js',
    'app.js',
    'deposit-receipt.js',
    'franchising.js',
    'install-popup.js',
    'investment-plans.js',
    'korea-raffle.js',
    'menu-preview.js',
    'push-notifications.js',
];
const staticAssets = [
    'admin.css',
    'deposit-receipt.css',
    'fonts.css',
    'install-popup.css',
    'style.css',
    'visitor-verification.css',
    'visitor-verification.js',
];

fs.mkdirSync(outputDirectory, { recursive: true });
const manifest = {};

for (const file of files) {
    const result = babel.transformFileSync(path.join(sourceDirectory, file), {
        presets: [[require.resolve('@babel/preset-env'), {
            targets: { chrome: '74' },
            modules: false,
        }]],
        sourceType: 'script',
    });

    const output = result.code + '\n';
    fs.writeFileSync(path.join(outputDirectory, file), output);
    const version = crypto.createHash('sha256').update(output).digest('hex').slice(0, 16);
    manifest[file] = `/assets/legacy/${file}?v=${version}`;
}

for (const file of staticAssets) {
    const contents = fs.readFileSync(path.join(sourceDirectory, file));
    const version = crypto.createHash('sha256').update(contents).digest('hex').slice(0, 16);
    manifest[file] = `/assets/${file}?v=${version}`;
}

fs.writeFileSync(
    path.join(outputDirectory, 'manifest.json'),
    JSON.stringify(manifest, null, 2) + '\n',
);
