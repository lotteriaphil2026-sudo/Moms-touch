<?php
return [
    'financial_operations_enabled' => (bool) env('PORTAL_FINANCIAL_OPERATIONS_ENABLED', false),
    'registration_enabled' => (bool) env('PORTAL_REGISTRATION_ENABLED', false),
    'terms_version' => '2026-12-04',
    'deposit_qr_demo_mode' => (bool) env('PORTAL_DEPOSIT_QR_DEMO_MODE', false),
    'admin_member_classification_key' => env('ADMIN_MEMBER_CLASSIFICATION_KEY'),
    'visitor_verification' => [
        'site_key' => env('PORTAL_VISITOR_CAPTCHA_SITE_KEY'),
        'secret_key' => env('PORTAL_VISITOR_CAPTCHA_SECRET_KEY'),
    ],
    // Basis points are fractions of one percent: 60 bps = 0.60% per day.
    'referral_incentive_basis_points' => 500,
    'plans' => [
        'select' => ['name' => 'Mom’s Select', 'minimum_cents' => 500000, 'maximum_cents' => 4999999, 'daily_rate_bps' => 60, 'term_days' => 160],
        'prime' => ['name' => 'Mom’s Prime', 'minimum_cents' => 5000000, 'maximum_cents' => 24999999, 'daily_rate_bps' => 70, 'term_days' => 130],
        'signature' => ['name' => 'Mom’s Signature', 'minimum_cents' => 25000000, 'maximum_cents' => null, 'daily_rate_bps' => 90, 'term_days' => 100],
    ],
];
