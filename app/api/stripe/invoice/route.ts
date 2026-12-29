import { requireAdmin } from "@/lib/supabase/require-admin"
import { getStripe } from "@/lib/stripe"
import { NextResponse } from "next/server"
import { z } from "zod"

const invoiceInput = z.object({
  requestId: z.string().uuid(),
  customerEmail: z.string().trim().email().max(254).transform(v => v.toLowerCase()),
  customerName: z.string().trim().min(1).max(120),
  items: z.array(z.object({
    description: z.string().trim().min(1).max(500),
    amount: z.number().positive().max(100000).refine(v => Math.abs(v*100-Math.round(v*100)) < 0.000001),
    quantity: z.number().int().min(1).max(100),
  }).strict()).min(1).max(30),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  memo: z.string().trim().max(1000).optional(),
}).strict()

function reply(error: string, status: number) {
  return NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } })
}

export async function POST(request: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  let raw: unknown
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 25000) return reply("Invoice request is too large.", 413)
    const body = await request.text()
    if (new TextEncoder().encode(body).length > 25000) return reply("Invoice request is too large.", 413)
    raw = JSON.parse(body)
  } catch { return reply("Invalid invoice request.", 400) }
  const parsed = invoiceInput.safeParse(raw)
  if (!parsed.success) return reply("Check the recipient, line items, amounts and due date.", 400)
  const { requestId, customerEmail, customerName, items, dueDate, memo } = parsed.data
  const total = items.reduce((sum,item) => sum + Math.round(item.amount*100)*item.quantity, 0)
  if (total > 100000000) return reply("Invoice total exceeds the supported limit.", 400)
  // Stripe days_until_due must be stable for an idempotent retry. Use a fixed
  // absolute due_date when provided; otherwise the default is always 30 days.
  const dueTime = dueDate ? Date.parse(dueDate + "T23:59:59Z") : null
  if (dueTime !== null && (!Number.isFinite(dueTime) || new Date(dueTime).toISOString().slice(0,10) !== dueDate || dueTime <= Date.now())) return reply("Select a valid future due date.", 400)
  const key = (step: string) => "portfolio-invoice/" + requestId + "/" + step
  let invoiceId: string | undefined
  try {
    const stripe = await getStripe()
    const customers = await stripe.customers.list({ email: customerEmail, limit: 1 })
    const customer = customers.data[0] ?? await stripe.customers.create({ email: customerEmail, name: customerName }, { idempotencyKey: key("customer") })
    const invoice = await stripe.invoices.create({
      customer: customer.id, collection_method: "send_invoice", auto_advance: false,
      ...(dueTime !== null ? { due_date: Math.floor(dueTime / 1000) } : { days_until_due: 30 }),
      description: memo || undefined, metadata: { portfolio_source: "portfolio", portfolio_request_id: requestId },
    }, { idempotencyKey: key("create") })
    invoiceId = invoice.id
    for (const [index, item] of items.entries()) {
      await stripe.invoiceItems.create({
        customer: customer.id, invoice: invoice.id, description: item.description,
        quantity: item.quantity, unit_amount_decimal: String(Math.round(item.amount * 100)), currency: "usd",
      }, { idempotencyKey: key("item-" + index) })
    }
    const finalized = await stripe.invoices.finalizeInvoice(invoice.id, {}, { idempotencyKey: key("finalize") })
    const sent = await stripe.invoices.sendInvoice(finalized.id, {}, { idempotencyKey: key("send") })
    return NextResponse.json({ success: true, invoiceId: sent.id, invoiceUrl: sent.hosted_invoice_url, invoicePdf: sent.invoice_pdf }, { headers: { "Cache-Control": "no-store" } })
  } catch {
    console.error("[invoice] Stripe operation failed", { invoiceId, requestId })
    return reply("Invoice operation could not be confirmed. Check Stripe before retrying, especially if the request may already have sent an invoice.", 502)
  }
}
