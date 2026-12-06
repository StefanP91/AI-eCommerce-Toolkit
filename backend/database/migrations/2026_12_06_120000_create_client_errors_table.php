<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('client_errors', function (Blueprint $table) {
            $table->id();
            $table->string('type', 64);
            $table->string('message', 1000);
            $table->string('source', 500)->nullable();
            $table->unsignedInteger('line')->nullable();
            $table->unsignedInteger('column')->nullable();
            $table->string('url', 1000)->nullable();
            $table->string('path', 255)->nullable();
            $table->text('stack')->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('visitor_hash', 64)->nullable()->index();
            $table->unsignedInteger('occurrences')->default(1);
            $table->timestamp('last_seen_at')->nullable()->index();
            $table->timestamps();

            $table->index(['type', 'created_at']);
            $table->index(['message', 'path']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('client_errors');
    }
};
