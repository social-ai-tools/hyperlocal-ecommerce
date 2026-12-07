# Backend Setup (`backend/`)

Place the contents of `hyperlocal-backend-laravel.zip` inside this directory:

1. `composer create-project laravel/laravel .`
2. `composer require laravel/sanctum && php artisan install:api`
3. Copy `app/`, `database/`, and `routes/api.php` from the backend archive.
4. Configure `.env` with `DB_DATABASE=hyperlocal` (do **not** commit `.env`).
5. Register `SecurityHeaders` middleware in `bootstrap/app.php`.
6. Run `php artisan migrate --seed` and `php artisan serve`.

## Included Controllers & Helpers
- **Controllers:** `AuthController`, `CatalogController`, `CartController`, `OrderController`, `ManageController`
- **Middleware & Helpers:** `RoleMiddleware`, `SecurityHeaders`, `Geo` (Haversine 15 km), `Audit`
- **12 Tables:** `users`, `categories`, `products`, `stores`, `store_products`, `addresses`, `cart_items`, `orders`, `order_items`, `payments`, `deliveries`, `audit_logs`
