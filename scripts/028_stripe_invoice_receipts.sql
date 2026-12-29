-- Store only Stripe-verified paid invoices created by this portfolio.
-- This is not a revenue ledger: refunds, disputes and external payments are not reconciled here.
create table if not exists public.stripe_invoice_receipts (
  stripe_invoice_id text primary key check (stripe_invoice_id like 'in_%'),
  livemode boolean not null,
  amount_paid integer not null check (amount_paid >= 0),
  currency text not null check (currency ~ '^[a-z]{3}$'),
  paid_at timestamptz,
  recorded_at timestamptz not null default now()
);
alter table public.stripe_invoice_receipts enable row level security;
revoke all on public.stripe_invoice_receipts from public, anon, authenticated;
grant select on public.stripe_invoice_receipts to authenticated;
grant select, insert, update on public.stripe_invoice_receipts to service_role;
drop policy if exists admin_read on public.stripe_invoice_receipts;
create policy admin_read on public.stripe_invoice_receipts for select to authenticated using (private.is_admin());
