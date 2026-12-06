# JasDor SvelteKit implementation notes

SvelteKit is now the active application in `main`. The old React/Vite prototype files are retained temporarily for reference and are not the active entry point.

## Run locally
```bash
npm install
npm run dev
```

## Supabase setup
Copy `.env.example` to `.env` and set:
- `PUBLIC_SUPABASE_URL`
- `PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only)
- `PUBLIC_DEFAULT_WHATSAPP_NUMBER` (optional fallback)

Apply migrations in order:
1. `supabase/migrations/0001_initial_schema.sql`
2. `supabase/migrations/0002_atomic_order_checkout.sql`

The checkout action uses the service role only on the server to call a restricted database function. The database function validates outlet, product availability, brand ownership, and authoritative prices before atomically creating the order and order items. It returns the outlet WhatsApp number for manual confirmation.

Demo records and external sample images are not official, guaranteed, or live data. Add and verify real business data yourself before production.

## Current limits
- Admin login and create forms for outlets/products exist.
- Admin edit/delete, Storage upload, order management, and order status workflow remain future work.
- No official supplier API, nationwide live outlet directory, inventory sync, or payment gateway is included.
