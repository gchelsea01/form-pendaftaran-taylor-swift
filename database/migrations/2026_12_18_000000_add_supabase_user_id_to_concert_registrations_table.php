<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('concert_registrations', function (Blueprint $table) {
            $table->uuid('supabase_user_id')->nullable()->after('booking_code')->index();
        });
    }

    public function down(): void
    {
        Schema::table('concert_registrations', function (Blueprint $table) {
            $table->dropIndex(['supabase_user_id']);
            $table->dropColumn('supabase_user_id');
        });
    }
};
