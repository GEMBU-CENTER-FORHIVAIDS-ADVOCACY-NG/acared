# AcaRed

A multi-team hospital/clinic management system built with Laravel, Inertia, and React. It covers the full patient journey — reception and registration, consultations, admissions and ward rounds, nursing care, pharmacy, laboratories, billing — plus inventory and procurement, finance, reporting, and a mobile-ready JSON API.

Everything is scoped to a **team** (a facility/workspace): web URLs live under `/{current_team}/…`, and models such as patients, inventories, price lists, and purchase orders are automatically filtered to the current team.

## Features

| Area | Highlights |
|---|---|
| **Reception & patients** | Patient registration (with optional opening billing lines), appointments with scheduling/transfer/cancellation |
| **Consultations** | Consultation lifecycle and clinical records (complaints, examinations, diagnoses, treatments, billing lines) |
| **Admissions & wards** | Ward management, admission lifecycle, consultant and nursing ward rounds with billing |
| **Nursing** | Admissions, vitals, clinical records, ANC (antenatal) history |
| **Pharmacy** | Drug inventory and forms, prescriptions with dispense and refund flows |
| **Laboratories** | Lab intake/requests, results, lab inventory and test catalog |
| **Finance** | Billings and payments, patient wallet history, coupons |
| **Inventory & procurement** | Stock taking (export/import/print), vendors, purchase orders (create → approve → post to inventory), markups, price lists, products/categories |
| **Reports** | Sales, stock, clinical, finance, laboratory tests, payment-method summaries, activity logs; Excel exports via Maatwebsite |
| **Admin** | Teams with members and invitations, roles & permissions (Spatie), user management, profile/security settings, 2FA and passkeys (Fortify) |
| **Messaging** | Built-in chat (Chatify) with real-time updates over Laravel Reverb/WebSockets |
| **API v1** | Sanctum token-authenticated, team-scoped JSON API for mobile clients — patients, appointments, consultations, nursing, admissions/wards, laboratories, prescriptions, billings, teams, categories, users |

## Tech stack

**Backend**

- PHP ^8.4 (developed on PHP 8.5) · Laravel 13 · Inertia Laravel v3
- Laravel Fortify (auth, 2FA, passkeys) · Laravel Sanctum (API tokens) · Laravel Reverb (WebSockets)
- Spatie Permission (roles/permissions) · Spatie Activitylog
- Maatwebsite Excel · Munafio Chatify · Petebishwhip Laradocs (serves the API docs) · Laravel Wayfinder (typed route helpers for the frontend)

**Frontend**

- React 19 · Inertia React v3 · TypeScript · Vite 8 (via Vite+) · Tailwind CSS v4
- Radix UI components in the shadcn/ui “new-york” style (`resources/js/components/ui`) · Lucide icons · FullCalendar · Sonner toasts

**Data & runtime**

- Database: SQLite by default (see `.env.example`); MySQL/PostgreSQL supported via `DB_CONNECTION`
- Session, cache, and queue default to the database; switching to Redis is just env configuration

## Requirements

- PHP ^8.4 with the usual Laravel extensions (`mbstring`, `openssl`, `pdo_*`, `tokenizer`, `xml`, `ctype`, `json`, `bcmath`)
- Composer 2
- Node.js (developed with Node 26; any current LTS that satisfies Vite 8 works)
- npm (the frontend is built with Vite+/`vp` through the npm scripts)

## Quick start

```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
touch database/database.sqlite   # only if keeping the default SQLite connection
php artisan migrate --seed
npm run build
```

Then either run everything together:

```bash
composer run dev   # app server + Vite dev server + queue worker + log viewer
```

…or serve the app and the frontend separately:

```bash
php artisan serve
npm run dev
```

After seeding you can sign in with the test user created by `DatabaseSeeder`:

- **Email:** `test@example.com`
- **Password:** `password`

(The seeder also creates the default roles/permissions and a personal team for this user. The other classes in `database/seeders/` are one-off data/backfill seeders — run them individually when needed, e.g. `php artisan db:seed --class=RoleSeeder`.)

### Environment notes

Key variables in `.env` (see `.env.example` for the full list):

| Variable | Purpose |
|---|---|
| `APP_URL` | Public URL of the app |
| `DB_CONNECTION`, `DB_*` | Database connection (defaults to SQLite) |
| `SESSION_DRIVER`, `CACHE_STORE`, `QUEUE_CONNECTION` | Default to `database` |
| `BROADCAST_CONNECTION=reverb`, `REVERB_APP_ID/KEY/SECRET`, `REVERB_PORT` | Real-time broadcasting for chat/notifications; run `php artisan reverb:start` |
| `PUSHER_*`, `VITE_REVERB_*` | Mirrors of the Reverb values used by Chatify/Echo on the frontend |
| `MAIL_*` | Mail transport (defaults to `log`) |

If you switch to MySQL/PostgreSQL, set `DB_CONNECTION` (and `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`) before migrating.

## Available scripts

**Composer**

| Command | Description |
|---|---|
| `composer run dev` | Start the app server, Vite, queue worker, and log viewer together |
| `composer test` | Pint check + PHPStan + full Pest suite |
| `composer run lint` / `lint:check` | Format PHP code with Pint / check formatting only |
| `composer run types:check` | Static analysis with PHPStan (Larastan) |
| `composer run ci:check` | Frontend check + TypeScript check + tests |

**npm**

| Command | Description |
|---|---|
| `npm run dev` | Vite development server |
| `npm run build` | Production build (also regenerates Wayfinder routes) |
| `npm run build:ssr` | Production build including SSR bundle |
| `npm run check` / `check:fix` | Format/lint frontend code with Vite+ (`vp check`) |
| `npm run types:check` | TypeScript type checking (`tsc --noEmit`) |

If a page fails with *“Unable to locate file in Vite manifest”* after adding routes/pages, run `npm run build` (or start `npm run dev`).

## Testing

Tests use Pest and run against an in-memory test database:

```bash
php artisan test                                   # full suite
php artisan test tests/Feature/PurchaseOrderTest.php
php artisan test --filter=testName                 # single test
```

## API documentation

The v1 API is documented in [`docs/api-v1.md`](docs/api-v1.md) (with an OpenAPI spec at [`docs/openapi-v1.json`](docs/openapi-v1.json)).

- Base path: `/api/v1`
- Auth: `POST /api/v1/auth/login` returns a Sanctum token; send it as `Authorization: Bearer <token>` on all other endpoints
- Team-scoped endpoints also require the `X-Team-Slug` or `X-Team-ID` header

## Project structure

```
app/
  Http/Controllers/   Web, Api\V1, Pharmacy, and other controllers
  Models/             Eloquent models (team-scoped via global scopes)
  Service/            Domain services (dashboard metrics, coupons, scheduling, …)
config/               Framework and package configuration
database/
  factories/          Model factories used by seeders and tests
  migrations/         Database schema
  seeders/            Default seeders + one-off data seeders
docs/                 API v1 documentation and OpenAPI spec
resources/js/
  pages/              Inertia React pages, grouped by module
  components/ui/      shadcn/ui primitives (Radix + Tailwind)
  routes/, actions/   Wayfinder-generated typed route/action helpers
routes/
  web.php             Team-scoped web routes (/{current_team}/…)
  api.php             Legacy API + Sanctum-protected /api/v1 routes
tests/                Pest feature/unit tests
```

### How it fits together

- **Team scoping** — Web routes are prefixed with `{current_team}`; `EnsureTeamMembership` and `EnsurePermission` middleware guard them, and Eloquent global scopes limit models to the current team.
- **Frontend routing** — Laravel Wayfinder generates TypeScript helpers from named routes (`@/routes/…`) and controller actions (`@/actions/…`). After adding/changing routes, regenerate with `php artisan wayfinder:generate --with-form` (the Vite plugin also regenerates during dev/build).
- **Inertia pages** — React pages live in `resources/js/pages/<module>/…` and are rendered from controllers with `Inertia::render(...)`; page layout/breadcrumb props can be set per page via a `.layout` export.
