<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EntityResource;
use App\Models\{User, Category, Product, Order, OrderItem};

class DashboardController extends Controller
{
    public function __invoke()
    {
        $revenue = OrderItem::whereHas('order', fn ($query) => $query->whereIn('status', ['paid', 'shipped']))
            ->selectRaw('COALESCE(SUM(unit_price * quantity), 0) AS total')->value('total');
        return response()->json([
            'total_users' => User::count(),
            'total_categories' => Category::count(),
            'total_products' => Product::count(),
            'total_orders' => Order::count(),
            'total_revenue' => number_format((float) $revenue, 2, '.', ''),
            'latest_orders' => EntityResource::collection(Order::with(['user', 'orderItems.product'])->latest('id')->limit(5)->get()),
        ]);
    }
}
