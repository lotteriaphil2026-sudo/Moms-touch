<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnforceAuthenticatedSessionLifetime
{
    private const MAX_SESSION_AGE_SECONDS = 43200;

    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()) {
            $startedAt = $request->session()->get('authenticated_at');

            if (! is_numeric($startedAt)) {
                $request->session()->put('authenticated_at', now()->timestamp);
            } elseif (now()->timestamp - (int) $startedAt >= self::MAX_SESSION_AGE_SECONDS) {
                Auth::logout();
                $request->session()->invalidate();
                $request->session()->regenerateToken();

                if ($request->expectsJson()) {
                    return response()->json(['message' => 'Your session expired. Please sign in again.'], 401);
                }

                return redirect('/#/login');
            }
        }

        return $next($request);
    }
}
