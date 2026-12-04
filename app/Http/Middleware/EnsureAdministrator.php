<?php
namespace App\Http\Middleware;
use Closure;
use Illuminate\Http\Request;
class EnsureAdministrator
{
    public function handle(Request $request, Closure $next)
    {
        $user = $request->user();
        abort_unless($user?->is_admin === true, 403, 'Administrator access is required.');
        abort_unless((int) $request->session()->get('admin_mfa_verified_for') === $user->id, 403, 'Complete administrator two-factor verification first.');

        return $next($request);
    }
}
