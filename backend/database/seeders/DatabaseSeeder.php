<?php

namespace Database\Seeders;

use App\Models\Address;
use App\Models\Category;
use App\Models\Product;
use App\Models\Store;
use App\Models\StoreProduct;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'Platform Admin',
            'email' => 'admin@hyperlocal.test',
            'phone' => '9876500001',
            'role' => 'admin',
            'password' => Hash::make('Admin@1234'),
        ]);

        $owner1 = User::create([
            'name' => 'Ramesh Sharma (Store Owner)',
            'email' => 'owner1@hyperlocal.test',
            'phone' => '9876500002',
            'role' => 'store_owner',
            'password' => Hash::make('Owner@1234'),
        ]);

        $customer = User::create([
            'name' => 'Aarav Verma',
            'email' => 'customer@hyperlocal.test',
            'phone' => '9876500003',
            'role' => 'customer',
            'password' => Hash::make('Customer@1234'),
        ]);

        Address::create([
            'user_id' => $customer->id,
            'label' => 'Home (MI Road)',
            'street' => '42 Panch Batti, MI Road',
            'city' => 'Jaipur',
            'pincode' => '302001',
            'latitude' => 26.9124,
            'longitude' => 75.7873,
            'is_default' => true,
        ]);

        $groceries = Category::create(['name' => 'Groceries & Staples', 'slug' => 'groceries-staples', 'description' => 'Rice, flour, pulses, and cooking oils']);
        $dairy = Category::create(['name' => 'Dairy & Bakery', 'slug' => 'dairy-bakery', 'description' => 'Milk, paneer, bread, and butter']);
        $produce = Category::create(['name' => 'Fresh Produce', 'slug' => 'fresh-produce', 'description' => 'Daily fruits and vegetables']);
        $household = Category::create(['name' => 'Household Care', 'slug' => 'household-care', 'description' => 'Detergents and daily essentials']);

        $products = [
            Product::create(['category_id' => $groceries->id, 'name' => 'Basmati Rice Premium', 'slug' => 'basmati-rice', 'unit' => '5 kg', 'price' => 420, 'description' => 'Aged long-grain basmati rice']),
            Product::create(['category_id' => $groceries->id, 'name' => 'Whole Wheat Chakki Atta', 'slug' => 'wheat-atta', 'unit' => '5 kg', 'price' => 245, 'description' => 'Stone-ground whole wheat flour']),
            Product::create(['category_id' => $dairy->id, 'name' => 'Fresh Toned Milk', 'slug' => 'toned-milk', 'unit' => '1 L', 'price' => 56, 'description' => 'Pasteurized daily milk pouch']),
            Product::create(['category_id' => $dairy->id, 'name' => 'Multigrain Sandwich Bread', 'slug' => 'multigrain-bread', 'unit' => '400 g', 'price' => 48, 'description' => 'Freshly baked soft loaf']),
            Product::create(['category_id' => $produce->id, 'name' => 'Farm Fresh Tomatoes', 'slug' => 'fresh-tomatoes', 'unit' => '1 kg', 'price' => 38, 'description' => 'Locally sourced ripe tomatoes']),
            Product::create(['category_id' => $household->id, 'name' => 'Liquid Dishwash Gel', 'slug' => 'dishwash-gel', 'unit' => '750 ml', 'price' => 155, 'description' => 'Lemon-scented concentrated gel']),
        ];

        $store1 = Store::create(['owner_id' => $owner1->id, 'name' => 'FreshMart Local (C-Scheme)', 'phone' => '9829011101', 'address' => '14 Ahinsa Circle, C-Scheme', 'city' => 'Jaipur', 'pincode' => '302001', 'latitude' => 26.9089, 'longitude' => 75.8005, 'is_open' => true]);
        $store2 = Store::create(['owner_id' => $owner1->id, 'name' => 'GreenBasket Express (Vaishali)', 'phone' => '9829011102', 'address' => '88 Amrapali Marg, Vaishali Nagar', 'city' => 'Jaipur', 'pincode' => '302019', 'latitude' => 26.9116, 'longitude' => 75.7445, 'is_open' => true]);
        $store3 = Store::create(['owner_id' => $admin->id, 'name' => 'Highway Mega Mart (Outskirts)', 'phone' => '9829011103', 'address' => 'Sitapura Industrial Area', 'city' => 'Jaipur', 'pincode' => '302022', 'latitude' => 26.7830, 'longitude' => 75.8470, 'is_open' => true]);

        foreach ($products as $idx => $p) {
            StoreProduct::create(['store_id' => $store1->id, 'product_id' => $p->id, 'stock' => $idx === 5 ? 3 : 25, 'low_stock_threshold' => 5]);
            StoreProduct::create(['store_id' => $store2->id, 'product_id' => $p->id, 'stock' => 20, 'low_stock_threshold' => 5]);
            StoreProduct::create(['store_id' => $store3->id, 'product_id' => $p->id, 'stock' => 40, 'low_stock_threshold' => 5]);
        }
    }
}
