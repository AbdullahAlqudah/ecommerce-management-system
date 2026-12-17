<?php

namespace App\Http\Controllers\Api;

use App\Models\Order;

class OrderController extends CrudController
{
    protected string $model = Order::class;
}
