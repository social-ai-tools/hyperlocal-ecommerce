<?php

namespace App\Http\Controllers;

use App\Helpers\Audit;
use App\Models\AuditLog;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\Store;
use App\Models\StoreProduct;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ManageController extends Controller
{
    public function dashboard(Request $request)
    {
        $user = $request->user();
        $storeIds = $user->role === 'store_owner'
            ? Store::where('owner_id', $user->id)->pluck('id')
            : Store::pluck('id');

        $ordersQuery = Order::whereIn('store_id', $storeIds);
        $lowStockCount = StoreProduct::whereIn('store_id', $storeIds)
            ->whereColumn('stock', '<=', 'low_stock_threshold')
            ->count();

        return response()->json([
            'kpis' => [
                'total_customers' => User::where('role', 'customer')->count(),
                'total_stores' => Store::count(),
                'open_stores' => Store::where('is_open', true)->count(),
                'total_products' => Product::count(),
                'total_orders' => (clone $ordersQuery)->count(),
                'total_revenue' => round((clone $ordersQuery)->where('status', '!=', 'canceled')->sum('total_amount'), 2),
                'low_stock_alerts' => $lowStockCount,
            ],
            'recent_orders' => (clone $ordersQuery)->with(['user', 'store', 'payment', 'delivery'])->latest()->limit(5)->get(),
        ]);
    }

    public function storeCategory(Request $request)
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'description' => ['nullable', 'string'],
        ]);
        $cat = Category::create([
            'name' => $data['name'],
            'slug' => Str::slug($data['name']) . '-' . Str::random(4),
            'description' => $data['description'] ?? null,
        ]);
        return response()->json(['category' => $cat], 201);
    }

    public function storeProduct(Request $request)
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:categories,id'],
            'name' => ['required', 'string', 'max:150'],
            'unit' => ['required', 'string', 'max:50'],
            'description' => ['nullable', 'string'],
            'price' => ['required', 'numeric', 'min:1'],
            'image_url' => ['nullable', 'url'],
        ]);
        $data['slug'] = Str::slug($data['name']) . '-' . Str::random(4);
        $product = Product::create($data);
        Audit::record($request->user()->id, 'product_created', 'Created product: ' . $product->name, $request);
        return response()->json(['product' => $product], 201);
    }

    public function stores(Request $request)
    {
        $q = Store::with('owner');
        if ($request->user()->role === 'store_owner') {
            $q->where('owner_id', $request->user()->id);
        }
        return response()->json(['stores' => $q->get()]);
    }

    public function toggleStoreOpen(Request $request, Store $store)
    {
        if ($request->user()->role === 'store_owner' && $store->owner_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $store->update(['is_open' => !$store->is_open]);
        Audit::record($request->user()->id, 'store_toggled', "{$store->name} open=" . ($store->is_open ? 'true' : 'false'), $request);
        return response()->json(['store' => $store]);
    }

    public function inventory(Request $request)
    {
        $q = StoreProduct::with(['store', 'product']);
        if ($request->user()->role === 'store_owner') {
            $storeIds = Store::where('owner_id', $request->user()->id)->pluck('id');
            $q->whereIn('store_id', $storeIds);
        } elseif ($request->filled('store_id')) {
            $q->where('store_id', $request->integer('store_id'));
        }
        return response()->json(['inventory' => $q->get()]);
    }

    public function updateStock(Request $request, StoreProduct $storeProduct)
    {
        if ($request->user()->role === 'store_owner' && $storeProduct->store->owner_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $data = $request->validate([
            'stock' => ['required', 'integer', 'min:0'],
            'low_stock_threshold' => ['sometimes', 'integer', 'min:1'],
            'is_available' => ['sometimes', 'boolean'],
        ]);
        $storeProduct->update($data);
        Audit::record($request->user()->id, 'stock_updated', "Updated stock for {$storeProduct->product->name} at {$storeProduct->store->name} to {$storeProduct->stock}", $request);
        return response()->json(['store_product' => $storeProduct->fresh(['store', 'product'])]);
    }

    public function orders(Request $request)
    {
        $q = Order::with(['user', 'store', 'address', 'items', 'payment', 'delivery'])->latest();
        if ($request->user()->role === 'store_owner') {
            $q->whereIn('store_id', Store::where('owner_id', $request->user()->id)->pluck('id'));
        }
        return response()->json(['orders' => $q->get()]);
    }

    public function updateOrderStatus(Request $request, Order $order)
    {
        if ($request->user()->role === 'store_owner' && $order->store->owner_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $data = $request->validate([
            'status' => ['required', 'in:pending,confirmed,packing,out_for_delivery,delivered,canceled'],
            'delivery_person_name' => ['nullable', 'string', 'max:100'],
            'delivery_person_phone' => ['nullable', 'string', 'max:20'],
        ]);

        $order->update(['status' => $data['status']]);
        if ($order->delivery) {
            $deliveryStatus = match ($data['status']) {
                'out_for_delivery' => 'in_transit',
                'delivered' => 'delivered',
                'canceled' => 'canceled',
                default => !empty($data['delivery_person_name']) ? 'assigned' : $order->delivery->status,
            };
            $order->delivery->update([
                'delivery_person_name' => $data['delivery_person_name'] ?? $order->delivery->delivery_person_name,
                'delivery_person_phone' => $data['delivery_person_phone'] ?? $order->delivery->delivery_person_phone,
                'status' => $deliveryStatus,
                'delivered_at' => $data['status'] === 'delivered' ? now() : $order->delivery->delivered_at,
            ]);
        }
        if ($data['status'] === 'delivered' && $order->payment?->method === 'cod') {
            $order->payment->update(['status' => 'paid', 'paid_at' => now()]);
        }

        Audit::record($request->user()->id, 'order_status_updated', "{$order->order_number} -> {$data['status']}", $request);
        return response()->json(['order' => $order->fresh(['user', 'store', 'address', 'items', 'payment', 'delivery'])]);
    }

    public function customers()
    {
        $customers = User::where('role', 'customer')->withCount('orders')->get();
        return response()->json(['customers' => $customers]);
    }

    public function auditLogs()
    {
        return response()->json([
            'audit_logs' => AuditLog::with('user:id,name,email,role')->latest()->limit(100)->get(),
        ]);
    }
}
