<?php

use App\Http\Controllers\Api\AuthController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('sendOtp',[AuthController::class,'sendOtp']);
Route::post('loginWithOtp',[AuthController::class,'loginWithOtp']);

