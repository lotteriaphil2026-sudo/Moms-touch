const fs = require('node:fs');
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

fs.mkdirSync(outputDirectory, { recursive: true });

for (const file of files) {
    const result = babel.transformFileSync(path.join(sourceDirectory, file), {
        presets: [[require.resolve('@babel/preset-env'), {
            targets: { chrome: '74' },
            modules: false,
        }]],
        sourceType: 'script',
    });

    fs.writeFileSync(path.join(outputDirectory, file), result.code + '\n');
}
