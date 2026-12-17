# MarketDesk - E-commerce Management System

A learning project built from scratch using Laravel 12 REST API, MariaDB, React/Vite, Axios, React Router, Bootstrap, Context API and Redux Toolkit.

## Local setup (Windows / WAMP)

Requirements: PHP 8.2+, Composer, MariaDB, Node.js compatible with the installed Vite version, npm, Git.

1. Start WAMP and create a MariaDB database named `ecommerce_management_system`.
2. In `backend`: run `composer install`, copy `.env.example` to `.env`, set DB_CONNECTION=mysql and your MariaDB host, port, database, username and password.
3. Run `php artisan key:generate`, `php artisan migrate --seed`, `php artisan storage:link`.
4. Start the API: `php artisan serve --host=127.0.0.1 --port=8000`.
5. In `frontend`: run `npm ci`, then `npm run dev -- --host 127.0.0.1 --port 5173 --strictPort`.
6. Open http://127.0.0.1:5173.

The API's default base URL is http://127.0.0.1:8000/api. To override it, create frontend/.env.local with VITE_API_URL.

## API

All five resources provide GET list/show, POST create, PATCH/PUT update and DELETE. Lists are paginated; use ?page=1&per_page=10. JSON validation errors return 422; missing records return 404; related records protected by foreign keys return 409.

| Resource | Endpoint |
|---|---|
| Customers | /api/users |
| Categories | /api/categories |
| Products | /api/products |
| Orders | /api/orders |
| Order items | /api/order-items |
| Dashboard | GET /api/dashboard |

Images use multipart FormData, the public storage disk and a 2 MB JPEG/PNG/WebP limit. Send POST with _method=PATCH to replace an image. Omitting an image keeps the existing file.

Order item prices are snapshots of product prices by default and can be supplied explicitly. Totals are calculated dynamically. Revenue sums paid and shipped orders, excluding pending and cancelled orders. Cart amounts use JOD and are persisted in localStorage.

## Verification

- Backend: `php artisan test` (SQLite in-memory; enable pdo_sqlite).
- Frontend: `node --test tests/cart.test.js`, `npm run lint`, `npm run build`.

## Scope

This is a local educational management API, not a production commerce service. Authentication/authorization, payment handling, stock and checkout are intentionally out of scope; do not expose it publicly. Delete dependencies before deleting protected product/category/customer records. The cart is client-side only.
