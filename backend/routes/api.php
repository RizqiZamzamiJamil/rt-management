<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\BillController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\FeeTypeController;
use App\Http\Controllers\Api\HouseController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\ResidentController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::apiResource('/residents', ResidentController::class);

    Route::apiResource('/houses', HouseController::class);
    Route::post('/houses/{house}/assign-resident', [HouseController::class, 'assignResident']);
    Route::post('/houses/{house}/vacate-resident', [HouseController::class, 'vacateResident']);

    Route::apiResource('/bills', BillController::class);
    Route::post('/bills/generate-auto', [BillController::class, 'generateAutoBills']);
    Route::get('/fee-types', [FeeTypeController::class, 'index']);

    Route::apiResource('/payments', PaymentController::class)->only(['index','store','show','destroy']);

    Route::apiResource('/expenses', ExpenseController::class);

    Route::get('/reports/dashboard', [ReportController::class, 'dashboard']);
    Route::get('/reports/monthly', [ReportController::class, 'monthly']);
    Route::get('/reports/yearly', [ReportController::class, 'yearly']);
});
