import { StripeSettings } from "@/components/admin/stripe-settings"
import { requireAdmin } from "@/lib/admin/require-admin"

export default async function StripeAdminPage() {
  await requireAdmin()
  return <div className="space-y-6">
    <h1 className="text-2xl font-bold">Stripe Integration</h1>
    <StripeSettings configured={Boolean(process.env.STRIPE_SECRET_KEY?.trim())} />
  </div>
}
