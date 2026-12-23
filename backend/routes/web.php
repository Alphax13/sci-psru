<?php

use App\Http\Controllers\FacultyController;
use App\Services\PublicSources;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::prefix('api/v1')->group(function () {
    Route::get('tqf', fn (PublicSources $s) => $s->tqf());
    Route::get('research', function (Request $r, PublicSources $s) {
        return $s->research($r->validate(['q' => 'nullable|string|max:120', 'page' => 'nullable|integer|min:1|max:1000', 'year' => 'nullable|regex:/^20[0-9]{2}$/', 'index' => 'nullable|regex:/^[A-Z][A-Z0-9_]{0,40}$/']));
    });
    Route::get('health', [FacultyController::class, 'health']);
    Route::get('sitemap.xml', [FacultyController::class, 'sitemap']);
    Route::get('site', [FacultyController::class, 'state']);
    Route::get('facebook', [FacultyController::class, 'facebook']);
    Route::get('categories', [FacultyController::class, 'categories']);
    Route::get('news', [FacultyController::class, 'news']);
    Route::get('news/{id}', [FacultyController::class, 'article'])->where('id', '-?[1-9][0-9]{0,17}');
    Route::get('news/{id}/image', [FacultyController::class, 'image'])->whereNumber('id');
    Route::get('media/{code}', [FacultyController::class, 'media'])->where('code', '[A-Za-z0-9_-]+');
    Route::get('csrf', [FacultyController::class, 'csrf']);
    Route::post('login', [FacultyController::class, 'login'])->middleware('throttle:8,10');
    Route::post('logout', [FacultyController::class, 'logout']);
    Route::get('downloads/{code}', [FacultyController::class, 'download'])->where('code','[a-f0-9-]+');
    Route::post('admin/downloads', [FacultyController::class, 'saveDownload']);
    Route::get('admin', [FacultyController::class, 'admin']);
    Route::post('admin/news', [FacultyController::class, 'saveArticle']);
    Route::get('admin/news/{id}/image', [FacultyController::class, 'previewImage'])->whereNumber('id');
    Route::post('admin/remove/{section}/{code}', [FacultyController::class,'removeRecord']);
    Route::post('admin/wordpress/{code}', [FacultyController::class,'wordpressChange'])->where('code','-[1-9][0-9]{0,16}');
    Route::post('admin/categories', [FacultyController::class, 'saveCategory']);
    Route::post('admin/content/{section}/{code}', [FacultyController::class, 'saveRecord']);
    Route::post('admin/facebook/{code}/visibility', [FacultyController::class, 'toggle']);
    Route::post('admin/facebook/sync',[FacultyController::class, 'sync']);
});
