import { test } from "node:test"
import assert from "node:assert/strict"
import type Stripe from "stripe"
import { invoiceReceipt } from "../lib/stripe-receipts"

const invoice = { id: "in_Test123", status: "paid", amount_paid: 12500, currency: "usd", livemode: false, metadata: {portfolio_source:"portfolio"}, status_transitions: {paid_at: 1700000000} } as unknown as Stripe.Invoice
test("paid website invoice receipt is scoped to the configured Stripe mode", () => {
  assert.equal(invoiceReceipt(invoice,false)?.amount_paid,12500)
  assert.equal(invoiceReceipt(invoice,true),null)
  assert.equal(invoiceReceipt({...invoice,status:"open"},false),null)
  assert.equal(invoiceReceipt({...invoice,metadata:{}},false),null)
  assert.equal(invoiceReceipt({...invoice,amount_paid:-1},false),null)
  assert.equal(invoiceReceipt({...invoice,id:"other"},false),null)
})
