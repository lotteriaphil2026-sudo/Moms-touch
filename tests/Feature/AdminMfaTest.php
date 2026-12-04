<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Wallet;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AdminMfaTest extends TestCase
{
    use RefreshDatabase;

    private const TEST_SECRET = 'GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ';

    public function test_admin_setup_and_sign_in_require_a_valid_totp_and_consume_recovery_codes_once(): void
    {
        $admin = User::factory()->create([
            'email' => 'admin@example.test',
            'is_admin' => true,
        ]);
        $admin->forceFill(['two_factor_secret' => self::TEST_SECRET])->save();
        Wallet::create(['user_id' => $admin->id]);
        $this->travelTo(Carbon::createFromTimestamp(59));

        $this->postJson('/portal/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertOk()
            ->assertJsonPath('admin_mfa_required', true)
            ->assertJsonPath('admin_mfa_setup_required', true);

        $setupInfo = $this->getJson('/portal/admin/mfa/setup')->assertOk()
            ->assertJsonPath('setup_required', true)
            ->assertJsonPath('secret', self::TEST_SECRET);
        $this->assertStringStartsWith('otpauth://totp/', $setupInfo->json('provisioning_uri'));

        $setup = $this->postJson('/portal/admin/mfa/verify', ['code' => '287082'])
            ->assertOk()
            ->assertJsonPath('verified', true)
            ->assertJsonCount(10, 'recovery_codes');
        $recoveryCode = $setup->json('recovery_codes.0');

        $this->getJson('/portal/admin/overview')->assertOk();
        $this->postJson('/portal/admin/mfa/verify', ['code' => '287082'])->assertUnprocessable();
        $this->postJson('/portal/logout')->assertOk();

        $this->postJson('/portal/login', [
            'email' => $admin->email,
            'password' => 'password',
        ])->assertOk()->assertJsonPath('admin_mfa_required', true);

        $this->postJson('/portal/admin/mfa/verify', ['recovery_code' => $recoveryCode])
            ->assertOk()
            ->assertJsonPath('verified', true);
        $this->assertCount(9, $admin->fresh()->two_factor_recovery_codes);
        $this->getJson('/portal/admin/overview')->assertOk();
    }

    public function test_admin_endpoints_are_blocked_until_the_session_completes_mfa(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        Wallet::create(['user_id' => $admin->id]);

        $this->actingAs($admin)
            ->withSession(['admin_mfa_verified_for' => null])
            ->getJson('/portal/admin/overview')
            ->assertForbidden();

        $this->patchJson('/portal/profile', ['name' => 'Changed before MFA'])
            ->assertForbidden()
            ->assertJsonPath('admin_mfa_required', true);
        $this->withSession(['admin_mfa_verified_for' => null])
            ->getJson('/portal/state')
            ->assertOk()
            ->assertJsonPath('admin_mfa_required', true)
            ->assertJsonMissingPath('user.email');
    }
}
