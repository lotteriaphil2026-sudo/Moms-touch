<?php
namespace App\Http\Middleware;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
class SecurePortalResponse
{
    public function handle(Request $request, Closure $next): Response
    {
        $nonce = base64_encode(random_bytes(24));
        $request->attributes->set('csp_nonce', $nonce);
        $response = $next($request);
        $response->headers->set('Cache-Control', 'private, no-store, max-age=0, must-revalidate');
        $response->headers->set('Pragma', 'no-cache');
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');
        $response->headers->set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        $scriptSources = "'self' 'nonce-{$nonce}'";
        $connectSources = "'self'";
        $frameSources = "'self'";
        if (filled(config('portal.visitor_verification.site_key')) || filled(config('portal.visitor_verification.secret_key'))) {
            $scriptSources .= ' https://challenges.cloudflare.com';
            $connectSources .= ' https://challenges.cloudflare.com';
            $frameSources .= ' https://challenges.cloudflare.com';
        }
        $response->headers->set('Content-Security-Policy', "default-src 'self'; script-src {$scriptSources}; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src {$connectSources}; frame-src {$frameSources}; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'");
        if (app()->environment('production') && $request->isSecure()) {
            $response->headers->set('Strict-Transport-Security', 'max-age=31536000');
        }
        return $response;
    }
}
