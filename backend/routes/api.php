<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CartController;
use App\Http\Controllers\CatalogController;
use App\Http\Controllers\ManageController;
use App\Http\Controllers\OrderController;
use Illuminate\Support\Facades\Route;

// Public catalog & location endpoints
Route::get('/categories', [CatalogController::class, 'categories']);
Route::get('/stores/nearby', [CatalogController::class, 'nearbyStores']);
Route::get('/products', [CatalogController::class, 'products']);
Route::get('/products/{product}', [CatalogController::class, 'productDetail']);

// Auth with strict rate limiting (brute-force defense)
Route::middleware('throttle:10,1')->group(function () {
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
});

// Authenticated routes (Sanctum)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::put('/auth/profile', [AuthController::class, 'updateProfile']);
    Route::post('/addresses', [AuthController::class, 'storeAddress']);
    Route::delete('/addresses/{address}', [AuthController::class, 'deleteAddress']);

    // Customer Cart & Orders
    Route::get('/cart', [CartController::class, 'index']);
    Route::post('/cart', [CartController::class, 'add']);
    Route::put('/cart/{cartItem}', [CartController::class, 'update']);
    Route::delete('/cart/{cartItem}', [CartController::class, 'remove']);

    Route::post('/orders/preview-store', [OrderController::class, 'previewStore']);
    Route::post('/orders/checkout', [OrderController::class, 'checkout']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{order}', [OrderController::class, 'show']);
    Route::post('/orders/{order}/cancel', [OrderController::class, 'cancel']);

    // Store Owner + Admin workspace
    Route::middleware('role:store_owner,admin')->prefix('manage')->group(function () {
        Route::get('/dashboard', [ManageController::class, 'dashboard']);
        Route::get('/stores', [ManageController::class, 'stores']);
        Route::post('/stores/{store}/toggle-open', [ManageController::class, 'toggleStoreOpen']);
        Route::get('/inventory', [ManageController::class, 'inventory']);
        Route::put('/inventory/{storeProduct}', [ManageController::class, 'updateStock']);
        Route::get('/orders', [ManageController::class, 'orders']);
        Route::put('/orders/{order}/status', [ManageController::class, 'updateOrderStatus']);
    });

    // Admin-only routes
    Route::middleware('role:admin')->prefix('admin')->group(function () {
        Route::post('/categories', [ManageController::class, 'storeCategory']);
        Route::post('/products', [ManageController::class, 'storeProduct']);
        Route::get('/customers', [ManageController::class, 'customers']);
        Route::get('/audit-logs', [ManageController::class, 'auditLogs']);
    });
});
