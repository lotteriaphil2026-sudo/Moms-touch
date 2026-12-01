<?php

namespace App\Services;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use RuntimeException;

class VisitorVerificationService
{
    private const RETENTION_DAYS = 30;

    public function isEnabled(): bool
    {
        $siteKey = trim((string) config('portal.visitor_verification.site_key'));
        $secretKey = trim((string) config('portal.visitor_verification.secret_key'));

        if ($siteKey === '' && $secretKey === '') {
            return false;
        }

        if ($siteKey === '' || $secretKey === '') {
            throw new RuntimeException('Both visitor verification keys must be configured.');
        }

        if (trim((string) config('app.key')) === '') {
            throw new RuntimeException('APP_KEY must be configured for visitor verification.');
        }

        return true;
    }

    public function siteKey(): string
    {
        return trim((string) config('portal.visitor_verification.site_key'));
    }

    public function requiresVerification(Request $request): bool
    {
        if (! $this->isEnabled()) {
            return false;
        }

        return ! DB::table('visitor_ip_verifications')
            ->where('ip_hash', $this->ipHash($request))
            ->where('expires_at', '>', now())
            ->exists();
    }

    public function verify(Request $request, string $token): void
    {
        if (! $this->isEnabled()) {
            throw new RuntimeException('Visitor verification is not enabled.');
        }

        $ip = $this->ipAddress($request);
        $response = Http::asForm()
            ->acceptJson()
            ->connectTimeout(3)
            ->timeout(5)
            ->post('https://challenges.cloudflare.com/turnstile/v0/siteverify', [
                'secret' => trim((string) config('portal.visitor_verification.secret_key')),
                'response' => $token,
                'remoteip' => $ip,
            ])
            ->throw();
        $result = $response->json();

        if (! is_array($result)) {
            throw new RuntimeException('The visitor verification provider returned an invalid response.');
        }

        $expectedHost = strtolower((string) parse_url((string) config('app.url'), PHP_URL_HOST));
        $verifiedHost = strtolower((string) ($result['hostname'] ?? ''));
        if (($result['success'] ?? false) !== true || $expectedHost === '' || ! hash_equals($expectedHost, $verifiedHost)) {
            throw ValidationException::withMessages([
                'token' => 'The security check could not be verified. Please try again.',
            ]);
        }

        $now = now();
        DB::table('visitor_ip_verifications')->upsert([[
            'ip_hash' => hash_hmac('sha256', $ip, (string) config('app.key')),
            'verified_at' => $now,
            'expires_at' => $now->copy()->addDays(self::RETENTION_DAYS),
            'created_at' => $now,
            'updated_at' => $now,
        ]], ['ip_hash'], ['verified_at', 'expires_at', 'updated_at']);
    }

    private function ipHash(Request $request): string
    {
        return hash_hmac('sha256', $this->ipAddress($request), (string) config('app.key'));
    }

    private function ipAddress(Request $request): string
    {
        $ip = $request->ip();
        if (! is_string($ip) || filter_var($ip, FILTER_VALIDATE_IP) === false) {
            throw new RuntimeException('A valid visitor IP address is required for verification.');
        }

        return $ip;
    }
}
