<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/login', fn() => response()->json(['message' => 'Non authentifié'], 401))->name('login');

Route::get('/docs', function () {
    return file_get_contents(public_path('docs/index.html'));
});

// Sert les images du disque public même si le lien symbolique storage:link n'existe pas.
Route::get('/storage/{path}', function (string $path) {
    abort_unless(Storage::disk('public')->exists($path), 404);

    return Storage::disk('public')->response($path);
})->where('path', '.*');
