<?php

namespace Tests\Feature;

use App\Models\{User, Wallet, WalletTransaction};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class HomeScreenBonusTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['portal.financial_operations_enabled' => true]);
    }

    public function test_standalone_launch_marks_the_member_as_added_to_home_screen(): void
    {
        $member = $this->member();

        $this->actingAs($member)
            ->withHeader('X-Home-Screen-Standalone', 'true')
            ->postJson('/portal/home-screen/mark-added')
            ->assertOk()
            ->assertJsonPath('ok', true)
            ->assertJsonPath('home_screen_added', true);

        $this->assertNotNull($member->fresh()->home_screen_added_at);
    }

    public function test_browser_tab_cannot_mark_home_screen_status(): void
    {
        $member = $this->member();

        $this->actingAs($member)
            ->postJson('/portal/home-screen/mark-added')
            ->assertForbidden();

        $this->assertNull($member->fresh()->home_screen_added_at);
    }

    public function test_standalone_member_can_claim_the_bonus_once_and_receives_a_wallet_ledger_entry(): void
    {
        $member = $this->member();

        $this->actingAs($member)
            ->withHeader('X-Home-Screen-Standalone', 'true')
            ->postJson('/portal/promotions/home-screen-bonus/claim')
            ->assertOk()
            ->assertJsonPath('user.home_screen_bonus_claimed', true)
            ->assertJsonPath('wallet.balance', 20000)
            ->assertJsonPath('transactions.0.type', 'promotion_bonus')
            ->assertJsonPath('transactions.0.amount', 20000);

        $this->assertDatabaseHas('promotion_claims', [
            'user_id' => $member->id,
            'promotion_key' => 'home-screen-200',
        ]);
        $this->assertDatabaseHas('wallets', [
            'user_id' => $member->id,
            'balance_cents' => 20000,
        ]);
        $this->assertDatabaseCount('wallet_transactions', 1);
    }

    public function test_admin_can_manually_grant_the_bonus_once_and_mark_it_claimed(): void
    {
        $member = $this->member();
        $admin = User::factory()->create(['is_admin' => true]);
        Wallet::create(['user_id' => $admin->id]);
        $endpoint = '/portal/admin/users/'.$member->id.'/home-screen-bonus';

        $this->actingAs($admin)
            ->postJson($endpoint)
            ->assertOk()
            ->assertJsonPath('granted', true)
            ->assertJsonPath('message', 'The ₱200 Home Screen bonus was granted.');

        $this->assertDatabaseHas('wallets', ['user_id' => $member->id, 'balance_cents' => 20000]);
        $this->assertDatabaseHas('promotion_claims', [
            'user_id' => $member->id,
            'promotion_key' => 'home-screen-200',
        ]);
        $this->assertDatabaseHas('admin_actions', [
            'actor_id' => $admin->id,
            'user_id' => $member->id,
            'action' => 'home_screen_bonus_granted',
            'amount_cents' => 20000,
        ]);

        $this->actingAs($member)
            ->withHeader('X-Home-Screen-Standalone', 'true')
            ->postJson('/portal/promotions/home-screen-bonus/claim')
            ->assertConflict();

        $this->actingAs($admin)
            ->postJson($endpoint)
            ->assertOk()
            ->assertJsonPath('granted', false);

        $this->assertDatabaseHas('wallets', ['user_id' => $member->id, 'balance_cents' => 20000]);
        $this->assertDatabaseCount('promotion_claims', 1);
        $this->assertDatabaseCount('wallet_transactions', 1);
        $this->assertDatabaseCount('admin_actions', 1);
    }

    public function test_admin_cannot_manually_grant_the_bonus_to_admin_or_dummy_accounts(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $adminMember = User::factory()->create(['is_admin' => true]);
        Wallet::create(['user_id' => $adminMember->id]);
        $dummy = User::factory()->create(['is_dummy' => true]);
        Wallet::create(['user_id' => $dummy->id]);

        $this->actingAs($admin)
            ->postJson('/portal/admin/users/'.$adminMember->id.'/home-screen-bonus')
            ->assertUnprocessable();
        $this->postJson('/portal/admin/users/'.$dummy->id.'/home-screen-bonus')
            ->assertUnprocessable();

        $this->assertDatabaseCount('promotion_claims', 0);
        $this->assertDatabaseCount('wallet_transactions', 0);
        $this->assertDatabaseCount('admin_actions', 0);
    }

    public function test_admin_can_mark_an_existing_200_funds_transfer_as_claimed_without_crediting_again(): void
    {
        $member = $this->member();
        $admin = User::factory()->create(['is_admin' => true]);
        Wallet::create(['user_id' => $admin->id]);
        $this->actingAs($admin)
            ->postJson('/portal/admin/users/'.$member->id.'/funds', [
                'amount' => '200',
                'note' => 'Manual Home Screen bonus',
                'request_id' => (string) \Illuminate\Support\Str::uuid(),
            ])
            ->assertOk();

        $transfer = WalletTransaction::query()->where('user_id', $member->id)->firstOrFail();
        $endpoint = '/portal/admin/users/'.$member->id.'/transactions/'.$transfer->reference.'/mark-home-screen-bonus';

        $this->postJson($endpoint)
            ->assertOk()
            ->assertJsonPath('marked', true)
            ->assertJsonPath('message', 'The existing ₱200 transfer is now marked as the Home Screen bonus. No additional funds were added.');

        $this->assertDatabaseHas('promotion_claims', [
            'user_id' => $member->id,
            'promotion_key' => 'home-screen-200',
            'wallet_transaction_id' => $transfer->id,
        ]);
        $this->assertDatabaseHas('wallets', ['user_id' => $member->id, 'balance_cents' => 20000]);
        $this->assertDatabaseCount('wallet_transactions', 1);
        $this->assertDatabaseHas('admin_actions', [
            'actor_id' => $admin->id,
            'user_id' => $member->id,
            'action' => 'home_screen_bonus_marked_claimed',
            'amount_cents' => 0,
        ]);
        $this->actingAs($admin)
            ->getJson('/portal/admin/users/'.$member->id)
            ->assertOk()
            ->assertJsonPath('user.home_screen_bonus_claimed', true)
            ->assertJsonPath('user.home_screen_bonus_transaction_reference', $transfer->reference);

        $this->actingAs($member)
            ->withHeader('X-Home-Screen-Standalone', 'true')
            ->postJson('/portal/promotions/home-screen-bonus/claim')
            ->assertConflict();

        $this->actingAs($admin)
            ->postJson($endpoint)
            ->assertOk()
            ->assertJsonPath('marked', false);
        $this->assertDatabaseCount('wallet_transactions', 1);
        $this->assertDatabaseCount('admin_actions', 2);
    }

    public function test_admin_cannot_mark_a_non_admin_200_deposit_as_the_home_screen_bonus(): void
    {
        $member = $this->member();
        $transaction = WalletTransaction::create([
            'reference' => (string) \Illuminate\Support\Str::uuid(),
            'user_id' => $member->id,
            'request_id' => (string) \Illuminate\Support\Str::uuid(),
            'request_fingerprint' => hash('sha256', 'member-deposit'),
            'type' => 'deposit',
            'description' => 'Member deposit',
            'amount_cents' => 20000,
            'balance_after_cents' => 0,
            'status' => 'completed',
        ]);
        $admin = User::factory()->create(['is_admin' => true]);
        Wallet::create(['user_id' => $admin->id]);

        $this->actingAs($admin)
            ->postJson('/portal/admin/users/'.$member->id.'/transactions/'.$transaction->reference.'/mark-home-screen-bonus')
            ->assertUnprocessable();

        $this->assertDatabaseCount('promotion_claims', 0);
        $this->assertDatabaseCount('wallet_transactions', 1);
        $this->assertDatabaseCount('admin_actions', 0);
    }

    public function test_browser_tab_cannot_claim_the_bonus_without_standalone_signal(): void
    {
        $member = $this->member();

        $this->actingAs($member)
            ->postJson('/portal/promotions/home-screen-bonus/claim')
            ->assertForbidden();

        $this->assertDatabaseHas('wallets', ['user_id' => $member->id, 'balance_cents' => 0]);
        $this->assertDatabaseCount('promotion_claims', 0);
        $this->assertDatabaseCount('wallet_transactions', 0);
    }

    public function test_repeated_claim_does_not_credit_the_member_twice(): void
    {
        $member = $this->member();
        $request = $this->actingAs($member)->withHeader('X-Home-Screen-Standalone', 'true');

        $request->postJson('/portal/promotions/home-screen-bonus/claim')->assertOk();
        $request->postJson('/portal/promotions/home-screen-bonus/claim')->assertConflict();

        $this->assertDatabaseHas('wallets', ['user_id' => $member->id, 'balance_cents' => 20000]);
        $this->assertDatabaseCount('promotion_claims', 1);
        $this->assertDatabaseCount('wallet_transactions', 1);
    }

    public function test_bonus_claim_is_blocked_while_wallet_credits_are_paused_and_for_non_members(): void
    {
        $member = $this->member();
        config(['portal.financial_operations_enabled' => false]);
        $this->actingAs($member)
            ->withHeader('X-Home-Screen-Standalone', 'true')
            ->postJson('/portal/promotions/home-screen-bonus/claim')
            ->assertForbidden();

        config(['portal.financial_operations_enabled' => true]);
        $dummy = User::factory()->create(['is_dummy' => true]);
        Wallet::create(['user_id' => $dummy->id]);
        $this->actingAs($dummy)
            ->withHeader('X-Home-Screen-Standalone', 'true')
            ->postJson('/portal/promotions/home-screen-bonus/claim')
            ->assertForbidden();

        $this->assertDatabaseCount('promotion_claims', 0);
        $this->assertDatabaseCount('wallet_transactions', 0);
    }

    private function member(): User
    {
        $member = User::factory()->create();
        Wallet::create(['user_id' => $member->id]);

        return $member;
    }
}
