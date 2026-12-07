<?php

namespace App\Http\Controllers;

use App\Helpers\Audit;
use App\Helpers\Geo;
use App\Models\Address;
use App\Models\CartItem;
use App\Models\Delivery;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Payment;
use App\Models\Store;
use App\Models\StoreProduct;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class OrderController extends Controller
{
    public function previewStore(Request $request)
    {
        $data = $request->validate(['address_id' => ['required', 'exists:addresses,id']]);
        $address = Address::where('id', $data['address_id'])->where('user_id', $request->user()->id)->firstOrFail();
        $cartItems = CartItem::with('product')->where('user_id', $request->user()->id)->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['message' => 'Your cart is empty.'], 422);
        }

        $match = $this->findNearestEligibleStore($address, $cartItems);
        if (!$match) {
            return response()->json([
                'eligible' => false,
                'message' => 'No open store within 15 km currently holds stock for all items in your cart.',
            ], 422);
        }

        return response()->json([
            'eligible' => true,
            'store' => $match['store'],
            'distance_km' => $match['distance_km'],
        ]);
    }

    public function checkout(Request $request)
    {
        $data = $request->validate([
            'address_id' => ['required', 'exists:addresses,id'],
            'payment_method' => ['required', 'in:cod,online_simulated'],
        ]);

        $user = $request->user();
        $address = Address::where('id', $data['address_id'])->where('user_id', $user->id)->firstOrFail();
        $cartItems = CartItem::with('product')->where('user_id', $user->id)->get();

        if ($cartItems->isEmpty()) {
            return response()->json(['message' => 'Your cart is empty.'], 422);
        }

        $order = DB::transaction(function () use ($user, $address, $cartItems, $data, $request) {
            $match = $this->findNearestEligibleStore($address, $cartItems, true);
            if (!$match) {
                abort(422, 'No open store within 15 km holds complete stock for your cart.');
            }

            $store = $match['store'];
            $subtotal = $cartItems->sum(fn ($i) => $i->quantity * (float) $i->product->price);
            $deliveryFee = 20.00;
            $total = round($subtotal + $deliveryFee, 2);

            $order = Order::create([
                'order_number' => 'HL-' . strtoupper(Str::random(8)),
                'user_id' => $user->id,
                'store_id' => $store->id,
                'address_id' => $address->id,
                'distance_km' => $match['distance_km'],
                'subtotal' => round($subtotal, 2),
                'delivery_fee' => $deliveryFee,
                'total_amount' => $total,
                'status' => 'pending',
            ]);

            foreach ($cartItems as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item->product_id,
                    'product_name' => $item->product->name,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->product->price,
                    'line_total' => round($item->quantity * (float) $item->product->price, 2),
                ]);

                StoreProduct::where('store_id', $store->id)
                    ->where('product_id', $item->product_id)
                    ->decrement('stock', $item->quantity);
            }

            $isOnline = $data['payment_method'] === 'online_simulated';
            Payment::create([
                'order_id' => $order->id,
                'method' => $data['payment_method'],
                'status' => $isOnline ? 'paid' : 'pending',
                'transaction_ref' => $isOnline ? 'SIM-TXN-' . strtoupper(Str::random(10)) : null,
                'amount' => $total,
                'paid_at' => $isOnline ? now() : null,
            ]);

            Delivery::create([
                'order_id' => $order->id,
                'status' => 'pending',
            ]);

            CartItem::where('user_id', $user->id)->delete();
            Audit::record($user->id, 'order_created', "Order {$order->order_number} assigned to {$store->name} ({$match['distance_km']} km)", $request);

            return $order->load(['store', 'address', 'items', 'payment', 'delivery']);
        });

        return response()->json(['order' => $order], 201);
    }

    public function index(Request $request)
    {
        $orders = Order::with(['store', 'payment', 'delivery', 'items'])
            ->where('user_id', $request->user()->id)
            ->latest()
            ->get();
        return response()->json(['orders' => $orders]);
    }

    public function show(Request $request, Order $order)
    {
        if ($order->user_id !== $request->user()->id && !in_array($request->user()->role, ['admin', 'store_owner'], true)) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        return response()->json(['order' => $order->load(['user', 'store', 'address', 'items', 'payment', 'delivery'])]);
    }

    public function cancel(Request $request, Order $order)
    {
        if ($order->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        if (!in_array($order->status, ['pending', 'confirmed'], true)) {
            return response()->json(['message' => 'Order can no longer be canceled after packing starts.'], 422);
        }

        DB::transaction(function () use ($order, $request) {
            foreach ($order->items as $item) {
                StoreProduct::where('store_id', $order->store_id)
                    ->where('product_id', $item->product_id)
                    ->increment('stock', $item->quantity);
            }
            $order->update(['status' => 'canceled']);
            $order->delivery?->update(['status' => 'canceled']);
            if ($order->payment && $order->payment->status === 'paid') {
                $order->payment->update(['status' => 'refunded']);
            }
            Audit::record($request->user()->id, 'order_canceled', "Canceled order {$order->order_number}", $request);
        });

        return response()->json(['order' => $order->fresh(['store', 'address', 'items', 'payment', 'delivery'])]);
    }

    private function findNearestEligibleStore(Address $address, $cartItems, bool $lockForUpdate = false): ?array
    {
        $candidates = Store::where('is_open', true)->get()
            ->map(fn ($s) => [
                'store' => $s,
                'distance_km' => Geo::haversineKm((float) $address->latitude, (float) $address->longitude, (float) $s->latitude, (float) $s->longitude),
            ])
            ->filter(fn ($row) => $row['distance_km'] <= Geo::MAX_RADIUS_KM)
            ->sortBy('distance_km');

        foreach ($candidates as $row) {
            $storeId = $row['store']->id;
            $hasAll = true;
            foreach ($cartItems as $item) {
                $q = StoreProduct::where('store_id', $storeId)
                    ->where('product_id', $item->product_id)
                    ->where('is_available', true);
                if ($lockForUpdate) {
                    $q->lockForUpdate();
                }
                $sp = $q->first();
                if (!$sp || $sp->stock < $item->quantity) {
                    $hasAll = false;
                    break;
                }
            }
            if ($hasAll) {
                return $row;
            }
        }
        return null;
    }
}
