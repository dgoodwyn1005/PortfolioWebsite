import { requireAdmin } from "@/lib/supabase/require-admin"
import { getStripe } from "@/lib/stripe"
import { NextResponse } from "next/server"

export async function POST() {
  const denied = await requireAdmin()
  if (denied) return denied
  try {
    const stripe = await getStripe()
    const account = await stripe.accounts.retrieve()
    const key = process.env.STRIPE_SECRET_KEY?.trim() ?? ""
    return NextResponse.json({ success: true, mode: key.includes("_live_") ? "live" : "test", chargesEnabled: account.charges_enabled }, { headers: { "Cache-Control": "no-store" } })
  } catch {
    return NextResponse.json({ error: "Unable to verify the server Stripe connection. Check the configured credential." }, { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
