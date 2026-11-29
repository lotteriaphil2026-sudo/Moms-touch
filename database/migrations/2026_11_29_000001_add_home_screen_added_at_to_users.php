<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->timestamp('home_screen_added_at')->nullable()->after('last_seen_at');
        });

        $claimedUsers = DB::table('promotion_claims')
            ->where('promotion_key', 'home-screen-200')
            ->get(['user_id', 'created_at']);

        foreach ($claimedUsers as $claim) {
            DB::table('users')
                ->where('id', $claim->user_id)
                ->whereNull('home_screen_added_at')
                ->update(['home_screen_added_at' => $claim->created_at]);
        }
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn('home_screen_added_at');
        });
    }
};
