<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\EntityResource;
use App\Models\{Category, Product, Order, OrderItem, User};
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

abstract class CrudController extends Controller
{
    protected string $model;
    protected function query()
    {
        $query = $this->model::query();
        return match ($this->model) {
            User::class => $query->withCount('orders'),
            Category::class => $query->withCount('products'),
            Product::class => $query->with('category'),
            Order::class => $query->with(['user', 'orderItems.product']),
            OrderItem::class => $query->with('product'),
        };
    }
    public function index(Request $request)
    {
        $perPage = max(1, min(100, (int) $request->input('per_page', 10)));
        return EntityResource::collection($this->query()->latest('id')->paginate($perPage));
    }
    public function show(int $id)
    {
        return new EntityResource($this->query()->findOrFail($id));
    }
    protected function rules(?Model $record): array
    {
        $required = $record ? 'sometimes|required' : 'required';
        $image = 'sometimes|nullable|image|mimes:jpg,jpeg,png,webp|max:2048';
        return match ($this->model) {
            User::class => [
                'name' => "$required|string|max:191",
                'email' => [$required === 'required' ? 'required' : 'sometimes', 'required', 'email', 'max:191', Rule::unique('users')->ignore($record?->id)],
                'password' => $record ? 'sometimes|required|string|min:8|max:72' : 'required|string|min:8|max:72',
            ],
            Category::class => [
                'name' => [$required === 'required' ? 'required' : 'sometimes', 'required', 'string', 'max:191', Rule::unique('categories')->ignore($record?->id)],
                'description' => 'sometimes|nullable|string|max:2000', 'image' => $image,
            ],
            Product::class => [
                'category_id' => "$required|integer|exists:categories,id",
                'name' => "$required|string|max:191", 'description' => 'sometimes|nullable|string|max:2000',
                'price' => "$required|numeric|min:0|max:99999999.99|decimal:0,2", 'image' => $image,
            ],
            Order::class => [
                'user_id' => "$required|integer|exists:users,id",
                'status' => "$required|in:pending,paid,shipped,cancelled",
            ],
            OrderItem::class => [
                'order_id' => "$required|integer|exists:orders,id",
                'product_id' => "$required|integer|exists:products,id",
                'quantity' => "$required|integer|min:1|max:10000",
                'unit_price' => 'sometimes|required|numeric|min:0|max:99999999.99|decimal:0,2',
            ],
        };
    }
    protected function save(Request $request, ?Model $record = null): Model
    {
        $data = $request->validate($this->rules($record));
        if ($this->model === OrderItem::class) {
            $orderId = $data['order_id'] ?? $record?->order_id;
            $productId = $data['product_id'] ?? $record?->product_id;
            $duplicate = OrderItem::where('order_id', $orderId)->where('product_id', $productId);
            if ($record) $duplicate->where('id', '!=', $record->id);
            if ($duplicate->exists()) {
                throw \Illuminate\Validation\ValidationException::withMessages(['product_id' => ['This product is already in the order. Edit its quantity instead.']]);
            }
            if (!isset($data['unit_price']) && (!$record || (int) $productId !== (int) $record->product_id)) {
                $data['unit_price'] = Product::findOrFail($productId)->price;
            }
        }
        $hasImage = in_array($this->model, [Product::class, Category::class], true);
        $oldImage = $hasImage ? $record?->image : null;
        $newImage = null;
        if ($hasImage) {
            unset($data['image']);
            if ($request->hasFile('image')) {
                $newImage = $request->file('image')->store($this->model === Product::class ? 'products' : 'categories', 'public');
                if (!$newImage) abort(500, 'Unable to store image.');
                $data['image'] = $newImage;
            }
        }
        try {
            if ($record) {
                $record->update($data);
            } else {
                $record = $this->model::create($data);
            }
        } catch (\Throwable $e) {
            if ($newImage) Storage::disk('public')->delete($newImage);
            throw $e;
        }
        if ($newImage && $oldImage) Storage::disk('public')->delete($oldImage);
        return $this->query()->findOrFail($record->id);
    }
    public function store(Request $request)
    {
        return (new EntityResource($this->save($request)))->response()->setStatusCode(201);
    }
    public function update(Request $request, int $id)
    {
        return new EntityResource($this->save($request, $this->model::findOrFail($id)));
    }
    public function destroy(int $id)
    {
        $record = $this->model::findOrFail($id);
        $image = in_array($this->model, [Product::class, Category::class], true) ? $record->image : null;
        try {
            $record->delete();
        } catch (QueryException $e) {
            if (in_array((string) $e->getCode(), ['23000', '23503'], true)) {
                return response()->json(['message' => 'This record is linked to other records. Remove the dependencies first.'], 409);
            }
            throw $e;
        }
        if ($image) Storage::disk('public')->delete($image);
        return response()->noContent();
    }
}

