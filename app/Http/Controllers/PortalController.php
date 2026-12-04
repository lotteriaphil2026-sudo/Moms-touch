<?php
namespace App\Http\Controllers;
use App\Models\{FranchiseApplication, InvestmentAllocation, MemberCertificate, User, Wallet, WalletRequest, WalletTransaction, WithdrawalAccount};
use App\Services\{HomeScreenBonusService, InterestAccrualService, PortalMoney, WalletRequestService, WalletService, WebPushNotificationService};
use Illuminate\Http\{JsonResponse, Request};
use Illuminate\Support\Facades\{DB, URL};
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\StreamedResponse;
class PortalController extends Controller
{
    public function state(Request $request): JsonResponse
    {
        $user = $request->user();
        if (!$user) {
            return response()->json(['csrf' => csrf_token(), 'user' => null, 'wallet' => ['balance' => 0, 'held' => 0, 'invested' => 0, 'earnings' => 0, 'referral_earnings' => 0, 'daily_earnings' => 0, 'unread_notifications' => 0], 'investments' => [], 'transactions' => [], 'wallet_requests' => [], 'withdrawal_accounts' => [], 'franchise_applications' => [], 'certificates' => []]);
        }
        if ($user->is_admin && (int) $request->session()->get('admin_mfa_verified_for') !== $user->id) {
            return response()->json([
                'csrf' => csrf_token(),
                'user' => null,
                'admin_mfa_required' => true,
                'admin_mfa_setup_required' => ! $user->two_factor_confirmed_at,
            ]);
        }

        return response()->json($this->payloadForUser($user));
    }
    public function presence(Request $request): JsonResponse
    {
        $now = now();
        $user = $request->user();
        $wasOffline = ! $user->last_seen_at || $user->last_seen_at->lte($now->copy()->subMinutes(2));
        $updated = DB::table('users')
            ->where('id', $user->id)
            ->where(fn ($query) => $query->whereNull('last_seen_at')->orWhere('last_seen_at', '<=', $now->copy()->subSeconds(30)))
            ->update(['last_seen_at' => $now]);

        if ($updated === 1 && $wasOffline && ! $user->is_admin && ! $user->is_dummy) {
            app(WebPushNotificationService::class)->notifyAdmins(
                'A member has come online. Open the member directory to see who is active.',
                '/#/admin?tab=members',
                'Member came online'
            );
        }

        return response()->json(['ok' => true]);
    }
    public function markHomeScreenAdded(Request $request): JsonResponse
    {
        abort_unless($request->header('X-Home-Screen-Standalone') === 'true', 403, 'Open Mom’s Touch from its Home Screen app first.');

        $user = $request->user();
        if (! $user->is_admin && ! $user->is_dummy && ! $user->home_screen_added_at) {
            $user->forceFill(['home_screen_added_at' => now()])->save();
        }

        return response()->json([
            'ok' => true,
            'home_screen_added' => (bool) $user->home_screen_added_at,
        ]);
    }
    public function payloadForUser(User $user): array
    {
        app(InterestAccrualService::class)->accrue($user);
        $dailyEarnings = InvestmentAllocation::where('user_id', $user->id)->where('status', 'active')->get()->sum(fn ($i) => $i->dailyInterestCents());
        $wallet = Wallet::where('user_id', $user->id)->firstOrFail();
        $requestPage = WalletRequest::where('user_id', $user->id)->latest('id')->paginate(20, ['*'], 'requests_page', 1);
        $transactionPage = WalletTransaction::where('user_id', $user->id)->latest('id')->paginate(20, ['*'], 'transactions_page', 1);
        $requestPagination = $this->paginationData($requestPage);
        $requestPagination['counts'] = $this->walletRequestCounts($user->id);
        $referrer = $user->referrer;
        $referrerData = $referrer
            ? ['type' => 'member', 'id' => $referrer->id, 'name' => $referrer->name]
            : ['type' => 'platform', 'name' => 'Mom’s Touch Platform'];
        return [
            'csrf' => csrf_token(),
            'user' => [
                'id' => $user->id, 'name' => $user->name, 'email' => $user->email, 'phone' => $user->phone,
                'date_of_birth' => $user->date_of_birth?->format('Y-m-d'), 'address' => $user->address,
                'gender' => $user->gender, 'marital_status' => $user->marital_status,
                'is_admin' => $user->is_admin, 'is_dummy' => $user->is_dummy,
                'contract_agreement_url' => $user->contract_agreement_url,
                'referral_preview_type' => $user->referral_preview_type,
                'created_at' => $user->created_at->toIso8601String(),
                'referral_code' => $user->referral_code, 'referrals_count' => $user->referrals()->count(),
                'referral_code_changed' => (bool) $user->referral_code_changed,
                'referrer' => $referrerData,
                'home_screen_added' => (bool) $user->home_screen_added_at,
                'home_screen_bonus_claimed' => app(HomeScreenBonusService::class)->hasClaimed($user),
            ],
            'wallet' => [
                'balance' => $wallet->balance_cents, 'held' => $wallet->held_cents,
                'invested' => $wallet->invested_cents, 'earnings' => $wallet->earnings_cents,
                'referral_earnings' => WalletTransaction::where('user_id', $user->id)
                    ->where('type', 'referral_bonus')->sum('amount_cents'),
                'daily_earnings' => $dailyEarnings,
                'unread_notifications' => WalletTransaction::where('user_id', $user->id)->whereNull('read_at')->count()
                    + WalletRequest::where('user_id', $user->id)->whereNull('read_at')->count(),
            ],
            'wallet_requests' => $requestPage->getCollection()->map(fn ($r) => $r->publicData())->values(),
            'activity_pagination' => [
                'wallet_requests' => $requestPagination,
                'transactions' => $this->paginationData($transactionPage),
            ],
            'withdrawal_accounts' => WithdrawalAccount::where('user_id', $user->id)->latest('id')->get()->map(fn ($account) => $account->publicData()),
            'certificates' => MemberCertificate::where('user_id', $user->id)->latest('sent_at')->get()->map(fn (MemberCertificate $certificate) => [
                'certificate_number' => $certificate->certificate_number,
                'holder_name' => $certificate->holder_name,
                'plan_name' => $certificate->plan_name,
                'indicated_date' => $certificate->indicated_date?->format('Y-m-d'),
                'view_url' => URL::temporarySignedRoute('certificates.view', now()->addDays(30), ['certificate' => $certificate->id]),
                'download_url' => URL::temporarySignedRoute('certificates.view', now()->addDays(30), ['certificate' => $certificate->id, 'download' => 1]),
            ]),
            'investments' => InvestmentAllocation::where('user_id', $user->id)->latest('id')->get()->map(fn ($i) => [
                'allocation_id' => $i->id, 'id' => 'MT-'.strtoupper(substr($i->reference, 0, 8)), 'plan' => $i->plan,
                'name' => $i->plan_name ?? ucfirst($i->plan).' (legacy)', 'amount' => $i->amount_cents,
                'rate_bps' => $i->rate_basis_points, 'term_days' => $i->term_days, 'credited_days' => $i->credited_days,
                'started_at' => $i->started_at?->toIso8601String(), 'matures_at' => $i->matures_at?->toIso8601String(),
                'daily_amount' => $i->dailyInterestCents(), 'earned' => $i->dailyInterestCents() * $i->credited_days,
                'status' => $i->status, 'created_at' => $i->created_at->toIso8601String(),
            ]),
            'franchise_applications' => FranchiseApplication::where('user_id', $user->id)->latest('id')->get()->map(fn ($a) => [
                'reference' => $a->reference, 'contact_name' => $a->contact_name, 'contact_email' => $a->contact_email,
                'phone' => $a->phone, 'country' => $a->country, 'city' => $a->city, 'region' => $a->region,
                'site_status' => $a->site_status, 'budget_cents' => $a->budget_cents, 'target_opening' => $a->target_opening,
                'experience' => $a->experience, 'status' => $a->status, 'created_at' => $a->created_at->toIso8601String(),
            ]),
            'transactions' => $transactionPage->getCollection()->map(fn ($t) => [
                'id' => $t->reference, 'type' => $t->type, 'description' => $t->description,
                'amount' => $t->amount_cents, 'status' => $t->status, 'balance_after' => $t->balance_after_cents,
                'read_at' => $t->read_at?->toIso8601String(), 'created_at' => $t->created_at->toIso8601String(),
            ])->values(),
        ];
    }

    public function activity(Request $request, string $kind): JsonResponse
    {
        $input = $request->validate([
            'page' => ['nullable', 'integer', 'min:1'],
            'filter' => ['nullable', Rule::in([
                'all', 'deposit', 'interest', 'invest', 'withdraw',
                'plan_grant', 'referral_bonus', 'promotion_bonus',
            ])],
        ]);
        $pageNumber = (int) ($input['page'] ?? 1);

        if ($kind === 'transactions') {
            $query = WalletTransaction::where('user_id', $request->user()->id);
            $filter = $input['filter'] ?? 'all';
            if ($filter !== 'all') {
                $query->where('type', $filter);
            }
            $page = $query->latest('id')->paginate(20, ['*'], 'page', $pageNumber);
            $items = $page->getCollection()->map(fn ($transaction) => [
                'id' => $transaction->reference,
                'type' => $transaction->type,
                'description' => $transaction->description,
                'amount' => $transaction->amount_cents,
                'status' => $transaction->status,
                'balance_after' => $transaction->balance_after_cents,
                'read_at' => $transaction->read_at?->toIso8601String(),
                'created_at' => $transaction->created_at->toIso8601String(),
            ])->values();
        } elseif ($kind === 'wallet-requests') {
            $page = WalletRequest::where('user_id', $request->user()->id)
                ->latest('id')
                ->paginate(20, ['*'], 'page', $pageNumber);
            $items = $page->getCollection()->map(fn ($walletRequest) => $walletRequest->publicData())->values();
        } else {
            abort(404);
        }

        $pagination = $this->paginationData($page);
        if ($kind === 'wallet-requests') {
            $pagination['counts'] = $this->walletRequestCounts($request->user()->id);
        }

        return response()->json([
            'items' => $items,
            'pagination' => $pagination,
        ]);
    }

    public function exportActivity(Request $request, string $kind): StreamedResponse
    {
        $input = $request->validate([
            'filter' => ['nullable', Rule::in([
                'all', 'deposit', 'interest', 'invest', 'withdraw',
                'plan_grant', 'referral_bonus', 'promotion_bonus',
            ])],
        ]);
        $userId = $request->user()->id;
        $filter = $input['filter'] ?? 'all';

        if ($kind === 'transactions') {
            $query = WalletTransaction::where('user_id', $userId);
            if ($filter !== 'all') {
                $query->where('type', $filter);
            }
            $headers = ['Reference', 'Type', 'Description', 'Amount (PHP)', 'Status', 'Balance after (PHP)', 'Created at'];
            $filename = 'moms-touch-transactions.csv';
        } elseif ($kind === 'wallet-requests') {
            $query = WalletRequest::where('user_id', $userId);
            $headers = ['Reference', 'Type', 'Amount (PHP)', 'Status', 'Payment method', 'Member note', 'Review note', 'Reviewed at', 'Created at'];
            $filename = 'moms-touch-wallet-requests.csv';
        } else {
            abort(404);
        }

        return response()->streamDownload(function () use ($query, $kind, $headers): void {
            $output = fopen('php://output', 'wb');
            if ($output === false) {
                throw new \RuntimeException('Unable to open the activity export stream.');
            }
            fwrite($output, "\xEF\xBB\xBF");
            fputcsv($output, $headers);

            $query->chunkById(500, function ($records) use ($output, $kind): void {
                foreach ($records as $record) {
                    $row = $kind === 'transactions'
                        ? [
                            $record->reference,
                            $record->type,
                            $record->description,
                            number_format($record->amount_cents / 100, 2, '.', ''),
                            $record->status,
                            number_format($record->balance_after_cents / 100, 2, '.', ''),
                            $record->created_at?->toIso8601String(),
                        ]
                        : [
                            $record->reference,
                            $record->type,
                            number_format($record->amount_cents / 100, 2, '.', ''),
                            $record->status,
                            $record->payment_method,
                            $record->member_note,
                            $record->review_note,
                            $record->reviewed_at?->toIso8601String(),
                            $record->created_at?->toIso8601String(),
                        ];
                    $row = array_map(
                        static fn ($value) => is_string($value) ? self::spreadsheetSafeCsvValue($value) : $value,
                        $row
                    );
                    fputcsv($output, $row);
                }
            });

            fclose($output);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Cache-Control' => 'private, no-store, max-age=0',
        ]);
    }

    private function paginationData(\Illuminate\Contracts\Pagination\LengthAwarePaginator $page): array
    {
        return [
            'current_page' => $page->currentPage(),
            'last_page' => $page->lastPage(),
            'per_page' => $page->perPage(),
            'total' => $page->total(),
        ];
    }

    private function walletRequestCounts(int $userId): array
    {
        return WalletRequest::query()
            ->where('user_id', $userId)
            ->selectRaw('type, status, COUNT(*) AS total')
            ->groupBy('type', 'status')
            ->get()
            ->groupBy('type')
            ->map(fn ($statuses) => [
                'total' => (int) $statuses->sum('total'),
                'pending' => (int) ($statuses->firstWhere('status', 'pending')?->total ?? 0),
            ])
            ->all();
    }

    private static function spreadsheetSafeCsvValue(string $value): string
    {
        return preg_match('/\A[\t\r\n ]*[=+\-@]/u', $value) === 1 ? "'".$value : $value;
    }

    public function markNotificationsRead(Request $request): JsonResponse
    {
        $user = $request->user();
        app(InterestAccrualService::class)->accrue($user);
        $readAt = now();

        DB::transaction(function () use ($user, $readAt): void {
            WalletTransaction::where('user_id', $user->id)->whereNull('read_at')
                ->update(['read_at' => $readAt, 'updated_at' => $readAt]);
            WalletRequest::where('user_id', $user->id)->whereNull('read_at')
                ->update(['read_at' => $readAt, 'updated_at' => $readAt]);
        });

        return response()->json($this->payloadForUser($user));
    }

    public function transact(Request $request, WalletService $wallets, WalletRequestService $requests): JsonResponse
    {
        $input = $request->validate([
            'type' => ['required', Rule::in(['deposit', 'withdraw', 'invest'])],
            'amount' => ['required', 'string', 'max:17', 'regex:/^\d{1,14}(\.\d{1,2})?$/'],
            'deposit_plan' => ['nullable', 'required_if:type,deposit', 'prohibited_unless:type,deposit', Rule::in(array_keys(config('portal.plans')))],
            'plan' => ['nullable', 'required_if:type,invest', Rule::in(array_keys(config('portal.plans')))],
            'payment_method' => ['nullable', 'required_if:type,deposit', 'prohibited_unless:type,deposit', Rule::in(['landbank', 'bpi', 'security_bank', 'palawan_pay'])],
            'withdrawal_account_id' => ['nullable', 'required_if:type,withdraw', 'prohibited_unless:type,withdraw', 'integer', 'min:1'],
            'request_id' => ['required', 'uuid'],
            'note' => ['nullable', 'string', 'max:500'],
            'receipt' => [Rule::requiredIf(fn () => $request->input('type') === 'deposit' && ! $request->user()->is_dummy),
                'file', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240', 'prohibited_unless:type,deposit'],
        ]);
        if ($input['type'] === 'invest') {
            $wallets->transact($request->user(), 'invest', $input['amount'], $input['plan'], $input['request_id']);
            $transaction = WalletTransaction::where('user_id', $request->user()->id)
                ->where('request_id', $input['request_id'])
                ->firstOrFail();

            return response()->json([
                ...$this->payloadForUser($request->user()),
                'completed_transaction' => [
                    'reference' => $transaction->reference,
                    'description' => $transaction->description,
                    'amount' => $transaction->amount_cents,
                    'status' => $transaction->status,
                    'created_at' => $transaction->created_at->toIso8601String(),
                ],
            ]);
        } elseif ($input['type'] === 'deposit') {
            $this->validateDepositPlanAmount($input['deposit_plan'], $input['amount']);
            $depositRequest = $requests->submit($request->user(), 'deposit', $input['amount'], $input['request_id'], $input['note'] ?? null, $input['payment_method'], null, $request->file('receipt'));
            return response()->json([
                ...$this->payloadForUser($request->user()),
                'submitted_request' => $depositRequest->publicData(),
            ]);
        } else {
            $withdrawalAccount = WithdrawalAccount::where('user_id', $request->user()->id)->find($input['withdrawal_account_id']);
            if (!$withdrawalAccount) {
                throw \Illuminate\Validation\ValidationException::withMessages(['withdrawal_account_id' => 'Choose one of your saved withdrawal accounts.']);
            }
            $requests->submit($request->user(), $input['type'], $input['amount'], $input['request_id'], $input['note'] ?? null, null, $withdrawalAccount);
        }
        return $this->state($request);
    }

    private function validateDepositPlanAmount(string $plan, string $amount): void
    {
        $plans = config('portal.plans');
        $minimum = $plans[$plan]['minimum_cents'];
        $maximum = $plans[$plan]['maximum_cents'];
        $amountCents = PortalMoney::cents($amount, null);

        if ($amountCents < $minimum || ($maximum !== null && $amountCents > $maximum)) {
            $name = str_replace('Mom’s ', '', $plans[$plan]['name']);
            $minimumText = '₱'.number_format($minimum / 100, 2, '.', ',');
            $range = $maximum === null
                ? 'at least '.$minimumText
                : 'between '.$minimumText.' and ₱'.number_format($maximum / 100, 2, '.', ',');

            throw \Illuminate\Validation\ValidationException::withMessages([
                'amount' => $name.' deposits must be '.$range.'.',
            ]);
        }
    }

    public function profile(Request $request): JsonResponse
    {
        $submittedReferralCode = trim((string) $request->input('referral_code'));
        $normalizedReferralCode = strtoupper(preg_replace('/[\s-]+/', '-', $submittedReferralCode));
        $request->merge(['referral_code' => $normalizedReferralCode]);

        $input = $request->validate([
            'name' => ['required', 'string', 'max:80'],
            'referral_code' => [
                'nullable',
                'string',
                'max:80',
                'regex:/\A[A-Z0-9][A-Z0-9-]*[A-Z0-9]\z/',
                \Illuminate\Validation\Rule::unique('users', 'referral_code')->ignore($request->user()->id),
            ],
        ]);
        $updates = ['name' => trim($input['name'])];
        if (!empty($input['referral_code'])) {
            $updatedReferralCode = strtoupper(trim($input['referral_code']));
            $updates['referral_code'] = $updatedReferralCode;
            if ($updatedReferralCode !== $request->user()->referral_code) {
                $updates['referral_code_changed'] = true;
            }
        }
        $request->user()->forceFill($updates);
        $request->user()->save();
        return $this->state($request);
    }
}
