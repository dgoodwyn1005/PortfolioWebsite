import "server-only"
import Stripe from "stripe"

// Secrets are configured only in the deployment environment, never in the CMS.
export async function getStripe(): Promise<Stripe> {
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!key) throw new Error("Stripe is not configured in this environment.")
  return new Stripe(key)
}

export const stripe = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null
