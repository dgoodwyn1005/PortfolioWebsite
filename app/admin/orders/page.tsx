import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { requireAdmin } from "@/lib/admin/require-admin"
import { formatDistance } from "date-fns"

export default async function OrdersPage() {
  const { supabase } = await requireAdmin()

  const [{ data: orders, error: orderError }, { data: receipts, error: receiptError }] = await Promise.all([
    supabase.from("orders").select("*").order("created_at", { ascending: false }),
    supabase.from("stripe_invoice_receipts").select("stripe_invoice_id,livemode,amount_paid,currency,paid_at").order("paid_at", { ascending: false }).limit(100),
  ])

  const totalRecordedUsd =
    orders?.reduce((sum, order) => {
      return order.status === "completed" && order.currency?.toLowerCase() === "usd" ? sum + order.amount_paid : sum
    }, 0) || 0

  const completedOrders = orders?.filter((o) => o.status === "completed").length || 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Orders</h1>
        <p className="text-muted-foreground mt-1">View and manage customer orders</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Orders</CardDescription>
            <CardTitle className="text-3xl">{orderError ? "—" : orders?.length || 0}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Completed</CardDescription>
            <CardTitle className="text-3xl">{orderError ? "—" : completedOrders}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Recorded completed USD</CardDescription>
            <CardTitle className="text-3xl">{orderError ? "—" : `USD ${(totalRecordedUsd / 100).toFixed(2)}`}</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card><CardHeader><CardTitle>Verified Stripe invoice receipts</CardTitle><CardDescription>Latest 100 paid invoices originating from this website. Test records are labeled separately. Not net revenue; refunds, disputes and payments made elsewhere are not reconciled here.</CardDescription></CardHeader><CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{process.env.STRIPE_WEBHOOK_SECRET ? "Webhook signing secret is configured; verify event delivery in Stripe." : "Webhook is not configured. Add the signing secret and register the invoice.paid event in Stripe before relying on this ledger."}</p>
        {receiptError ? <p role="alert">Receipt history unavailable.</p> : !receipts?.length ? <p className="text-sm text-muted-foreground">No verified receipts recorded yet.</p> : receipts.map(receipt => <div key={receipt.stripe_invoice_id} className="flex flex-wrap items-center justify-between gap-2 border-t border-border py-3"><div><p className="text-sm font-medium break-all">{receipt.stripe_invoice_id}</p><p className="text-xs text-muted-foreground">{receipt.paid_at ? new Date(receipt.paid_at).toLocaleDateString("en-US", { timeZone: "UTC" }) + " UTC" : "Date unavailable"}</p></div><div className="text-right"><p className="font-medium">{receipt.currency === "usd" ? new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(receipt.amount_paid / 100) : `${receipt.currency.toUpperCase()} ${receipt.amount_paid.toLocaleString("en-US")} minor units`}</p><Badge variant="secondary">{receipt.livemode ? "Live · paid" : "Test · paid"}</Badge></div></div>)}
        <a href="https://dashboard.stripe.com/invoices" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm underline underline-offset-4">View authoritative invoices in Stripe</a>
      </CardContent></Card>
      {orderError && <p role="alert">Legacy order records unavailable.</p>}
      <div className="space-y-4">
        {orders?.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base">{order.user_email}</CardTitle>
                  <CardDescription>
                    {order.created_at && formatDistance(new Date(order.created_at), new Date(), { addSuffix: true })}
                  </CardDescription>
                </div>
                <Badge variant={order.status === "completed" ? "default" : "secondary"}>{order.status}</Badge>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Amount:</span>
                  <span className="ml-2 font-medium">
                    ${(order.amount_paid / 100).toFixed(2)} {(order.currency || "USD").toUpperCase()}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground">Service Type:</span>
                  <span className="ml-2 font-medium capitalize">{order.service_type}</span>
                </div>
                {order.user_name && (
                  <div>
                    <span className="text-muted-foreground">Customer:</span>
                    <span className="ml-2 font-medium">{order.user_name}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {!orderError && !orders?.length && (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">No orders yet</CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
