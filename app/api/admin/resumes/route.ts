import { randomUUID } from "node:crypto"
import { revalidatePath } from "next/cache"
import { NextResponse } from "next/server"
import { requireAdmin } from "@/lib/supabase/require-admin"
import { createAdminClient } from "@/lib/supabase/server"
import { isDiscipline, MAX_RESUME_BYTES, RESUME_BUCKET, VERSION_ID, isPdfHeader, resumeObjectPath } from "@/lib/resume"
import { loadResumeVersions, readResumeFile, resumeResponse, versionFields } from "@/lib/resume-server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } })
}
function json(data: unknown, status = 200) {
  return NextResponse.json(data, { status, headers: { "Cache-Control": "no-store" } })
}
function sameOrigin(request: Request) {
  const origin = request.headers.get("origin")
  // Browser mutations must originate from the same site, not a third-party form.
  if (!origin) return false
  try {
    return new URL(origin).origin === new URL(request.url).origin
  } catch { return false }
}

export async function GET(request: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const kind = new URL(request.url).searchParams.get("discipline") ?? "technology"
  if (!isDiscipline(kind)) return jsonError("Unknown discipline.", 400)
  try {
    const id = new URL(request.url).searchParams.get("id")
    if (id !== null) {
      if (!VERSION_ID.test(id)) return jsonError("Invalid version.", 400)
      const { data, error } = await createAdminClient().from("resume_versions").select("id").eq("discipline", kind).eq("id", id).maybeSingle()
      if (error) throw error
      if (!data) return jsonError("Version not found.", 404)
      return resumeResponse(await readResumeFile(data.id), !new URL(request.url).searchParams.has("preview"), kind)
    }
    return json({ versions: await loadResumeVersions(kind) })
  } catch {
    return jsonError("Unable to load résumé archive.", 503)
  }
}

export async function POST(request: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const kind = new URL(request.url).searchParams.get("discipline") ?? "technology"
  if (!isDiscipline(kind)) return jsonError("Unknown discipline.", 400)
  if (!sameOrigin(request)) return jsonError("Invalid request origin.", 403)
  try {
    const declared = Number(request.headers.get("content-length") ?? "0")
    if (declared > MAX_RESUME_BYTES + 65536) return jsonError("PDF must be 3 MB or smaller.", 413)
    const form = await request.formData()
    const file = form.get("file")
    const label = String(form.get("label") ?? "").trim()
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".pdf") || (file.type && file.type !== "application/pdf")) return jsonError("Choose a PDF document.", 400)
    if (file.size > MAX_RESUME_BYTES) return jsonError("PDF must be 3 MB or smaller.", 413)
    if (!label || label.length > 120) return jsonError("Enter a version label (1–120 characters).", 400)
    const bytes = new Uint8Array(await file.arrayBuffer())
    if (!isPdfHeader(bytes)) return jsonError("The file does not have a valid PDF header.", 400)
    const client = createAdminClient()
    const id = randomUUID()
    const path = resumeObjectPath(id)
    const { error: uploadError } = await client.storage.from(RESUME_BUCKET).upload(path, bytes, { contentType: "application/pdf", upsert: false })
    if (uploadError) return jsonError("Upload failed. No existing résumé was changed.", 502)
    const { data, error } = await client.from("resume_versions").insert({ id, discipline: kind, filename: file.name.slice(0,160), label, size_bytes: file.size }).select(versionFields).single()
    if (error || !data) {
      // Do not delete on ambiguous database failures: a committed record may exist.
      // An unreferenced object remains private and can be reconciled by an administrator.
      return jsonError("Version could not be confirmed. Refresh the archive before retrying.", 502)
    }
    return json({ version: data }, 201)
  } catch {
    return jsonError("Unable to upload résumé.", 400)
  }
}

export async function PATCH(request: Request) {
  const denied = await requireAdmin()
  if (denied) return denied
  const kind = new URL(request.url).searchParams.get("discipline") ?? "technology"
  if (!isDiscipline(kind)) return jsonError("Unknown discipline.", 400)
  if (!sameOrigin(request)) return jsonError("Invalid request origin.", 403)
  try {
    const body = await request.json()
    const id = body?.id
    if (id !== null && (typeof id !== "string" || !VERSION_ID.test(id))) return jsonError("Invalid version.", 400)
    if (id !== null) {
      // Verify the private file is readable before changing the public pointer.
      await readResumeFile(id)
    }
    const { error } = await createAdminClient().rpc("publish_discipline_resume", { p_discipline: kind, p_version: id })
    if (error) return jsonError("Publication failed. Refresh to verify the current version.", 502)
    revalidatePath("/")
    revalidatePath("/career")
    revalidatePath({ technology: "/build", music: "/music", athletics: "/life" }[kind])
    return json({ success: true })
  } catch {
    return jsonError("Unable to change publication. Refresh to verify the current version.", 502)
  }
}
