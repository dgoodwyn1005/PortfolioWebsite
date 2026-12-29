import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase/server"
import { submissionBody, testimonialInput } from "@/lib/public-submission"

const reply = (status: number, error?: string) => NextResponse.json(error ? { error } : { success: true }, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(request: Request) {
  let body: unknown
  try { body = await submissionBody(request) } catch { return reply(400, "Invalid submission.") }
  const parsed = testimonialInput.safeParse(body)
  if (!parsed.success) return reply(400, "Check your name, email, rating and testimonial.")
  const data = parsed.data
  if (data.website) return reply(201)
  try {
    const db = createAdminClient()
    const { data: company, error: companyError } = await db.from("companies").select("id").eq("id", data.companyId).eq("is_active", true).maybeSingle()
    if (companyError) return reply(503, "Unable to accept testimonials right now.")
    if (!company) return reply(404, "Company unavailable.")
    const { count, error: countError } = await db.from("company_testimonials").select("id", { count: "exact", head: true }).eq("client_email", data.client_email).gte("created_at", new Date(Date.now()-3600000).toISOString())
    if (countError) return reply(503, "Unable to accept testimonials right now.")
    if ((count ?? 0) >= 3) return reply(429, "Too many recent submissions. Please try later.")
    const { error } = await db.from("company_testimonials").insert({
      company_id: company.id, client_name: data.client_name, client_email: data.client_email,
      client_role: data.client_role || null, client_company: data.client_company || null,
      content: data.content, rating: data.rating, status: "pending", is_visible: false, display_order: 999,
    })
    return error ? reply(503, "Unable to save your testimonial. Please try again.") : reply(201)
  } catch { return reply(503, "Unable to accept testimonials right now.") }
}
