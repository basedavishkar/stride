---
description: Deployment Preparation Checklist
---

# Deployment Preparation

This workflow outlines the steps to prepare the Stride application for deployment.

## 1. Environment Variables
Ensure the following environment variables are set in your deployment platform (e.g., Vercel, Netlify):
- `NEXT_PUBLIC_SUPABASE_URL`: Your Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Your Supabase anonymous API key.

## 2. Build Verification
Run the production build locally to catch any type errors or build issues:
```bash
npm run build
```

## 3. Payment Integration (Stripe)
The current checkout flow is a simulation. To enable real payments:
1. Set up a Stripe account.
2. Install Stripe libraries: `npm install @stripe/stripe-js stripe`.
3. Create API routes for payment intent creation.
4. Replace the mock logic in `app/checkout/page.tsx` with Stripe Elements.

## 4. Database
Ensure your Supabase database has the necessary tables. The current app uses:
- `auth.users` (managed by Supabase Auth)
- LocalStorage for simulation data (no database schema required for MVP).

## 5. SEO & Metadata
Check `app/layout.tsx` and individual pages for correct `metadata` exports (title, description, open graph images).

## 6. Performance
- Verify `next.config.mjs` has `optimizeCss: true`.
- Run Lighthouse audit on the landing page.
