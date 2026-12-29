"use server"

// Legacy embedded checkout is intentionally unavailable until the public
// payment workflow has been reconciled and tested. Admin invoices remain available.
export async function createCheckoutSession(_serviceId: string, _serviceType: "pricing" | "company_service"): Promise<string> {
  throw new Error("Please request a quote and invoice through our contact form.")
}
