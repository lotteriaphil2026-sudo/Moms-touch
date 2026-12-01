<?php

namespace App\Http\Controllers;

use App\Services\VisitorVerificationService;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;
use RuntimeException;

class VisitorVerificationController extends Controller
{
    public function show(Request $request, VisitorVerificationService $verification): View
    {
        $required = $verification->requiresVerification($request);

        return view('portal', [
            'visitorVerificationRequired' => $required,
            'visitorVerificationSiteKey' => $required ? $verification->siteKey() : '',
        ]);
    }

    public function verify(Request $request, VisitorVerificationService $verification): JsonResponse
    {
        abort_unless($verification->isEnabled(), 404);

        $input = $request->validate([
            'token' => ['required', 'string', 'max:2048'],
        ]);

        try {
            $verification->verify($request, $input['token']);
        } catch (ConnectionException|RequestException|RuntimeException $exception) {
            report($exception);

            return response()->json([
                'message' => 'The security check is temporarily unavailable. Please try again.',
            ], 503);
        }

        return response()->json(['verified' => true]);
    }
}
