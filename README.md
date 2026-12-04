# Success Laundry Services

A standalone full stack laundry website built with Next.js, TypeScript, Tailwind CSS, Auth.js, Prisma and PostgreSQL. The frontend and backend live in this one project folder.

## Project structure

```text
src/
  app/                 Pages, layouts, metadata and API routes
    api/               Authentication, booking, tracking, reviews and admin APIs
  components/          Shared navigation, cards, forms and dashboard controls
  generated/prisma/    Generated Prisma client (created during setup)
  lib/                 Database access, validation, roles, order rules and catalog
  types/               Auth.js session and role types
prisma/
  schema.prisma        PostgreSQL tables and relationships
  migrations/          Database change history
  seed.ts              Starter services and optional first administrator
```

## Set up locally

You need Node.js 22 or newer and a PostgreSQL database. The website can load without the database, but account creation, bookings, tracking, and contact messages cannot save until you connect it and apply the migration.

Create an empty PostgreSQL database named `success_laundry`. In PowerShell, from this project folder, copy `.env.example` to `.env`:

PowerShell example:

```powershell
Copy-Item .env.example .env
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

Set `DATABASE_URL` in `.env` to your PostgreSQL username, password, and database. For the local default, the format is `postgresql://postgres:YOUR_PASSWORD@127.0.0.1:5432/success_laundry?schema=public`. Replace `YOUR_PASSWORD` with your local PostgreSQL password. Keep `.env` on your computer and do not send the password in chat.

Put the generated value in `AUTH_SECRET`. Set `ADMIN_EMAIL`, `ADMIN_PASSWORD` (at least 12 characters), and `ADMIN_NAME` to configure the first administrator. Set `NEXT_PUBLIC_BUSINESS_PHONE`, `NEXT_PUBLIC_WHATSAPP_NUMBER` (country code and digits, without `+`), `NEXT_PUBLIC_BUSINESS_EMAIL`, and `NEXT_PUBLIC_BUSINESS_ADDRESS` to configure the public contact section and map directions link.

Then run:

```powershell
npm install
npx prisma migrate dev --name initial
npm run db:seed
npm run dev
```

Restart the dev server after changing `.env`, then open `http://localhost:3000`. Customer accounts can be created from the sign in page. The first administrator account is created only when you set its credentials before seeding. Starter service prices are intentionally blank so the administrator can enter the business's actual prices.

## Main journeys

Customers can create an account, book several services for a pickup date and time, review their order history, track status using an order ID, and submit a review after delivery. Administrators can review requests, move orders through allowed stages, assign staff, manage services and prices, manage customer and staff access, and approve reviews. Staff see only orders assigned to them and can update their progress within the allowed status flow.

Order tracking shows recorded order status only. It does not claim a live courier location or estimated arrival time. Sample testimonials and business contact information are not invented. Set the `NEXT_PUBLIC_BUSINESS_*` values in `.env` to display the business's own contact details and WhatsApp link.

## Paystack checkout setup

Customers submit their booking first. An administrator or the assigned staff member enters the measured weight or item count from the admin or staff dashboard. The app multiplies each booking's saved service price by its measured quantity and stores the NGN total. The customer then pays that amount from the account page through Paystack hosted checkout. The order cannot move into washing until Paystack confirms payment.

For local testing, get your Paystack test keys from **Dashboard → Settings → API Keys & Webhooks → Test Mode**. Put the test secret key in `PAYSTACK_SECRET_KEY` in `.env`. Set `APP_URL` to your current public app URL, or keep `http://localhost:3000` for local use. Never use a `NEXT_PUBLIC_` prefix for the secret key, and never commit or share `.env`.

For deployed webhook confirmation, register `https://YOUR_DOMAIN/api/payments/paystack/webhook` in Paystack's Developers webhook settings. Set `PAYSTACK_WEBHOOK_SECRET` to the webhook signing secret for the same Paystack mode. The handler verifies the signature and then verifies the transaction with Paystack before marking an order paid. The return callback also verifies the transaction, so local checkout testing does not depend on a public webhook. Test and live mode require separate API and webhook keys.

The database migration `20261203120000_measured_payments` must be applied before these routes can be used. Run `npm run db:deploy` after updating `DATABASE_URL` and `DIRECT_URL` with the current Neon credentials. Keep the live Paystack keys out of local and preview environments.

## Configuration notes

The Auth.js Credentials provider uses bcrypt hashed passwords and an eight hour JWT session. Password reset and email notifications need an email delivery provider and are not enabled until the business configures one. Paystack payment behavior is recorded in `docs/specs/0001-paystack-measured-checkout.md` as an assumed decision, including the outstanding policy for price changes after payment.

The simple rate limits for public forms are kept in process memory. A multi instance production deployment should replace them with a shared rate limit store. Before deployment, set a strong `AUTH_SECRET`, production `AUTH_URL`, and production PostgreSQL credentials in the host's secret settings.

## Local database on this computer

This computer has a dedicated UTF-8 PostgreSQL database for this project on `127.0.0.1:5433`. Its data is stored outside the website folder at `C:\Users\adams\Documents\Codex\success-laundry-postgres`. The connection and Auth.js secrets are in the ignored `.env` file. Do not share or commit that file.

After Windows restarts, start the database before opening the site:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\start-local-postgres.ps1
npm run dev
```

To stop the local database when you are finished:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\stop-local-postgres.ps1
```

The starter services have already been added. Set your public business contact details in `.env` and restart the development server to show them on the contact page.
