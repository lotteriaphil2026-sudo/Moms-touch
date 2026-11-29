<?php

namespace App\Services;

use App\Models\{AdminAction, User, Wallet, WalletTransaction};
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class HomeScreenBonusService
{
    public const PROMOTION_KEY = 'home-screen-200';
    public const AMOUNT_CENTS = 20000;

    public function hasClaimed(User $user): bool
    {
        return DB::table('promotion_claims')
            ->where('user_id', $user->id)
            ->where('promotion_key', self::PROMOTION_KEY)
            ->exists();
    }

    public function claim(User $user): void
    {
        abort_unless(config('portal.financial_operations_enabled'), 403, 'Wallet credits are temporarily paused.');

        abort_if(! $this->creditOnce($user), 409, 'You have already claimed this Home Screen bonus.');
    }

    public function grantManually(User $admin, User $user): bool
    {
        abort_unless($admin->is_admin, 403, 'Administrator access is required.');
        abort_unless(config('portal.financial_operations_enabled'), 403, 'Wallet credits are temporarily paused.');
        abort_unless(! $user->is_admin, 422, 'Administrator accounts cannot receive this bonus.');
        abort_unless(! $user->is_dummy, 422, 'Dummy accounts cannot receive this bonus.');

        return $this->creditOnce($user, $admin);
    }

    public function markExistingAdminCreditAsClaimed(User $admin, User $user, string $transactionReference): bool
    {
        abort_unless($admin->is_admin, 403, 'Administrator access is required.');
        abort_unless(! $user->is_admin, 422, 'Administrator accounts cannot receive this bonus.');
        abort_unless(! $user->is_dummy, 422, 'Dummy accounts cannot receive this bonus.');

        return DB::transaction(function () use ($admin, $user, $transactionReference): bool {
            Wallet::query()->where('user_id', $user->id)->lockForUpdate()->firstOrFail();
            $credit = WalletTransaction::query()
                ->where('user_id', $user->id)
                ->where('reference', $transactionReference)
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless(
                $credit->type === 'deposit'
                    && $credit->status === 'completed'
                    && $credit->description === 'Funds sent by admin'
                    && $credit->amount_cents === self::AMOUNT_CENTS
                    && AdminAction::query()
                        ->where('user_id', $user->id)
                        ->where('request_id', $credit->request_id)
                        ->where('action', 'funds_sent')
                        ->where('amount_cents', self::AMOUNT_CENTS)
                        ->exists(),
                422,
                'Choose an existing ₱200 funds transfer sent by an administrator.'
            );

            if ($this->hasClaimed($user)) {
                return false;
            }

            abort_if(
                DB::table('promotion_claims')->where('wallet_transaction_id', $credit->id)->exists(),
                409,
                'This transfer is already linked to a promotion claim.'
            );

            DB::table('promotion_claims')->insert([
                'user_id' => $user->id,
                'promotion_key' => self::PROMOTION_KEY,
                'wallet_transaction_id' => $credit->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            AdminAction::create([
                'reference' => (string) Str::uuid(),
                'actor_id' => $admin->id,
                'user_id' => $user->id,
                'request_id' => (string) Str::uuid(),
                'request_fingerprint' => hash('sha256', 'mark-home-screen-bonus|'.$user->id.'|'.$credit->id),
                'action' => 'home_screen_bonus_marked_claimed',
                'amount_cents' => 0,
                'note' => 'Marked an existing ₱200 admin transfer as the Home Screen bonus; no additional funds were credited.',
                'metadata' => [
                    'promotion_key' => self::PROMOTION_KEY,
                    'wallet_transaction_id' => $credit->id,
                    'wallet_transaction_reference' => $credit->reference,
                ],
            ]);

            return true;
        }, 3);
    }

    private function creditOnce(User $user, ?User $admin = null): bool
    {
        return DB::transaction(function () use ($user, $admin): bool {
            $wallet = Wallet::query()->where('user_id', $user->id)->lockForUpdate()->firstOrFail();
            if ($this->hasClaimed($user)) {
                return false;
            }

            $wallet->balance_cents += self::AMOUNT_CENTS;
            $wallet->save();

            $requestId = (string) Str::uuid();
            $fingerprint = hash('sha256', self::PROMOTION_KEY.'|'.$user->id);
            $transaction = WalletTransaction::create([
                'reference' => (string) Str::uuid(),
                'user_id' => $user->id,
                'request_id' => $requestId,
                'request_fingerprint' => $fingerprint,
                'type' => 'promotion_bonus',
                'description' => $admin
                    ? '₱200 Home Screen promotion bonus (manual admin grant)'
                    : '₱200 Home Screen promotion bonus',
                'amount_cents' => self::AMOUNT_CENTS,
                'balance_after_cents' => $wallet->balance_cents,
                'status' => 'completed',
            ]);

            DB::table('promotion_claims')->insert([
                'user_id' => $user->id,
                'promotion_key' => self::PROMOTION_KEY,
                'wallet_transaction_id' => $transaction->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            if ($admin) {
                AdminAction::create([
                    'reference' => (string) Str::uuid(),
                    'actor_id' => $admin->id,
                    'user_id' => $user->id,
                    'request_id' => $requestId,
                    'request_fingerprint' => hash('sha256', 'manual-home-screen-bonus|'.$user->id),
                    'action' => 'home_screen_bonus_granted',
                    'amount_cents' => self::AMOUNT_CENTS,
                    'note' => 'Manually granted the one-time ₱200 Home Screen promotion bonus.',
                    'metadata' => ['promotion_key' => self::PROMOTION_KEY, 'grant_method' => 'manual'],
                ]);
            }

            return true;
        }, 3);
    }
}
