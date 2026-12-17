<?php

use App\Http\Controllers\Api\{UserController, CategoryController, ProductController, OrderController, OrderItemController, DashboardController};
use Illuminate\Support\Facades\Route;

foreach (['user', 'category', 'product', 'order', 'order_item'] as $parameter) {
    Route::pattern($parameter, '[0-9]+');
}
Route::get('/dashboard', DashboardController::class);
Route::apiResources([
    'users' => UserController::class,
    'categories' => CategoryController::class,
    'products' => ProductController::class,
    'orders' => OrderController::class,
    'order-items' => OrderItemController::class,
]);
