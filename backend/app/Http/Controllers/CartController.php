<?php

namespace App\Http\Controllers;

use App\Models\CartItem;
use Illuminate\Http\Request;

class CartController extends Controller
{
    public function index(Request $request)
    {
        $items = CartItem::with('product')->where('user_id', $request->user()->id)->get();
        $subtotal = $items->sum(fn ($i) => $i->quantity * (float) $i->product->price);
        return response()->json(['items' => $items, 'subtotal' => round($subtotal, 2)]);
    }

    public function add(Request $request)
    {
        $data = $request->validate([
            'product_id' => ['required', 'exists:products,id'],
            'quantity' => ['required', 'integer', 'min:1', 'max:50'],
        ]);

        $existing = CartItem::where('user_id', $request->user()->id)
            ->where('product_id', $data['product_id'])
            ->first();

        if ($existing) {
            $existing->update(['quantity' => min(50, $existing->quantity + $data['quantity'])]);
        } else {
            CartItem::create([
                'user_id' => $request->user()->id,
                'product_id' => $data['product_id'],
                'quantity' => $data['quantity'],
            ]);
        }

        return $this->index($request);
    }

    public function update(Request $request, CartItem $cartItem)
    {
        if ($cartItem->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $data = $request->validate(['quantity' => ['required', 'integer', 'min:1', 'max:50']]);
        $cartItem->update(['quantity' => $data['quantity']]);
        return $this->index($request);
    }

    public function remove(Request $request, CartItem $cartItem)
    {
        if ($cartItem->user_id !== $request->user()->id) {
            return response()->json(['message' => 'Forbidden'], 403);
        }
        $cartItem->delete();
        return $this->index($request);
    }
}
