# SETUP.md: everything you need to do yourself

Follow the steps in order. Each one says where to click and what to copy.
It takes about 45 minutes the first time.

You will collect these values. Keep them somewhere safe and **never commit them**:

| Value | From | Looks like |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase | `https://abcd1234.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase | `sb_publishable_...` |
| `SUPABASE_SECRET_KEY` | Supabase | `sb_secret_...` |
| `STRIPE_SECRET_KEY` | Stripe (test mode) | `sk_test_...` |
| `STRIPE_WEBHOOK_SECRET` | Stripe CLI (local) / Stripe Dashboard (live) | `whsec_...` |
| `RESEND_API_KEY` | Resend | `re_...` |
| `EMAIL_FROM` | You type it | `ST Store <onboarding@resend.dev>` |
| `NEXT_PUBLIC_SITE_URL` | You type it | `http://localhost:3000` |

---

## 1. Your computer

1. Install **Node.js 22 or newer** (LTS) from https://nodejs.org.
2. **Recommended:** move the project out of OneDrive (for example to `C:\dev\st-store`).
   OneDrive sync can lock files during `npm install` and builds.
3. In the project folder, install the packages:
   ```bash
   npm install
   ```
4. Copy the example env file:
   ```bash
   cp .env.example .env.local
   ```
   (On Windows PowerShell: `Copy-Item .env.example .env.local`.)
   Then set `NEXT_PUBLIC_SITE_URL=http://localhost:3000`.

`.env.local` is ignored by Git, so your keys never reach GitHub.

---

## 2. Supabase (database, login, image storage)

### 2.1 Create the project
1. Sign up at https://supabase.com and click **New project**.
2. Pick a name (e.g. `st-store`), set a strong database password (save it), choose the
   region closest to the UAE, then click **Create**. Wait for it to finish.

### 2.2 Copy the keys
1. Click **Connect** at the top of the project dashboard. Copy the **project URL** into
   `NEXT_PUBLIC_SUPABASE_URL`.
2. Go to **Project Settings → API Keys**.
   - Copy the **publishable key** (`sb_publishable_...`) into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
   - Create or reveal a **secret key** (`sb_secret_...`) and copy it into `SUPABASE_SECRET_KEY`.
     Treat it like a password: it bypasses all security rules.

### 2.3 Create the tables and demo data
1. Open **SQL Editor → New query**.
2. Paste the whole of [`supabase/schema.sql`](supabase/schema.sql) and click **Run**. You
   should see "Success". This creates the tables, the security rules, the
   `product-images` storage bucket and the functions.
3. Open a new query, paste [`supabase/seed.sql`](supabase/seed.sql) and click **Run**.
4. Check in **Table Editor**: `categories` has 4 rows, `products` 12 and `product_sizes` 84.
5. Open a new query, paste
   [`supabase/migrations/002_shah_redesign.sql`](supabase/migrations/002_shah_redesign.sql)
   and click **Run**. This adds what the Shah Footwear redesign needs:
   - product colour, "featured" flag and fit notes
   - order numbers (SHF-10001…), delivery address and delivery fee on orders
   - new tables: `favourites`, `addresses`, `site_content` (the big site photos the
     admin can change) and `newsletter_subscribers`

   It is safe to run more than once. Check that `site_content` has 3 rows.

> Only run `schema.sql` once. Running it again fails with "already exists".
> To start over, delete and recreate the project, or drop the tables first.

### 2.4 Login settings
1. Go to **Authentication → Sign In / Providers → Email**. Turn **off** "Confirm email"
   and save. Supabase's built-in email sender only delivers to your own team's
   addresses, so with confirmation on, other people couldn't finish signing up.
2. Go to **Authentication → URL Configuration**:
   - **Site URL:** `http://localhost:3000` (change it to your Vercel URL in step 6).
   - **Redirect URLs:** add `http://localhost:3000/**`.

### 2.5 Make yourself an admin
1. Start the app (`npm run dev`), open http://localhost:3000/signup and create your account.
2. In Supabase, open **SQL Editor** and run (with your own email):
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (select id from auth.users where email = 'you@example.com');
   ```
3. Reload the site. Your account page (person icon) now shows an **Admin area** button,
   and http://localhost:3000/admin opens.

Only the SQL Editor can do this. The website itself can never change a role.

---

## 3. Stripe (payments, test mode)

### 3.1 Account and key
1. Sign up at https://stripe.com. You don't need to activate payments: stay in
   **Test mode** (the toggle at the top of the Dashboard).
2. Go to **Developers → API keys** and copy the **Secret key** (`sk_test_...`) into
   `STRIPE_SECRET_KEY`.

### 3.2 Webhooks on your computer (Stripe CLI)
Stripe can't reach `localhost` directly, so the Stripe CLI forwards events to it.

1. Install the Stripe CLI: https://docs.stripe.com/stripe-cli/install
   (Windows options, e.g. Scoop or a zip download: https://github.com/stripe/stripe-cli#installation).
2. Log in:
   ```bash
   stripe login
   ```
3. In a **second terminal**, while `npm run dev` is running:
   ```bash
   npm run stripe:listen
   ```
   This runs `stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.expired --forward-to localhost:3000/api/stripe/webhook`.
   The `--forward-to` part matters: plain `stripe listen` only prints events in its own
   terminal and never sends them to the app, so paid orders stay "pending".
4. It prints `Your webhook signing secret is whsec_...`. Copy that into
   `STRIPE_WEBHOOK_SECRET` in `.env.local`, then restart `npm run dev`. If the secret it
   prints ever changes (for example after another `stripe login`), update `.env.local` again.

Keep `npm run stripe:listen` running whenever you test payments locally. Each payment
appears there as `--> checkout.session.completed`, then `<-- [200] POST ...` once the app
has handled it.

**Paid while the listener was off?** Start `npm run stripe:listen`, find the payment's
event id and send it again. Processing an event twice is safe: stock and email only
happen once.
```bash
stripe events list --type checkout.session.completed --limit 5
stripe events resend evt_...
```

### 3.3 Test a payment
- Card `4242 4242 4242 4242`, any future date, any CVC, any UAE address.
- AED has a minimum charge of AED 2.00. Every product costs more than that.

---

## 4. Resend (confirmation emails)

1. Sign up at https://resend.com **with the email address you want to receive test emails at**.
2. Go to **API Keys → Create API Key** (sending access is enough) and copy it into
   `RESEND_API_KEY`.
3. Set `EMAIL_FROM=ST Store <onboarding@resend.dev>`.

**Demo mode:** without your own verified domain, Resend only delivers emails sent from
`onboarding@resend.dev` to **your own Resend account email**. So:
- place test orders with an account that uses that same email, and
- if an email doesn't arrive, open **Emails** in the Resend dashboard to see the reason.

To email real customers later, buy a domain, add it under **Domains**, add the DNS records
Resend shows you, and change `EMAIL_FROM` to an address on that domain.

If `RESEND_API_KEY` is empty, orders still work and the email is simply skipped (a
warning appears in the terminal).

---

## 5. Run and test everything locally

Your `.env.local` should now have every value filled in. Then:

```bash
npm run dev            # terminal 1
npm run stripe:listen  # terminal 2 (forwards Stripe events to the app, see 3.2)
```

Checklist:
1. **Shop:** the home page shows 4 categories and 8 new arrivals, and the yellow footer
   says "Demo store: payments are in test mode".
2. **Filters:** open Sneakers, filter by size 42 and max price 400, sort by price, and
   search for "boot".
3. **Cart:** add a pair, refresh the page, and the cart keeps it.
4. **Login:** sign up, log out and log in again. Logged out, `/account/orders` sends
   you to the login page.
5. **Payment:** in the cart, press **Pay with Stripe** and pay with `4242...`. Then check:
   - the confirmation page shows **"Thank you! Your order is confirmed."** (refresh if it
     says "Confirming…");
   - in Supabase, the order is `paid` and the stock for that size went down by 1;
   - the email arrives.
6. **Duplicate webhook:** in the terminal, run `stripe events resend <evt_id>` (the id is
   shown in the `npm run stripe:listen` output). Stock does **not** go down again, and no second
   email arrives.
7. **Price tampering:** change a price in the cart in DevTools (localStorage `st-cart`) and
   pay. Stripe still shows the real database price.
8. **Privacy:** log in as a second user and open the first user's order URL. You get a 404.
9. **Admin:**
   - as a customer, `/admin` shows a 404;
   - as an admin, add a product with an image, edit stock, deactivate a product (it
     disappears from the shop, and its URL shows a 404), and mark a paid order as Shipped.
10. **Automated tests:**
    ```bash
    npm test             # unit tests
    npx playwright install chromium   # first time only
    npm run test:e2e     # browser test (needs Supabase set up)
    ```

---

## 6. GitHub and Vercel (going live)

### 6.1 GitHub
1. Create an **empty** repository on GitHub (no README or .gitignore).
2. Give Claude the repo link. Claude commits and pushes once you confirm everything
   works. Check that `.env.local` is **not** in the repository; only `.env.example` should be.

### 6.2 Vercel
1. Sign up at https://vercel.com with GitHub, click **Add New → Project** and import the repo.
   Vercel detects Next.js automatically.
2. Before deploying, open **Environment Variables** and add every variable from your
   `.env.local`, except:
   - `NEXT_PUBLIC_SITE_URL`: set it to your Vercel address, e.g. `https://st-store.vercel.app`
     (if you don't know it yet, deploy once, copy the URL, set it, then redeploy);
   - `STRIPE_WEBHOOK_SECRET`: add it after step 6.3.
3. Click **Deploy**.

### 6.3 Stripe webhook for the live site
1. In Stripe (still test mode), open **Workbench → Webhooks → Create an event destination**.
2. Choose **Your account** and the **Snapshot** payload format.
3. Select these events:
   - `checkout.session.completed`
   - `checkout.session.async_payment_succeeded`
   - `checkout.session.expired`
4. Choose **Webhook endpoint** and enter `https://YOUR-SITE.vercel.app/api/stripe/webhook`.
5. Open the new endpoint, click **Reveal secret** and copy the `whsec_...` value.
6. In Vercel, add it as `STRIPE_WEBHOOK_SECRET`, then **Deployments → ⋯ → Redeploy**.
   Environment variable changes only apply after a redeploy.

### 6.4 Point Supabase at the live site
In Supabase, go to **Authentication → URL Configuration**:
- **Site URL:** `https://YOUR-SITE.vercel.app`
- **Redirect URLs:** add `https://YOUR-SITE.vercel.app/**` (keep the localhost one for development).

### 6.5 Final check
Repeat checks 1, 5 and 9 from step 5 on the live URL, then put the URL at the top of `README.md`.

---

## 7. Good to know

- **Supabase pauses free projects** after about a week without activity. Before a demo or
  interview, open the Supabase dashboard and click **Restore** if it's paused. It takes a
  few minutes.
- **Free plan limits:**
  - Supabase: 500 MB database, 1 GB storage.
  - Resend: 3,000 emails a month, 100 a day.
  - Vercel Hobby: personal, non-commercial projects only, which fits a portfolio.
- **One placeholder photo:** `public/images/running-shoes/running-shoes-3.svg` ("Aero
  Trail"). You can replace it in the admin area (upload a new image and remove the old
  one). See [public/images/CREDITS.md](public/images/CREDITS.md) for what to search for,
  and add the photo's credit there.
- **Refunds:** if an order shows **Needs review** (two people bought the last pair at the
  same moment), refund it in the Stripe Dashboard, then set it to Cancelled in `/admin`.
- **Regenerating database types** (optional, after changing the schema):
  ```bash
  npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/types/database.ts
  ```

## Troubleshooting

| Problem | Fix |
|---|---|
| Home page says "Connect Supabase to see products" | `.env.local` is missing the Supabase values. Add them and restart `npm run dev`. |
| Products don't appear after running seed.sql | Restart `npm run dev`. Shop data is cached. |
| Checkout says "We couldn't create your order" | The `npm run dev` terminal shows the reason. "Invalid API key" means `SUPABASE_SECRET_KEY` is wrong: it must be the secret key starting with `sb_secret_`, not the project ID or the publishable key. |
| Paying works but the order stays "Confirming…" / "pending", isn't in My orders and no email arrives | The webhook never reached the app. Run `npm run stripe:listen` (plain `stripe listen` without `--forward-to` sends nothing to the app) and check `STRIPE_WEBHOOK_SECRET` matches the secret it prints. Then resend the missed payment (end of step 3.2). |
| Webhook returns 400 on Vercel | The `STRIPE_WEBHOOK_SECRET` in Vercel must be the endpoint's own secret (not the CLI one). Redeploy after changing it. |
| Sign-up says "Check your email" | "Confirm email" is still on (step 2.4). |
| `/admin` shows 404 | Your profile isn't admin yet (step 2.5), or you're logged in as another user. |
| Admin image upload fails | Run the whole `schema.sql` (it creates the bucket and its rules), and keep uploads under 4 MB in total. |
| No email arrives | Check the Resend **Emails** page. In demo mode emails only go to your own Resend account address. |
