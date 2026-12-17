<?php

namespace App\Http\Resources;

use App\Models\{Category, Product, Order, OrderItem, User};
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Facades\Storage;

class EntityResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $model = $this->resource;
        $base = ['id' => $model->id, 'created_at' => $model->created_at?->toISOString()];
        if ($model instanceof User) {
            return $base + ['name' => $model->name, 'email' => $model->email,
                'orders_count' => $model->orders_count ?? $model->orders()->count()];
        }
        if ($model instanceof Category || $model instanceof Product) {
            $data = $base + [
                'name' => $model->name,
                'description' => $model->description,
                'image_url' => $model->image ? url(Storage::disk('public')->url($model->image)) : null,
            ];
            if ($model instanceof Category) {
                return $data + ['products_count' => $model->products_count ?? $model->products()->count()];
            }
            return $data + [
                'price' => $model->price, 'category_id' => $model->category_id,
                'category' => $model->category ? ['id' => $model->category->id, 'name' => $model->category->name] : null,
            ];
        }
        if ($model instanceof Order) {
            $items = $model->orderItems;
            // Use integer cents for totals to avoid floating-point accumulation.
            $cents = $items->sum(fn ($item) => (int) round((float) $item->unit_price * 100) * $item->quantity);
            return $base + [
                'user_id' => $model->user_id,
                'customer' => $model->user ? ['id' => $model->user->id, 'name' => $model->user->name, 'email' => $model->user->email] : null,
                'status' => $model->status, 'total' => number_format($cents / 100, 2, '.', ''),
                'items' => self::collection($items),
            ];
        }
        if ($model instanceof OrderItem) {
            return $base + [
                'order_id' => $model->order_id, 'product_id' => $model->product_id,
                'product' => $model->product ? ['id' => $model->product->id, 'name' => $model->product->name, 'price' => $model->product->price] : null,
                'quantity' => $model->quantity, 'unit_price' => $model->unit_price,
                'subtotal' => number_format((int) round((float) $model->unit_price * 100) * $model->quantity / 100, 2, '.', ''),
            ];
        }
        return $base;
    }
}
