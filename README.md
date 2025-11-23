# Testfield Crowdtesting Platform

A full-stack crowdtesting solution inspired by Teslio and uTest. The stack pairs a Laravel 10 API (Passport-secured OAuth, role-aware policies, encrypted payments) with a modern Next.js 16 front end designed for Vercel.

## ✨ Highlights

- **Three personas**: admin, client, and tester dashboards with tailored analytics.
- **Project operations**: filterable/sortable project portfolio, detailed project insight page, scripted test cases, tester assignments, and real-time submission feeds.
- **Bug triage**: severity/status visualisations, notification stream, inline status management hooks.
- **Payments HQ**: escrow visibility, payout status updates, encrypted metadata storage.
- **Accessibility-first UI**: WCAG 2.1 compliant semantics, keyboard focus states, responsive 8pt grid, Open Sans typography.
- **Security**: Laravel Passport OAuth tokens, Spatie roles/permissions, encrypted payment metadata, notification queue scaffolding.

## 🗂 Structure

```
backend/   # Laravel 10 API + Passport + Spatie permissions
frontend/  # Next.js 16 App Router client ready for Vercel
```

## 🚀 Getting Started

### Backend (Laravel)

```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan migrate --seed
php artisan passport:install
php artisan serve
```

The API will be available at `http://localhost:8000`. Update `.env` with your database credentials, mail driver, and queue connection. Broadcasting is pre-configured for Laravel Echo/SSE channels.

### Frontend (Next.js)

```bash
cd frontend
npm install
cp .env.example .env.local  # create and point NEXT_PUBLIC_API_BASE_URL to the Laravel API
npm run dev
```

Visit `http://localhost:3000`. The login page supports both sign-in and registration flows (tester/client/admin).

## 🔐 Default Seeded Accounts

After seeding (`php artisan migrate --seed`):

| Role  | Email                      | Password |
|-------|----------------------------|----------|
| Admin | `admin@crowdtest.dev`      | `password` |
| Client| `client@crowdtest.dev`     | `password` |
| Tester| `tester1@crowdtest.dev`    | `password` |

Feel free to generate Passport personal access clients for local experimentation.

## 🧰 Key Laravel Components

- `App\Models\Project`, `TestCase`, `TestCaseSubmission`, `Payment`: rich domain models with casts and relationships.
- `Database\Seeders\DatabaseSeeder`: provisions roles, permissions, sample users, projects, cases, submissions, payments.
- `App\Http\Controllers\API\*`: RESTful endpoints for auth, dashboard metrics, projects, submissions, payments, notifications.
- `App\Events\TestCaseSubmissionCreated` + `App\Notifications\NewTestCaseSubmission`: groundwork for real-time updates.
- `routes/api.php`: Passport-protected routes with role middleware.

## 🎨 Next.js Frontend Overview

- `src/app/(dashboard)`: Role-specific dashboard, projects (list + detail), submissions, payments, profile.
- `src/stores/auth-context.tsx`: manages OAuth token, user session, authorised fetcher.
- `src/stores/notification-context.tsx`: polling + SSE support for live notifications.
- `src/components/ui/*`: reusable button, card, table, badge, avatar, status indicator.
- `src/components/layout/*`: sidebar, topbar, shell with responsive layout and notification center.
- Charts powered by `react-chartjs-2`, tables by TanStack React Table.

Configure `NEXT_PUBLIC_API_BASE_URL` (and optionally `NEXT_PUBLIC_NOTIFICATION_URL`) to point to your API.

## ✅ Testing & Quality

- **Laravel**: run `php artisan test`.
- **Next.js**: run `npm run lint` and `npm run build`.
- Tailwind utilities (v4 pipeline) keep the design system cohesive; focus states and aria roles baked in.

## 📦 Deployment

- Frontend is Vercel-ready (`npm run build`), uses environment variables for API endpoints.
- Backend can be deployed to any PHP/Laravel-friendly host. Remember to configure Passport keys, queues, broadcasting, and storage symlinks.

## 📄 License

MIT – use, modify, and extend for your own testing communities. Contributions welcome. Let’s build better QA ecosystems together!
