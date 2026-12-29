import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Payment status", robots: { index: false, follow: false, nocache: true } }

export default function SuccessPage() {
  return <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-4 px-6 py-20">
    <h1 className="text-3xl font-semibold tracking-tight">Payment status</h1>
    <p className="text-muted-foreground">This page does not verify a payment. Please refer to your Stripe receipt or hosted invoice for the authoritative status. If you need assistance, get in touch.</p>
    <Link href="/#contact" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-foreground px-5 text-background font-medium">Contact support</Link>
    <Link href="/" className="text-sm underline underline-offset-4">Return home</Link>
  </main>
}
