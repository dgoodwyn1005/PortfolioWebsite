# Security and release checks

## Privileged operations

The admin page proxy is not an authorization boundary for API handlers. Uploads, Blob management, invoice creation, Stripe configuration tests, catalog seeding and product mutations require a validated Supabase user and database-backed admin role before performing any side effect. Public product reads, checkout and contact remain public by design.

Keep secret credentials in server-only environment variables. The site_settings public read policy allows only known public settings; administrators retain access to private settings. Add new public setting keys explicitly. Rotate credentials if there is any possibility of past exposure. Never paste credentials into logs, PRs, or support messages.

## Verification

- Run pnpm typecheck and pnpm test.
- Run the isolated browser smoke suite across public routes and viewport sizes; it also checks anonymous rejection of privileged APIs.
- Confirm the Vercel preview and production build status.
- Verify authenticated admin upload and catalog management in a safe environment.
- Confirm inquiry and analytics behavior without sending unsolicited email or creating live payments.
- Review dependency audit output and Dependabot updates. A green build alone is not a security audit.
- Confirm public settings remain readable and private keys are not returned to anonymous users.

Analytics events are intent and response signals only. They never include contact form contents, service titles, or customer details. The database lead inbox is the authoritative record.
