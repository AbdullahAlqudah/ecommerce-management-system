<?php

namespace Database\Seeders;

use App\Models\{Category, Product, User, Order, OrderItem};
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Seed only an empty ecommerce dataset. Never erase existing business data.
        if (User::exists() || Category::exists() || Product::exists() || Order::exists() || OrderItem::exists()) return;
        DB::transaction(function () {
            $users = User::factory(12)->create();
            $categories = Category::factory()->createMany(array_map(fn ($name) => ['name' => $name],
                ['Electronics', 'Accessories', 'Home & Living', 'Fashion', 'Sports', 'Office']));
            foreach ($categories as $category) {
                Product::factory(5)->create(['category_id' => $category->id]);
            }
            $products = Product::all();
            foreach (range(1, 15) as $i) {
                $order = Order::factory()->create(['user_id' => $users->random()->id]);
                foreach ($products->random(random_int(1, 4)) as $product) {
                    OrderItem::factory()->create([
                        'order_id' => $order->id, 'product_id' => $product->id,
                        'unit_price' => $product->price,
                    ]);
                }
            }
        });
    }
}
