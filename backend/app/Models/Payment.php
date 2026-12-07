<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $fillable = ['order_id', 'method', 'status', 'transaction_ref', 'amount', 'paid_at'];
    protected $casts = ['paid_at' => 'datetime', 'amount' => 'float'];
    public function order() { return $this->belongsTo(Order::class); }
}
