import type Stripe from "stripe"

export function invoiceReceipt(invoice: Stripe.Invoice, expectedLive: boolean) {
  if (invoice.status !== "paid" || invoice.metadata?.portfolio_source !== "portfolio" || invoice.livemode !== expectedLive ||
      !/^in_[A-Za-z0-9]+$/.test(invoice.id) || !Number.isSafeInteger(invoice.amount_paid) || invoice.amount_paid < 0 || !/^[a-z]{3}$/.test(invoice.currency)) return null
  return {
    stripe_invoice_id: invoice.id,
    livemode: invoice.livemode,
    amount_paid: invoice.amount_paid,
    currency: invoice.currency,
    paid_at: invoice.status_transitions?.paid_at ? new Date(invoice.status_transitions.paid_at * 1000).toISOString() : null,
  }
}
