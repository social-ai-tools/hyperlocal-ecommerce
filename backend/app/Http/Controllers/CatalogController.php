<?php

namespace App\Http\Controllers;

use App\Helpers\Geo;
use App\Models\Category;
use App\Models\Product;
use App\Models\Store;
use Illuminate\Http\Request;

class CatalogController extends Controller
{
    public function categories()
    {
        return response()->json([
            'categories' => Category::where('is_active', true)->orderBy('name')->get(),
        ]);
    }

    public function nearbyStores(Request $request)
    {
        $hasCoords = $request->filled('lat') && $request->filled('lng');
        $lat = $hasCoords ? (float) $request->input('lat') : null;
        $lng = $hasCoords ? (float) $request->input('lng') : null;

        $stores = Store::orderBy('name')->get()->map(function ($store) use ($lat, $lng) {
            $distance = ($lat !== null && $lng !== null)
                ? Geo::haversineKm($lat, $lng, (float) $store->latitude, (float) $store->longitude)
                : null;
            $store->distance_km = $distance;
            $store->within_radius = $distance === null ? true : ($distance <= Geo::MAX_RADIUS_KM);
            return $store;
        });

        if ($hasCoords) {
            $stores = $stores->filter(fn ($s) => $s->within_radius)->sortBy('distance_km')->values();
        }

        return response()->json(['stores' => $stores, 'max_radius_km' => Geo::MAX_RADIUS_KM]);
    }

    public function products(Request $request)
    {
        $hasCoords = $request->filled('lat') && $request->filled('lng');
        $lat = $hasCoords ? (float) $request->input('lat') : null;
        $lng = $hasCoords ? (float) $request->input('lng') : null;

        $eligibleStoreIds = null;
        if ($hasCoords) {
            $eligibleStoreIds = Store::where('is_open', true)->get()
                ->filter(fn ($s) => Geo::haversineKm($lat, $lng, (float) $s->latitude, (float) $s->longitude) <= Geo::MAX_RADIUS_KM)
                ->pluck('id')
                ->all();
        }

        $query = Product::with(['category', 'storeProducts.store'])->where('is_active', true);

        if ($request->filled('category_id')) {
            $query->where('category_id', $request->integer('category_id'));
        }
        if ($request->filled('q')) {
            $q = $request->string('q');
            $query->where(fn ($sub) => $sub->where('name', 'like', "%{$q}%")->orWhere('description', 'like', "%{$q}%"));
        }

        $products = $query->get()->map(function ($product) use ($eligibleStoreIds) {
            $matching = $product->storeProducts->filter(function ($sp) use ($eligibleStoreIds) {
                if (!$sp->is_available || $sp->stock <= 0 || !$sp->store?->is_open) return false;
                return $eligibleStoreIds === null || in_array($sp->store_id, $eligibleStoreIds, true);
            });
            $product->nearby_store_count = $matching->count();
            return $product;
        });

        if ($request->boolean('only_in_stock')) {
            $products = $products->filter(fn ($p) => $p->nearby_store_count > 0)->values();
        }

        return response()->json(['products' => $products]);
    }

    public function productDetail(Request $request, Product $product)
    {
        $lat = $request->input('lat');
        $lng = $request->input('lng');
        $product->load(['category', 'storeProducts.store']);

        $stores = $product->storeProducts->map(function ($sp) use ($lat, $lng) {
            $distance = ($lat !== null && $lng !== null)
                ? Geo::haversineKm((float) $lat, (float) $lng, (float) $sp->store->latitude, (float) $sp->store->longitude)
                : null;
            return [
                'store_id' => $sp->store_id,
                'store_name' => $sp->store->name,
                'is_open' => $sp->store->is_open,
                'stock' => $sp->stock,
                'distance_km' => $distance,
            ];
        })->filter(fn ($row) => $row['distance_km'] === null || $row['distance_km'] <= Geo::MAX_RADIUS_KM)
          ->sortBy('distance_km')
          ->values();

        return response()->json(['product' => $product, 'store_availability' => $stores]);
    }
}
