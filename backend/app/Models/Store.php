<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Store extends Model
{
    protected $fillable = ['owner_id', 'name', 'phone', 'address', 'city', 'pincode', 'latitude', 'longitude', 'is_open'];
    protected $casts = ['is_open' => 'boolean', 'latitude' => 'float', 'longitude' => 'float'];
    public function owner() { return $this->belongsTo(User::class, 'owner_id'); }
    public function storeProducts() { return $this->hasMany(StoreProduct::class); }
    public function orders() { return $this->hasMany(Order::class); }
}
