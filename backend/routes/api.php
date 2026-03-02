<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserMemoryController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::post('sendOtp',[AuthController::class,'sendOtp']);
Route::post('loginWithOtp',[AuthController::class,'loginWithOtp']);

//u488432362_nexnotes
//- U9/B8ORzs4q/
Route::middleware([
    'auth:sanctum'
])->prefix('user')->group(function (){
    Route::post('memory',[UserMemoryController::class,'store']);
    Route::get('memory',[UserMemoryController::class,'getMemory']);
    
});


// createUser
// create_user