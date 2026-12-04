<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\AdminTotpService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AdminMfaController extends Controller
{
    public function setup(Request $request, AdminTotpService $totp): JsonResponse
    {
        $user = $this->administrator($request);
        [$user, $secret] = DB::transaction(function () use ($user, $totp): array {
            $user = User::query()->lockForUpdate()->findOrFail($user->id);
            if ($user->two_factor_confirmed_at) {
                return [$user, null];
            }

            if (! $user->two_factor_secret) {
                $user->forceFill(['two_factor_secret' => $totp->generateSecret()])->save();
            }

            return [$user, (string) $user->two_factor_secret];
        });

        if ($secret === null) {
            return response()->json(['setup_required' => false]);
        }

        return response()->json([
            'setup_required' => true,
            'secret' => $secret,
            'provisioning_uri' => $totp->provisioningUri($user, $secret),
        ]);
    }

    public function verify(Request $request, AdminTotpService $totp): JsonResponse
    {
        $user = $this->administrator($request);
        $input = $request->validate([
            'code' => ['nullable', 'required_without:recovery_code', 'prohibited_with:recovery_code', 'string', 'max:20'],
            'recovery_code' => ['nullable', 'required_without:code', 'prohibited_with:code', 'string', 'max:40'],
        ]);

        $result = DB::transaction(function () use ($request, $totp, $input): array {
            $user = User::query()->lockForUpdate()->findOrFail($request->user()->id);

            if (! $user->two_factor_confirmed_at) {
                $secret = $user->two_factor_secret;
                $counter = is_string($secret) && isset($input['code'])
                    ? $totp->matchingCounter($secret, $input['code'])
                    : null;
                if ($counter === null || $counter <= (int) ($user->two_factor_last_counter ?? -1)) {
                    throw ValidationException::withMessages([
                        'code' => 'Enter the current six-digit code from your authenticator app.',
                    ]);
                }

                $recoveryCodes = $totp->createRecoveryCodes();
                $user->forceFill([
                    'two_factor_confirmed_at' => now(),
                    'two_factor_recovery_codes' => $totp->hashedRecoveryCodes($recoveryCodes),
                    'two_factor_last_counter' => $counter,
                ])->save();

                return ['user' => $user, 'recovery_codes' => $recoveryCodes];
            }

            if (isset($input['code'])) {
                $counter = $totp->matchingCounter((string) $user->two_factor_secret, $input['code']);
                if ($counter === null || $counter <= (int) ($user->two_factor_last_counter ?? -1)) {
                    throw ValidationException::withMessages([
                        'code' => 'That verification code is not valid. Try again or use an unused recovery code.',
                    ]);
                }
                $user->forceFill(['two_factor_last_counter' => $counter])->save();
            } elseif (! $totp->verifyRecoveryCode($user, $input['recovery_code'])) {
                throw ValidationException::withMessages([
                    'code' => 'That verification code is not valid. Try again or use an unused recovery code.',
                ]);
            }

            return ['user' => $user, 'recovery_codes' => null];
        });

        $request->session()->regenerate();
        $request->session()->put('admin_mfa_verified_for', $result['user']->id);

        return response()->json(array_filter([
            'verified' => true,
            'recovery_codes' => $result['recovery_codes'],
        ], static fn ($value) => $value !== null));
    }

    private function administrator(Request $request): User
    {
        $user = $request->user();
        abort_unless($user instanceof User && $user->is_admin, 403, 'Administrator access is required.');

        return $user;
    }
}
