<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/login', fn() => response()->json(['message' => 'Non authentifié'], 401))->name('login');

Route::get('/docs', function () {
    return file_get_contents(public_path('docs/index.html'));
});
