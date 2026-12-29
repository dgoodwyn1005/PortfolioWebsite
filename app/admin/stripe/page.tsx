import { StripeSettings } from "@/components/admin/stripe-settings"
import { requireAdmin } from "@/lib/admin/require-admin"

export default async function StripeAdminPage() {
  await requireAdmin()
  return <div className="space-y-6">
    <h1 className="text-2xl font-bold">Stripe Integration</h1>
    <StripeSettings configured={Boolean(process.env.STRIPE_SECRET_KEY?.trim())} />
    <section className="rounded-xl border border-border p-5 space-y-3"><h2 className="text-lg font-semibold">Paid invoice reconciliation</h2><p className="text-sm text-muted-foreground">{process.env.STRIPE_WEBHOOK_SECRET?.trim() ? "A signing secret is configured. Confirm delivery in Stripe." : "Signing secret not configured. Create a Stripe webhook for invoice.paid and set STRIPE_WEBHOOK_SECRET in the matching Vercel environment."}</p><code className="block break-all text-sm">https://www.deshawngoodwyn.com/api/stripe/webhook</code><a className="text-sm underline underline-offset-4" href="/admin/orders">View receipt ledger</a></section>
  </div>
}
