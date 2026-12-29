import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/supabase/require-admin"
import { createAdminClient } from "@/lib/supabase/server"
import { sendOwnerNotification } from "@/lib/lead-notifications"
import { z } from "zod"

const input = z.object({ id: z.string().uuid() }).strict()
const reply = (status: number, data: Record<string, unknown>) => NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } })

export async function POST(request: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const origin = request.headers.get("origin")
  if (origin !== new URL(request.url).origin || !request.headers.get("content-type")?.includes("application/json")) return reply(403, { error: "Invalid request origin." })
  let parsed
  try {
    if (Number(request.headers.get("content-length") ?? 0) > 1024) return reply(400, {error:"Invalid request."})
    const raw = await request.text()
    if (raw.length > 1024) return reply(400, {error:"Invalid request."})
    parsed = input.safeParse(JSON.parse(raw))
  } catch { return reply(400, {error:"Invalid request."}) }
  if (!parsed.success) return reply(400, {error:"Invalid inquiry ID."})
  const attemptedAt = new Date().toISOString()
  try {
    const db = createAdminClient()
    // Atomic claim prevents repeated clicks and concurrent attempts. A recent
    // attempt is left alone for at least two minutes, including initial delivery.
    const cutoff = new Date(Date.now()-120000).toISOString()
    const { data: lead, error: claimError } = await db.from("contact_submissions")
      .update({ owner_notification_status: "pending", owner_notification_attempted_at: attemptedAt })
      .eq("id", parsed.data.id).in("owner_notification_status", ["pending","skipped","failed"])
      .or("owner_notification_attempted_at.is.null,owner_notification_attempted_at.lt."+cutoff)
      .select("id,name,email,subject,message,company_slug,submission_type,selected_service,budget_range,timeline,event_date,event_location")
      .maybeSingle()
    if (claimError) return reply(503,{error:"Could not claim this notification."})
    if (!lead) return reply(409,{error:"Alert already sent, recently attempted, or inquiry unavailable. Refresh before retrying."})
    let state: Awaited<ReturnType<typeof sendOwnerNotification>>
    try {
      state = await sendOwnerNotification({
        id: lead.id, name: lead.name, email: lead.email, subject: lead.subject, message: lead.message,
        companySlug: lead.company_slug, submissionType: lead.submission_type ?? "contact", selectedService: lead.selected_service,
        budgetRange: lead.budget_range, timeline: lead.timeline, eventDate: lead.event_date, eventLocation: lead.event_location,
      })
    } catch { state = "failed" }
    const { data: saved, error } = await db.from("contact_submissions").update({owner_notification_status:state}).eq("id",lead.id).eq("owner_notification_attempted_at",attemptedAt).select("id").maybeSingle()
    if (error || !saved) return reply(503,{error:"Alert result not recorded. Check your inbox before another attempt."})
    return reply(200,{success:true,state})
  } catch { return reply(503,{error:"Unable to retry notification."}) }
}
