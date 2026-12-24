import { createAdminClient } from "@/lib/supabase/server"
import { readResumeFile, resumeResponse } from "@/lib/resume-server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET() {
  try {
    const { data, error } = await createAdminClient().from("resume_versions").select("id").eq("is_active", true).maybeSingle()
    if (error) throw error
    if (!data) return new Response("No résumé has been published.", { status: 404, headers: { "Cache-Control": "no-store" } })
    return resumeResponse(await readResumeFile(data.id))
  } catch {
    return new Response("Résumé temporarily unavailable.", { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}
