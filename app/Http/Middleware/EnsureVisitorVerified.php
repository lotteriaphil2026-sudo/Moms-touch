<?php

namespace App\Http\Middleware;

use App\Services\VisitorVerificationService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureVisitorVerified
{
    public function __construct(private readonly VisitorVerificationService $verification) {}

    public function handle(Request $request, Closure $next): Response
    {
        if (! $this->verification->requiresVerification($request)) {
            return $next($request);
        }

        if ($request->expectsJson()) {
            return response()->json([
                'message' => 'Please complete the security check before continuing.',
            ], 403);
        }

        return redirect()->route('home');
    }
}
