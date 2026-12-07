<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Product extends Model
{
    protected $fillable = ['category_id', 'name', 'slug', 'unit', 'description', 'price', 'image_url', 'is_active'];
    protected $casts = ['is_active' => 'boolean', 'price' => 'float'];
    public function category() { return $this->belongsTo(Category::class); }
    public function storeProducts() { return $this->hasMany(StoreProduct::class); }
}
