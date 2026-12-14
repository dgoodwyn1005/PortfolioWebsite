# Deshawn Goodwyn — Build · Music · Life

[Live website](https://www.deshawngoodwyn.com)

A personal platform connecting software, music and life. Build highlights Sonisphere and Wyntech; Music presents performances and Wynora; Life documents athletics and experience. Wyntech and Wynora have direct service inquiry paths.

## Stack and development

Next.js App Router, React, TypeScript, Tailwind, Supabase (content, auth, leads), Vercel (deployment, Blob, analytics), Stripe and Resend. Use Node 24 and the pnpm version declared in package.json.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm typecheck
pnpm test
```

Set the public Supabase URL and publishable/anon key for local content. Keep service-role, Stripe secret, Blob and email credentials server-only. Production deployments require a reachable content database for static generation. Never put secrets in public site settings.

The browser smoke suite uses an isolated local fixture and intercepted contact submissions; it does not contact live payment or email providers. Install Playwright and Chromium, then run `python tests/browser-smoke.py`. Pull-request CI runs type checks, unit tests and browser checks; the public-link workflow checks fixed official destinations weekly.

## Operations

- [Admin operating system](docs/admin-operating-system.md)
- [Lead handling](docs/lead-system.md)
- [Portfolio refinement](docs/portfolio-refinement.md)
- [Security and release checks](docs/security-release-checks.md)

Admin workflow: Capture → Ship → Prove → Sell. Public content is database-backed; keep pricing and service details in the CMS rather than duplicating them in page code.
