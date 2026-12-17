<?php

namespace App\Http\Controllers\Api;

use App\Models\OrderItem;

class OrderItemController extends CrudController
{
    protected string $model = OrderItem::class;
}
