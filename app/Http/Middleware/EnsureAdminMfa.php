<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdminMfa
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $verified = $user
            && (int) $request->session()->get('admin_mfa_verified_for') === $user->id;
        $allowedDuringChallenge = $request->is('portal/admin/mfa/*')
            || $request->is('portal/logout');

        if ($user?->is_admin && ! $verified && ! $allowedDuringChallenge) {
            if ($request->expectsJson()) {
                return response()->json([
                    'message' => 'Complete administrator two-factor verification first.',
                    'admin_mfa_required' => true,
                ], 403);
            }

            return redirect('/#/admin-mfa');
        }

        return $next($request);
    }
}
