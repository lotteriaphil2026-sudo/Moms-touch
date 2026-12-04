<?php
use App\Http\Controllers\{AdminBackupController, AdminController, AdminMfaController, AuthController, FranchiseApplicationController, GoogleAuthController, KoreaRaffleController, PortalController, PromotionController, PushSubscriptionController, VisitorVerificationController, WithdrawalAccountController};
use App\Http\Middleware\{EnsureAdminMfa, EnsureAdministrator, EnsureVisitorVerified};
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Str;
use League\CommonMark\GithubFlavoredMarkdownConverter;

Route::get('/', [VisitorVerificationController::class, 'show'])->name('home');
Route::get('/privacy-policy', function () {
    $path = base_path('Moms_Touch_PH_Website_Privacy_Policy.md');
    abort_unless(is_file($path), 404);

    $markdown = file_get_contents($path);
    if ($markdown === false) {
        throw new \RuntimeException('The privacy policy could not be read.');
    }

    $converter = new GithubFlavoredMarkdownConverter([
        'html_input' => 'escape',
        'allow_unsafe_links' => false,
    ]);

    return response()->view('privacy-policy', [
        'content' => $converter->convert($markdown)->getContent(),
    ]);
})->name('privacy-policy');
Route::get('/terms-and-conditions', function () {
    $path = base_path('Moms_Touch_PH_Website_Terms_and_Conditions.md');
    abort_unless(is_file($path), 404);

    $markdown = file_get_contents($path);
    if ($markdown === false) {
        throw new \RuntimeException('The terms and conditions could not be read.');
    }

    $converter = new GithubFlavoredMarkdownConverter([
        'html_input' => 'escape',
        'allow_unsafe_links' => false,
    ]);

    return response()->view('terms-and-conditions', [
        'content' => $converter->convert($markdown)->getContent(),
    ]);
})->name('terms-and-conditions');
Route::get('/login', fn () => redirect('/#/login'))->name('login');
Route::get('/register', function (\Illuminate\Http\Request $request) {
    $referralCode = trim((string) $request->query('ref'));
    $destination = '/#/register';
    if ($referralCode !== '') {
        $destination .= '?ref='.rawurlencode(Str::upper($referralCode));
    }
    return redirect($destination);
})->name('register');
Route::get('/certificates/{certificate}/view', [AdminController::class, 'viewCertificate'])
    ->middleware('signed')
    ->name('certificates.view');
Route::get('/forgot-password', fn () => redirect('/#/forgot'))->name('password.request');
Route::get('/moms-touch-korea-raffle.html', fn () => redirect('/moms-touch-korea-raffle', 301));
Route::get('/moms-touch-korea-raffle', fn () => response()->file(public_path('moms-touch-korea-raffle.html')));
Route::get('/moms-touch-philippines-menu-preview.html', fn () => redirect('/moms-touch-philippines-menu-preview', 301));
Route::get('/moms-touch-philippines-menu-preview', function (\Illuminate\Http\Request $request) {
    $html = file_get_contents(public_path('assets/moms-touch-philippines-menu-preview.html'));
    if ($html === false) {
        throw new \RuntimeException('The Philippines menu preview page could not be read.');
    }

    $nonce = htmlspecialchars((string) $request->attributes->get('csp_nonce', ''), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    $html = str_replace('<script>', '<script nonce="'.$nonce.'">', $html, $inlineScriptCount);
    if ($inlineScriptCount !== 1) {
        throw new \RuntimeException('The Philippines menu preview page must contain exactly one inline script.');
    }

    return response($html, 200, ['Content-Type' => 'text/html; charset=UTF-8']);
});
Route::get('/reset-password/{token}', fn (string $token) => view('reset-password', ['token' => $token]))->middleware('guest')->name('password.reset');
Route::post('/reset-password', [AuthController::class, 'reset'])->middleware(['guest', 'throttle:6,1'])->name('password.update');
Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirect'])->middleware([EnsureVisitorVerified::class, 'throttle:10,1'])->name('google.redirect');
Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback'])->middleware('throttle:10,1')->name('google.callback');

Route::post('/portal/visitor-verification', [VisitorVerificationController::class, 'verify'])->middleware('throttle:10,1');
Route::prefix('portal')->middleware(EnsureVisitorVerified::class)->group(function () {
    Route::get('/state', [PortalController::class, 'state']);
    Route::get('/promotions/korea-raffle', [KoreaRaffleController::class, 'status'])->middleware('throttle:60,1');
    Route::middleware('guest')->group(function () {
        Route::get('/google-onboarding', [GoogleAuthController::class, 'onboarding'])->middleware('throttle:10,1');
        Route::post('/google-register', [GoogleAuthController::class, 'register'])->middleware('throttle:5,1');
    });
    Route::post('/login', [AuthController::class, 'login'])->middleware('guest');
    Route::post('/register', [AuthController::class, 'register'])->middleware(['guest', 'throttle:5,1']);
    Route::post('/forgot-password', [AuthController::class, 'forgot'])->middleware(['guest', 'throttle:5,1']);
    Route::middleware(['auth', EnsureAdminMfa::class])->group(function () {
        Route::prefix('admin/mfa')->middleware('throttle:10,1')->group(function () {
            Route::get('/setup', [AdminMfaController::class, 'setup']);
            Route::post('/verify', [AdminMfaController::class, 'verify']);
        });
        Route::post('/presence', [PortalController::class, 'presence'])->middleware('throttle:120,1');
        Route::post('/home-screen/mark-added', [PortalController::class, 'markHomeScreenAdded'])->middleware('throttle:20,1');
        Route::post('/promotions/home-screen-bonus/claim', [PromotionController::class, 'claimHomeScreenBonus'])->middleware('throttle:3,1');
        Route::post('/promotions/korea-raffle/claim', [KoreaRaffleController::class, 'claim'])->middleware('throttle:5,1');
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::patch('/profile', [PortalController::class, 'profile'])->middleware('throttle:20,1');
        Route::post('/notifications/read-all', [PortalController::class, 'markNotificationsRead'])->middleware('throttle:10,1');
        Route::get('/activity/{kind}', [PortalController::class, 'activity'])->middleware('throttle:60,1');
        Route::get('/activity/{kind}/export', [PortalController::class, 'exportActivity'])->middleware('throttle:10,1');
        Route::post('/withdrawal-accounts', [WithdrawalAccountController::class, 'store'])->middleware('throttle:10,1');
        Route::delete('/withdrawal-accounts/{withdrawalAccount}', [WithdrawalAccountController::class, 'destroy'])->middleware('throttle:10,1');
        Route::post('/push/subscriptions/status', [PushSubscriptionController::class, 'status'])->middleware('throttle:30,1');
        Route::post('/push/subscriptions', [PushSubscriptionController::class, 'store'])->middleware('throttle:10,1');
        Route::delete('/push/subscriptions', [PushSubscriptionController::class, 'destroy'])->middleware('throttle:10,1');
        Route::post('/franchise-applications', [FranchiseApplicationController::class, 'store'])->middleware('throttle:5,1');
        Route::post('/transactions', [PortalController::class, 'transact'])->middleware('throttle:30,1');
        Route::prefix('admin')->middleware([EnsureAdministrator::class, 'throttle:60,1'])->group(function () {
            Route::get('/backup', [AdminBackupController::class, 'download'])->middleware('throttle:5,1')->name('admin.backup');
            Route::get('/overview', [AdminController::class, 'overview']);
            Route::get('/users', [AdminController::class, 'users']);
            Route::get('/users/{user}', [AdminController::class, 'user']);
            Route::post('/users/{user}/classification', [AdminController::class, 'classifyUser']);
            Route::post('/users/{user}/referral-preview', [AdminController::class, 'assignReferralPreview']);
            Route::post('/users/{user}/label', [AdminController::class, 'updateMemberLabel']);
            Route::post('/users/{user}/home-screen-bonus', [AdminController::class, 'grantHomeScreenBonus']);
            Route::post('/users/{user}/transactions/{transactionReference}/mark-home-screen-bonus', [AdminController::class, 'markHomeScreenBonusClaimed']);
            Route::post('/users/{user}/certificates', [AdminController::class, 'sendCertificate']);
            Route::post('/users/{user}/contract-agreement', [AdminController::class, 'saveContractAgreement']);
            Route::get('/deposit-users', [AdminController::class, 'depositUsers']);
            Route::get('/receipt-logs', [AdminController::class, 'receiptLogs']);
            Route::get('/requests', [AdminController::class, 'requests']);
            Route::get('/requests/{walletRequest}/receipt', [AdminController::class, 'receipt']);
            Route::post('/requests/{walletRequest}/review', [AdminController::class, 'review']);
            Route::post('/users/{user}/funds', [AdminController::class, 'funds']);
            Route::post('/users/{user}/plans', [AdminController::class, 'plans']);
            Route::post('/users/{user}/plans/{investment}/stop', [AdminController::class, 'stopPlan']);
            Route::post('/users/{user}/plans/{investment}/upgrade', [AdminController::class, 'upgradePlan']);
            Route::get('/audit', [AdminController::class, 'audit']);
        });
    });
});
