<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Order extends Model
{
    protected $fillable = ['order_number', 'user_id', 'store_id', 'address_id', 'distance_km', 'subtotal', 'delivery_fee', 'total_amount', 'status'];
    protected $casts = ['distance_km' => 'float', 'subtotal' => 'float', 'delivery_fee' => 'float', 'total_amount' => 'float'];
    public function user() { return $this->belongsTo(User::class); }
    public function store() { return $this->belongsTo(Store::class); }
    public function address() { return $this->belongsTo(Address::class); }
    public function items() { return $this->hasMany(OrderItem::class); }
    public function payment() { return $this->hasOne(Payment::class); }
    public function delivery() { return $this->hasOne(Delivery::class); }
}
