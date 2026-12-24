import "server-only"
import { createAdminClient } from "@/lib/supabase/server"
import { RESUME_BUCKET, resumeObjectPath, type ResumeVersion } from "@/lib/resume"

export const versionFields = "id,filename,label,size_bytes,created_at,published_at,is_active"

export async function loadResumeVersions() {
  const client = createAdminClient()
  const { data, error } = await client.from("resume_versions").select(versionFields).order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []) as ResumeVersion[]
}

export function resumeResponse(file: Blob, download = false) {
  return new Response(file, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${download ? "attachment" : "inline"}; filename="Deshawn-Goodwyn-Resume.pdf"`,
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
