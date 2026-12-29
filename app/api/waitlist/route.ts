import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"
import { submissionBody, waitlistInput } from "@/lib/public-submission"

const reply = (status: number, error?: string) => NextResponse.json(error ? { error } : { success: true }, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(request: Request) {
  let body: unknown
  try { body = await submissionBody(request) } catch { return reply(400, "Invalid submission.") }
  const parsed = waitlistInput.safeParse(body)
  if (!parsed.success) return reply(400, "Enter a valid email.")
  const { productId, email, website } = parsed.data
  if (website) return reply(201)
  try {
    const db = createAdminClient()
    const { data: product, error: productError } = await db.from("digital_products").select("id").eq("id", productId).eq("is_visible", true).eq("is_coming_soon", true).eq("waitlist_enabled", true).maybeSingle()
    if (productError) return reply(503, "Waitlist unavailable.")
    if (!product) return reply(404, "This waitlist is not available.")
    const { data: existing, error: existingError } = await db.from("product_waitlist").select("id").eq("product_id", product.id).eq("email", email).limit(1).maybeSingle()
    if (existingError) return reply(503, "Waitlist unavailable.")
    if (existing) return reply(201)
    const { count, error: countError } = await db.from("product_waitlist").select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", new Date(Date.now()-3600000).toISOString())
    if (countError) return reply(503, "Waitlist unavailable.")
    if ((count ?? 0) >= 5) return reply(429, "Too many recent requests. Please try later.")
    const { error } = await db.from("product_waitlist").insert({ product_id: product.id, email })
    if (error?.code === "23505") return reply(201)
    return error ? reply(503, "Unable to join the waitlist. Try again.") : reply(201)
  } catch { return reply(503, "Waitlist unavailable.") }
}
