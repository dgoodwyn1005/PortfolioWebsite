# Production hardening — December 29, 2026

Owner confirms on-device Identity, live Sonisphere and published resume playback/access. Preserve these paths and existing inquiry-first services.

## Release and environment
- Migrations 027 and 028 were applied in the live Supabase project. Existing approved testimonials without email remain publicly readable; new public rendering queries approved testimonials with safe columns only, through the server. The waitlist direct write policy is restricted. No waitlists were open when migration 027 ran. Receipt ledger is admin-readable and service-role writable.
- Stripe keys must be server-only Vercel environment variables. Do not save Stripe secrets to the CMS or send them in browser requests. Owner must rotate any previously exposed keys in Stripe, replace matching Vercel environment values, redeploy and revoke old keys; remove the obsolete database secret after successful rotation. No key values were read or changed during this release.
- Public checkout is intentionally unavailable; service inquiries and admin invoices remain. The legacy success URL does not claim payment. Re-enable checkout only after an allowlisted catalog, authorization, price validation, refunds and test-mode reconciliation are complete.
- Admin invoice creation uses a per-request UUID with Stripe idempotency keys for each provider operation. Within a tab retry the same unchanged request; inspect Stripe before starting a new request. Stripe may expire idempotency keys and browser reloads lose local request IDs. This is not a permanent exactly-once guarantee.
- Register Stripe event `invoice.paid` to `https://www.deshawngoodwyn.com/api/stripe/webhook`, and set its `STRIPE_WEBHOOK_SECRET` in the correct environment. Verify test mode separately with test credentials and a separate safe environment. The webhook verifies signatures and mode, retrieves the current invoice, accepts only paid invoices tagged by this site, and upserts by invoice ID. No charges or emails are triggered by webhook processing. Receipts are gross Stripe-reported paid invoices, not total revenue, refunds, disputes, external invoices or a complete accounting ledger.
- Owner alert retry is explicit, admin-only and does not send a customer acknowledgement. Check inbox before retrying; provider acceptance is not delivery. The public contact route never resends on duplicate matching requests. Per-email rate checks and honeypots are lightweight; a production edge/IP rate limit remains necessary.
- Daily public-link checks include the resume, sitemap and robots. CI runs on main pushes as well as pull requests. Never send a real inquiry, invoice or charge from CI. Dependency audit remains report-only until compatible updates resolve the existing findings.

## Outstanding owner and release gates
- Rotate Stripe credential(s); configure signing secret, confirm webhook test delivery; verify Stripe test invoice and inbox receipt.
- Enable leaked-password protection and admin MFA; isolate privileged preview environment credentials.
- Verify actual analytics event delivery, Search Console ownership/index freshness, accessibility and real-device performance, restore/backups and delivery logs.
- Resolve dependency advisories with a regenerated pinned lockfile and full CI. No unreviewed dependency upgrades or live payment activity.
- Check the three existing new inquiries manually; delivery retry may duplicate an already accepted alert whose status was not recorded.
