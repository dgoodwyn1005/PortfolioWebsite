import "server-only"
import { createAdminClient } from "@/lib/supabase/server"
import { RESUME_BUCKET, resumeObjectPath, type Discipline, type ResumeVersion } from "@/lib/resume"

export const versionFields = "id,filename,label,size_bytes,created_at,published_at,is_active"

export async function loadResumeVersions(kind: Discipline) {
  const client = createAdminClient()
  const { data, error } = await client.from("resume_versions").select(versionFields).eq("discipline", kind).order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []) as ResumeVersion[]
}

export function resumeResponse(file: Blob, download = false, kind: Discipline = "technology") {
  return new Response(file, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Deshawn-Goodwyn-${kind === "technology" ? "" : kind + "-"}Resume.pdf"`,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
      "X-Robots-Tag": "noindex, noarchive",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
    },
  })
}

export async function readResumeFile(id: string) {
  const { data, error } = await createAdminClient().storage.from(RESUME_BUCKET).download(resumeObjectPath(id))
  if (error || !data) throw new Error("Resume document unavailable")
  return data
}

export async function serveResume(request: Request, kind: Discipline) {
  try {
    let { data, error } = await createAdminClient().from("resume_versions").select("id").eq("is_active", true).eq("discipline", kind).maybeSingle()
    // Before migration 029 the only possible active version is technical.
    if (kind === "technology" && error?.code === "42703") {
      const legacy = await createAdminClient().from("resume_versions").select("id").eq("is_active", true).maybeSingle()
      data = legacy.data
      error = legacy.error
    }
    if (error) throw error
    if (!data) return new Response("No résumé has been published.", { status: 404, headers: { "Cache-Control": "no-store" } })
    return resumeResponse(await readResumeFile(data.id), new URL(request.url).searchParams.get("download") === "1", kind)
  } catch {
    return new Response("Résumé temporarily unavailable.", { status: 503, headers: { "Cache-Control": "no-store" } })
  }
}

export async function publishedDisciplines(): Promise<Discipline[]> {
  try {
    const { data, error } = await createAdminClient().from("resume_versions")
      .select("discipline").eq("is_active", true)
    if (!error) return (data ?? []).map(row => row.discipline)
  } catch {
    // Public pages must still render without privileged preview credentials.
  }
  return []
}
