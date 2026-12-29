"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export function StripeSettings({ configured }: { configured: boolean }) {
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState("")
  async function test() {
    setBusy(true)
    setMessage("")
    try {
      const response = await fetch("/api/stripe/test", { method: "POST" })
      const result = await response.json()
      setMessage(response.ok && result.success ? "Server connection verified. Mode: " + result.mode + ". Charges enabled: " + (result.chargesEnabled ? "yes" : "no") + "." : result.error || "Connection test failed.")
    } catch { setMessage("Connection test failed.") } finally { setBusy(false) }
  }
  return <div className="space-y-6">
    <Card><CardHeader><CardTitle>Server-managed credentials</CardTitle></CardHeader><CardContent className="space-y-4">
      <p>{configured ? "A server-side Stripe key is configured. Connection has not yet been tested." : "Stripe is not configured in this deployment."}</p>
      <p className="text-sm text-muted-foreground">Manage and rotate credentials in Stripe and Vercel. No secret key is displayed or saved through the website. Public checkout is disabled pending verified payment reconciliation; approved invoices remain available through the invoice manager.</p>
      <div className="flex flex-wrap gap-3"><Button disabled={busy || !configured} onClick={test}>{busy ? "Checking…" : "Test connection"}</Button><Button asChild variant="outline"><a href="https://dashboard.stripe.com/apikeys" target="_blank" rel="noopener noreferrer">Stripe API keys</a></Button><Button asChild variant="outline"><a href="https://vercel.com/wyntech/v0-personal-portfolio-website/settings/environment-variables" target="_blank" rel="noopener noreferrer">Vercel environment</a></Button></div>
      {message && <p role="status" className="text-sm">{message}</p>}
    </CardContent></Card>
  </div>
}
