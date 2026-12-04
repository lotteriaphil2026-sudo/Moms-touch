<?php

namespace App\Services;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AdminTotpService
{
    private const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

    public function generateSecret(): string
    {
        return $this->base32Encode(random_bytes(20));
    }

    public function provisioningUri(User $user, string $secret): string
    {
        $issuer = 'Mom’s Touch Portal';
        $label = rawurlencode($issuer.':'.$user->email);

        return 'otpauth://totp/'.$label.'?'.http_build_query([
            'secret' => $secret,
            'issuer' => $issuer,
            'algorithm' => 'SHA1',
            'digits' => 6,
            'period' => 30,
        ], '', '&', PHP_QUERY_RFC3986);
    }

    public function verifyCode(string $secret, string $code, ?int $timestamp = null): bool
    {
        return $this->matchingCounter($secret, $code, $timestamp) !== null;
    }

    public function matchingCounter(string $secret, string $code, ?int $timestamp = null): ?int
    {
        if (! preg_match('/\A\d{6}\z/', $code)) {
            return null;
        }

        $key = $this->base32Decode($secret);
        if ($key === '') {
            return null;
        }

        $counter = intdiv($timestamp ?? now()->timestamp, 30);
        for ($offset = -1; $offset <= 1; $offset++) {
            $candidateCounter = $counter + $offset;
            if ($candidateCounter >= 0 && hash_equals($this->codeForCounter($key, $candidateCounter), $code)) {
                return $candidateCounter;
            }
        }

        return null;
    }

    public function createRecoveryCodes(): array
    {
        $codes = [];
        for ($index = 0; $index < 10; $index++) {
            $codes[] = Str::upper(Str::random(12));
        }

        return $codes;
    }

    public function verifyRecoveryCode(User $user, string $code): bool
    {
        $storedCodes = $user->two_factor_recovery_codes ?? [];
        if (! is_array($storedCodes)) {
            return false;
        }

        foreach ($storedCodes as $index => $hash) {
            if (is_string($hash) && Hash::check($code, $hash)) {
                unset($storedCodes[$index]);
                $user->forceFill(['two_factor_recovery_codes' => array_values($storedCodes)])->save();

                return true;
            }
        }

        return false;
    }

    public function hashedRecoveryCodes(array $codes): array
    {
        return array_map(static fn (string $code): string => Hash::make($code), $codes);
    }

    private function codeForCounter(string $key, int $counter): string
    {
        $message = pack('N2', intdiv($counter, 0x100000000), $counter & 0xffffffff);
        $digest = hash_hmac('sha1', $message, $key, true);
        $offset = ord($digest[19]) & 0x0f;
        $binary = unpack('N', substr($digest, $offset, 4))[1] & 0x7fffffff;

        return str_pad((string) ($binary % 1000000), 6, '0', STR_PAD_LEFT);
    }

    private function base32Encode(string $value): string
    {
        $encoded = '';
        $buffer = 0;
        $bits = 0;

        foreach (str_split($value) as $character) {
            $buffer = ($buffer << 8) | ord($character);
            $bits += 8;
            while ($bits >= 5) {
                $bits -= 5;
                $encoded .= self::BASE32[($buffer >> $bits) & 31];
            }
        }

        if ($bits > 0) {
            $encoded .= self::BASE32[($buffer << (5 - $bits)) & 31];
        }

        return $encoded;
    }

    private function base32Decode(string $value): string
    {
        $decoded = '';
        $buffer = 0;
        $bits = 0;

        foreach (str_split(strtoupper(rtrim($value, '='))) as $character) {
            $digit = strpos(self::BASE32, $character);
            if ($digit === false) {
                return '';
            }

            $buffer = ($buffer << 5) | $digit;
            $bits += 5;
            if ($bits >= 8) {
                $bits -= 8;
                $decoded .= chr(($buffer >> $bits) & 0xff);
            }
        }

        return $decoded;
    }
}
