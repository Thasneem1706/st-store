# ST Store

A full-stack e-commerce site for shoes (sneakers, running shoes, loafers and boots) with
prices in AED. Built as a portfolio project to show secure payments, role-based access
and clean, explainable code.

> **Demo store:** payments run in Stripe **test mode**. No real money is taken.

**Live demo:** _add your Vercel URL here_ · **Setup guide:** [SETUP.md](SETUP.md)

## Features

**Customers**
- Home page, category pages, search
- Filters (size, price range) and sorting (newest, price), all kept in the URL so filtered pages can be shared
- Product page with sizes, live stock and sold-out sizes
- Cart that is kept across refreshes (localStorage)
- Sign up, log in, log out
- Stripe Checkout, an order confirmation page and order history
- Confirmation email

**Admins** (`/admin`)
- Add, edit, deactivate and reactivate products
- Upload images to Supabase Storage
- Manage stock per size
- View orders and customer details, and change an order's status
- Sales totals (all time, this month, today)

## Tech stack

| Area | Tool |
|---|---|
| Framework | Next.js 16 (App Router, Server Components, Server Actions, Cache Components) |
| Language | TypeScript |
| UI | Tailwind CSS v4, shadcn/ui, lucide-react icons |
| Database, auth, files | Supabase (PostgreSQL, Auth, Storage) with Row Level Security |
| Payments | Stripe Checkout (test mode) and webhooks |
| Email | Resend and React Email |
| Validation | Zod |
| Tests | Vitest (unit) and Playwright (end-to-end) |
| Hosting | Vercel |

## How it works

### Reading and changing data
- **Server Components read data.** Shop data (products, categories, stock) is read with
  `"use cache"` and tagged `catalog`, so pages are fast and mostly prerendered.
- **Server Actions change data** (log in, checkout, admin edits). An admin edit calls
  `updateTag("catalog")`, so customers see the change straight away.
- **All database reads** live in [src/lib/queries/](src/lib/queries/).

### Payment flow: from "Pay" to "email sent"

```
Cart ──"Pay"──► Server Action createCheckoutSession
                 1. check login, validate { productSizeId, quantity }[] with Zod
                 2. load prices + stock FROM THE DATABASE, calculate total
                 3. insert order (status "pending") + order_items (name & price copied)
                 4. create Stripe Checkout Session, redirect to Stripe
Customer pays on Stripe
Stripe ──► POST /api/stripe/webhook
                 5. verify the Stripe signature (reject anything else)
                 6. mark_order_paid(): one DB transaction, pending → paid, reduce stock
                    (a repeated event finds the order already paid and does nothing)
                 7. send confirmation email once (email_sent_at + Resend idempotency key)
Customer ──► /checkout/success (only READS the order)
```

### Security decisions
| Rule | How it's enforced |
|---|---|
| New users are always customers | A database trigger creates the profile. The role is never read from sign-up data. |
| Nobody can change their own role | Column-level grant: users can update only `profiles.full_name`. |
| Admin checks are real, not just hidden buttons | `requireAdmin()` runs in the admin layout, in every admin query and in every admin action, **and** RLS policies use `is_admin()` in the database. |
| Customers see only their own orders | RLS: `user_id = auth.uid()`. Someone else's order id returns a 404. |
| Prices can't be changed in the browser | The browser sends only size ids and quantities. Prices come from the database. |
| Only Stripe can mark an order as paid | A verified webhook calls `mark_order_paid()`, which only the server key may run. A trigger blocks `status = 'paid'` from any logged-in user, admins included. |
| A duplicate webhook doesn't double-count | `mark_order_paid()` only updates a `pending` order, and the email is guarded by `email_sent_at` plus an idempotency key. |
| Secrets stay secret | Secret keys are only read in `server-only` files. `.env*` files are git-ignored, and only `.env.example` (empty) is committed. |

### Database

```
auth.users 1──1 profiles 1──* orders 1──* order_items *──1 product_sizes *──1 products *──1 categories
```

Prices are whole numbers in **fils** (AED 349.00 = `34900`). Each order item copies the
product name, size and price at the time of purchase. See [supabase/schema.sql](supabase/schema.sql).

## Project structure

```
src/
  app/            pages and routes (shop, cart, checkout, account, admin, webhook)
  actions/        Server Actions: auth, checkout, admin products, admin orders
  components/     UI pieces: layout, product, cart, orders, admin, shadcn ui
  emails/         React Email template
  lib/            queries, Supabase clients, auth helpers, cart, checkout, validation
  proxy.ts        refreshes the login session and protects /account and /admin
supabase/         schema.sql and seed.sql
tests/            unit (Vitest) and e2e (Playwright)
public/images/    product photos and CREDITS.md
```

## Scripts

```bash
npm run dev        # start the dev server on http://localhost:3000
npm run build      # production build
npm run lint       # ESLint
npm run typecheck  # TypeScript
npm test           # unit tests (Vitest)
npm run test:e2e   # end-to-end test (Playwright, needs Supabase set up)
```

## Getting started

Follow [SETUP.md](SETUP.md). It lists every step for Supabase, Stripe, Resend and Vercel,
including how to make yourself an admin.

## Credits

Product photos are from Unsplash, under the Unsplash License. See
[public/images/CREDITS.md](public/images/CREDITS.md). Product names are invented.
