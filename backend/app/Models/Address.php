<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Address extends Model
{
    protected $fillable = ['user_id', 'label', 'street', 'city', 'pincode', 'latitude', 'longitude', 'is_default'];
    protected $casts = ['is_default' => 'boolean', 'latitude' => 'float', 'longitude' => 'float'];
    public function user() { return $this->belongsTo(User::class); }
}
