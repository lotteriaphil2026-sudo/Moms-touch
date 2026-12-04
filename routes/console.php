<?php
use App\Models\{MemberSignIn, User, WalletRequest};
use App\Services\{InterestAccrualService, InvestmentReminderService, KoreaRaffleService, WebPushNotificationService};
use Illuminate\Support\Facades\{Artisan, DB, Log, Schedule, Storage};
use Minishlink\WebPush\VAPID;

Artisan::command('portal:push-keys', function () {
    try {
        $keys = VAPID::createVapidKeys();
    } catch (\RuntimeException|\ErrorException $exception) {
        $this->error('Unable to generate VAPID keys. Check the PHP OpenSSL configuration: '.$exception->getMessage());

        return 1;
    }

    $this->line('WEB_PUSH_VAPID_PUBLIC_KEY='.$keys['publicKey']);
    $this->line('WEB_PUSH_VAPID_PRIVATE_KEY='.$keys['privateKey']);
    $this->warn('Store the private key securely. Keep this key pair stable after users subscribe.');
})->purpose('Generate VAPID credentials for opt-in phone push notifications');

Artisan::command('portal:accrue-interest', function (InterestAccrualService $interest) {
    if (!config('portal.financial_operations_enabled')) { $this->info('Wallet operations are paused. No interest credited.'); return; }
    $total = 0;
    User::whereIn('id', fn ($query) => $query->select('user_id')->from('investment_allocations')->where('status', 'active'))
        ->chunkById(100, function ($users) use ($interest, &$total) {
            foreach ($users as $user) { $total += $interest->accrue($user); }
        });
    $this->info('Interest credited: '.number_format($total / 100, 2).' PHP.');
})->purpose('Credit completed 24-hour periods for enabled investment plans');
Schedule::command('portal:accrue-interest')->everyMinute()->withoutOverlapping();

Artisan::command('portal:investment-reminders', function (InvestmentReminderService $reminders) {
    if (! config('portal.financial_operations_enabled')) {
        $this->info('Wallet operations are paused. No investment reminders sent.');

        return;
    }

    $checked = 0;
    User::query()
        ->where('is_admin', false)
        ->whereExists(fn ($query) => $query->selectRaw('1')
            ->from('push_subscriptions')
            ->whereColumn('push_subscriptions.user_id', 'users.id'))
        ->whereNotExists(fn ($query) => $query->selectRaw('1')
            ->from('investment_allocations')
            ->whereColumn('investment_allocations.user_id', 'users.id'))
        ->chunkById(100, function ($users) use ($reminders, &$checked): void {
            foreach ($users as $user) {
                $reminders->sendIfEligible($user);
                $checked++;
            }
        });

    $this->info("Checked {$checked} eligible member accounts.");
})->purpose('Send the daily investment reminder to subscribed members without an investment');
Schedule::command('portal:investment-reminders')->dailyAt('10:00')->timezone('Asia/Manila')->withoutOverlapping();

Artisan::command('portal:korea-raffle-reminders', function (KoreaRaffleService $raffle, WebPushNotificationService $notifications) {
    $today = now(KoreaRaffleService::TIMEZONE)->toDateString();
    if ($raffle->phase($today) !== 'open') {
        $this->info('Korea raffle ticket claims are closed. No reminders sent.');

        return;
    }

    $queued = 0;
    User::query()
        ->where('is_admin', false)
        ->where('is_dummy', false)
        ->whereExists(fn ($query) => $query->selectRaw('1')
            ->from('push_subscriptions')
            ->whereColumn('push_subscriptions.user_id', 'users.id'))
        ->whereExists(fn ($query) => $query->selectRaw('1')
            ->from('investment_allocations')
            ->whereColumn('investment_allocations.user_id', 'users.id')
            ->where('investment_allocations.status', 'active'))
        ->whereNotExists(fn ($query) => $query->selectRaw('1')
            ->from('korea_raffle_tickets')
            ->whereColumn('korea_raffle_tickets.user_id', 'users.id')
            ->where('korea_raffle_tickets.claim_date', $today))
        ->chunkById(100, function ($users) use ($notifications, $today, &$queued): void {
            foreach ($users as $user) {
                if ($notifications->notify(
                    $user->id,
                    'You have not claimed today’s Korea raffle ticket yet. Claim one today for another entry.',
                    '/moms-touch-korea-raffle',
                    'Your Korea raffle ticket is waiting',
                    false,
                    null,
                    $today
                )) {
                    $queued++;
                }
            }
        });

    $this->info("Queued {$queued} Korea raffle reminders for {$today}.");
})->purpose('Remind eligible members who have not claimed today’s Korea raffle ticket');
Schedule::command('portal:korea-raffle-reminders')->dailyAt('10:00')->timezone(KoreaRaffleService::TIMEZONE)->withoutOverlapping();
Schedule::command('portal:korea-raffle-reminders')->dailyAt('18:00')->timezone(KoreaRaffleService::TIMEZONE)->withoutOverlapping();

Artisan::command('portal:prune-sign-ins', function () {
    $deleted = MemberSignIn::where('created_at', '<', now()->subDays(30))->delete();
    $this->info("Deleted {$deleted} expired member sign-in records.");
})->purpose('Delete member sign-in metadata older than 30 days');
Schedule::command('portal:prune-sign-ins')->daily()->withoutOverlapping();

Artisan::command('portal:prune-visitor-verifications', function () {
    $deleted = DB::table('visitor_ip_verifications')->where('expires_at', '<=', now())->delete();
    $this->info("Deleted {$deleted} expired visitor verification records.");
})->purpose('Delete expired first-visit CAPTCHA verification records');
Schedule::command('portal:prune-visitor-verifications')->daily()->withoutOverlapping();

Artisan::command('portal:prune-deposit-receipts', function () {
    $cutoff = now()->subDays(90);
    $removed = 0;
    $failures = 0;
    $disk = Storage::disk('local');

    WalletRequest::query()
        ->whereIn('status', ['approved', 'rejected'])
        ->whereNotNull('reviewed_at')
        ->where('reviewed_at', '<=', $cutoff)
        ->whereNotNull('receipt_path')
        ->chunkById(100, function ($requests) use ($disk, &$removed, &$failures): void {
            foreach ($requests as $walletRequest) {
                $path = $walletRequest->receipt_path;
                if ($disk->exists($path) && ! $disk->delete($path)) {
                    Log::warning('A resolved deposit receipt could not be deleted.', [
                        'wallet_request_id' => $walletRequest->id,
                    ]);
                    $failures++;

                    continue;
                }

                $walletRequest->forceFill(['receipt_path' => null])->save();
                $removed++;
            }
        });

    $this->info("Removed receipt files and paths for {$removed} resolved requests.");
    if ($failures > 0) {
        $this->error("{$failures} receipt files could not be deleted; their records were retained for retry.");

        return 1;
    }

    return 0;
})->purpose('Delete private receipt uploads 90 days after deposit request resolution');
Schedule::command('portal:prune-deposit-receipts')->daily()->withoutOverlapping();

Artisan::command('portal:admin-reset-mfa {email}', function () {
    $email = strtolower(trim((string) $this->argument('email')));
    $admin = User::query()->where('email', $email)->where('is_admin', true)->first();
    if (! $admin) {
        $this->error('No administrator account was found for that email.');

        return 1;
    }

    $admin->forceFill([
        'two_factor_secret' => null,
        'two_factor_recovery_codes' => null,
        'two_factor_confirmed_at' => null,
        'two_factor_last_counter' => null,
    ])->save();

    if (config('session.driver') === 'database') {
        DB::table(config('session.table', 'sessions'))->where('user_id', $admin->id)->delete();
    }

    $this->info('Administrator MFA has been reset. The next sign-in must enroll a new authenticator.');

    return 0;
})->purpose('Reset an administrator authenticator after verifying their identity out of band');

Artisan::command('portal:create-admin {email?} {--name=}', function () {
    $email = strtolower(trim($this->argument('email') ?: $this->ask('Admin email address')));
    $name = trim($this->option('name') ?: $this->ask('Admin full name'));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 254 || !$name || mb_strlen($name) > 80) {
        $this->error('Enter a valid email and a name of up to 80 characters.'); return 1;
    }
    if (User::where('email', $email)->exists()) {
        $this->error('An account already uses this email. No account was changed.'); return 1;
    }
    $password = $this->secret('Admin password (at least 12 characters)');
    if (!is_string($password) || mb_strlen($password) < 12 || mb_strlen($password) > 128 || $password !== $this->secret('Confirm admin password')) {
        $this->error('Passwords must match and contain 12–128 characters.'); return 1;
    }
    \Illuminate\Support\Facades\DB::transaction(function () use ($email, $name, $password) {
        $user = User::create(['email' => $email, 'name' => $name, 'password' => \Illuminate\Support\Facades\Hash::make($password)]);
        $user->forceFill(['is_admin' => true])->save();
        \App\Models\Wallet::create(['user_id' => $user->id]);
    });
    $this->info('Administrator created. Sign in through the portal login page.');
    return 0;
})->purpose('Create a new administrator securely; password is entered privately at the console');
