<?php

namespace Tests;

use App\Models\User;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    public function actingAs(Authenticatable $user, $guard = null)
    {
        if ($user instanceof User && $user->is_admin) {
            $this->withSession(['admin_mfa_verified_for' => $user->id]);
        }

        return parent::actingAs($user, $guard);
    }
}
