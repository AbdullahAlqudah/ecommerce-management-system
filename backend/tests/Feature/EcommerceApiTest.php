<?php

namespace Tests\Feature;

use App\Models\{Category, Product, User, Order, OrderItem};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EcommerceApiTest extends TestCase
{
    use RefreshDatabase;

    public function testCrudRelationshipsTotalsAndValidation(): void
    {
        $user = $this->postJson('/api/users', ['name'=>'Jane Doe','email'=>'jane@example.com','password'=>'examplePass123'])
            ->assertCreated()->assertJsonMissingPath('data.password')->json('data.id');
        $category = $this->postJson('/api/categories', ['name'=>'Electronics'])->assertCreated()->json('data.id');
        $product = $this->postJson('/api/products', ['name'=>'Mouse','category_id'=>$category,'price'=>12.50])
            ->assertCreated()->assertJsonPath('data.category.name','Electronics')->json('data.id');
        $order = $this->postJson('/api/orders', ['user_id'=>$user,'status'=>'paid'])->assertCreated()->json('data.id');
        $item = $this->postJson('/api/order-items', ['order_id'=>$order,'product_id'=>$product,'quantity'=>2])
            ->assertCreated()->assertJsonPath('data.subtotal','25.00')->json('data.id');
        $this->getJson("/api/orders/$order")->assertOk()->assertJsonPath('data.customer.name','Jane Doe')->assertJsonPath('data.total','25.00');
        $this->patchJson("/api/order-items/$item", ['quantity'=>3])->assertOk()->assertJsonPath('data.subtotal','37.50');
        $this->getJson('/api/dashboard')->assertOk()->assertJsonPath('total_revenue','37.50')->assertJsonPath('total_products',1);
        $this->getJson('/api/products')->assertOk()->assertJsonStructure(['data','links','meta']);
        $this->postJson('/api/products', ['name'=>'Invalid','price'=>-1])->assertUnprocessable();
        $this->postJson('/api/order-items', ['order_id'=>$order,'product_id'=>$product,'quantity'=>1])->assertUnprocessable();
        $this->deleteJson("/api/products/$product")->assertStatus(409);
        $this->patchJson("/api/products/$product", ['price'=>13])->assertOk();
        $this->getJson("/api/orders/$order")->assertJsonPath('data.total','37.50');
        $this->deleteJson("/api/order-items/$item")->assertNoContent();
        $this->deleteJson("/api/orders/$order")->assertNoContent();
        $this->deleteJson("/api/products/$product")->assertNoContent();
        $this->deleteJson("/api/categories/$category")->assertNoContent();
        $this->deleteJson("/api/users/$user")->assertNoContent();
        $this->getJson("/api/products/$product")->assertNotFound();
    }

    public function testImageReplacementPreservationAndDeletion(): void
    {
        Storage::fake('public');
        $makeImage = fn ($name) => UploadedFile::fake()->createWithContent($name, base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jT1sAAAAASUVORK5CYII='));
        $id = $this->post('/api/categories', ['name'=>'Images','image'=>$makeImage('first.png')], ['Accept'=>'application/json'])
            ->assertCreated()->json('data.id');
        $productId = $this->post('/api/products', ['name'=>'Photo product','category_id'=>$id,'price'=>10,'image'=>$makeImage('product.png')], ['Accept'=>'application/json'])->assertCreated()->json('data.id');
        $productImage = Product::findOrFail($productId)->image;
        Storage::disk('public')->assertExists($productImage);
        $this->deleteJson("/api/products/$productId")->assertNoContent();
        Storage::disk('public')->assertMissing($productImage);
        $old = Category::findOrFail($id)->image;
        Storage::disk('public')->assertExists($old);
        $this->patchJson("/api/categories/$id", ['name'=>'New Name'])->assertOk();
        $this->assertSame($old, Category::findOrFail($id)->image);
        $this->post("/api/categories/$id", ['_method'=>'PATCH','image'=>$makeImage('second.png')], ['Accept'=>'application/json'])->assertOk();
        $new = Category::findOrFail($id)->image;
        Storage::disk('public')->assertMissing($old);
        Storage::disk('public')->assertExists($new);
        $this->deleteJson("/api/categories/$id")->assertNoContent();
        Storage::disk('public')->assertMissing($new);
    }
}
