<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('faculty_content', function (Blueprint $t) {
            $t->id();
            $t->string('section', 30);
            $t->string('code', 100);
            $t->longText('payload');
            $t->unsignedInteger('revision')->default(1);
            $t->timestamps();
            $t->unique(['section', 'code']);
        });
        Schema::create('faculty_settings', function (Blueprint $t) {
            $t->string('name')->primary();
            $t->longText('payload');
        });
        Schema::create('faculty_categories', function (Blueprint $t) {
            $t->id();
            $t->string('name', 80)->unique();
        });
        Schema::create('faculty_articles', function (Blueprint $t) {
            $t->id();
            $t->foreignId('category')->constrained('faculty_categories');
            $t->string('title', 300);
            $t->longText('body');
            $t->string('state', 12)->default('draft');
            $t->timestamp('published')->nullable();
            $t->string('image_path')->nullable();
            $t->string('alt', 300)->default('');
            $t->unsignedInteger('revision')->default(1);
            $t->timestamps();
            $t->index(['state', 'published']);
        });
        Schema::create('faculty_article_categories', function (Blueprint $t) {
            $t->foreignId('article')->constrained('faculty_articles')->cascadeOnDelete();
            $t->foreignId('category')->constrained('faculty_categories');
            $t->primary(['article', 'category']);
        });
        Schema::create('faculty_media', function (Blueprint $t) {
            $t->string('code', 150)->primary();
            $t->string('path');
            $t->string('mime', 50);
        });
        Schema::create('faculty_audit', function (Blueprint $t) {
            $t->id();
            $t->string('action');
            $t->string('target');
            $t->timestamp('at')->useCurrent();
        });
    }

    public function down(): void
    {
        foreach (['faculty_audit', 'faculty_media', 'faculty_article_categories', 'faculty_articles', 'faculty_categories', 'faculty_settings', 'faculty_content'] as $table) {
            Schema::dropIfExists($table);
        }
    }
};
