import { NextResponse } from "next/server"
import { getStripe } from "@/lib/stripe"
import { createAdminClient } from "@/lib/supabase/server"
import { invoiceReceipt } from "@/lib/stripe-receipts"

export const runtime = "nodejs"
const reply = (status: number, error?: string) => NextResponse.json(error ? { error } : { received: true }, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  const key = process.env.STRIPE_SECRET_KEY?.trim()
  if (!secret || !key) return reply(503, "Webhook is not configured.")
  const signature = request.headers.get("stripe-signature")
  if (!signature) return reply(400, "Missing Stripe signature.")
  let body: string
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 250000) return reply(413, "Payload too large.")
    body = await request.text()
    if (new TextEncoder().encode(body).length > 250000) return reply(413, "Payload too large.")
  } catch { return reply(400, "Invalid body.") }
  const stripe = await getStripe()
  let event
  try { event = stripe.webhooks.constructEvent(body, signature, secret) } catch { return reply(400, "Invalid Stripe signature.") }
  if (event.type !== "invoice.paid") return reply(200)
  const expectedLive = key.includes("_live_")
  if (event.livemode !== expectedLive) return reply(400, "Unexpected Stripe mode.")
  if (event.data.object.metadata?.portfolio_source !== "portfolio") return reply(200)
  try {
    // Retrieve the current authoritative invoice from the configured account.
    const invoice = await stripe.invoices.retrieve(event.data.object.id)
    const receipt = invoiceReceipt(invoice, expectedLive)
    if (!receipt) return reply(422, "Invoice cannot be reconciled.")
    const { error } = await createAdminClient().from("stripe_invoice_receipts").upsert(receipt, { onConflict: "stripe_invoice_id" })
    if (error) return reply(503, "Receipt storage unavailable.")
    return reply(200)
  } catch { return reply(503, "Unable to reconcile invoice.") }
}
