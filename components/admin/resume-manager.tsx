"use client"

import { useEffect, useRef, useState, type FormEvent } from "react"
import { Archive, ArrowUpRight, Copy, Download, FileText, Loader2, Upload, RefreshCw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { MAX_RESUME_BYTES, disciplines, names, resumePath, type Discipline, type ResumeVersion } from "@/lib/resume"

const endpoint = "/api/admin/resumes"


async function request(url: string, options?: RequestInit) {
  const response = await fetch(url, { ...options, cache: "no-store" })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error || "Request failed.")
  return data
}
function date(value: string) {
  return new Date(value).toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" })
}
export function ResumeManager() {
  const [kind, setKind] = useState<Discipline>("technology")
  return <div className="space-y-5">
    <div className="flex flex-wrap gap-2" role="group" aria-label="Résumé discipline">
      {disciplines.map(item => <Button key={item} aria-pressed={item === kind}
        variant={item === kind ? "default" : "outline"} onClick={() => setKind(item)}>
        {names[item]}
      </Button>)}
    </div>
    <ArchivePanel key={kind} kind={kind} />
  </div>
}

function ArchivePanel({ kind }: { kind: Discipline }) {
  const url = endpoint + "?discipline=" + kind
  const publicUrl = "https://www.deshawngoodwyn.com" + resumePath(kind)
  const [versions, setVersions] = useState<ResumeVersion[]>([])
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [label, setLabel] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [loaded, setLoaded] = useState(false)
  const [confirm, setConfirm] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const confirmPanel = useRef<HTMLElement>(null)
  useEffect(() => {
    if (confirm !== null) confirmPanel.current?.focus()
  }, [confirm])
  const active = versions.find(version => version.is_active)
  const pendingVersion = versions.find(version => version.id === confirm)

  async function reload() {
    setLoading(true)
    setError("")
    try {
      const data = await request(url)
      setVersions(data.versions)
      setLoaded(true)
    } catch (err) {
      setLoaded(false)
      setError(err instanceof Error ? err.message : "Unable to load the archive.")
    } finally { setLoading(false) }
  }
  useEffect(() => { void reload() }, [])

  async function upload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !loaded || !file) return
    setError(""); setNotice("")
    if (file.size > MAX_RESUME_BYTES) { setError("Choose a PDF no larger than 3 MB."); return }
    setBusy(true)
    try {
      const form = new FormData()
      form.append("file", file)
      form.append("label", label.trim())
      await request(url, { method: "POST", body: form })
      setFile(null); setLabel("")
      if (fileInput.current) fileInput.current.value = ""
      await reload()
      setNotice("Version saved privately. Select Publish when you are ready.")
    } catch (err) { setError(err instanceof Error ? err.message : "Upload failed.") }
    finally { setBusy(false) }
  }
  async function publish() {
    if (busy || !loaded || confirm === null) return
    const id = confirm === "unpublish" ? null : confirm
    setBusy(true); setError(""); setNotice(""); setConfirm(null)
    try {
      await request(url, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) })
      await reload()
      setNotice(id ? "Publication updated. The previous version is retained privately." : "Public PDF unpublished. All versions remain in the archive.")
    } catch (err) { setError(err instanceof Error ? err.message : "Publication failed.") }
    finally { setBusy(false) }
  }
  async function copyLink() {
    try { await navigator.clipboard.writeText(publicUrl); setNotice("Public résumé link copied.") }
    catch { setError("Copy failed. Select and copy the URL shown above.") }
  }

  return <div className="space-y-6">
    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{names[kind]} · Public edition</p><h2 className="mt-2 text-2xl font-semibold">{loading ? "Checking publication…" : !loaded ? "Publication status unavailable" : active?.label ?? "No managed résumé published"}</h2>{active && <p className="mt-2 break-all text-sm text-muted-foreground">{active.filename} · Published {active.published_at ? date(active.published_at) : "—"}</p>}</div><span className="rounded-full border border-border px-3 py-1.5 text-xs font-medium">{loaded && !loading ? active ? "Live" : "Private archive" : "Unknown"}</span></div>
      <p className="mt-4 text-sm text-muted-foreground">A single permanent address always serves the selected version. Older editions stay in private storage, not at public version-specific links.</p>
      <p className="mt-3 break-all rounded-lg bg-muted p-3 font-mono text-xs">{publicUrl}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="outline" disabled={!active || !loaded || busy || loading} onClick={copyLink}><Copy className="mr-2 size-4" /> Copy link</Button>
        {active && loaded && <Button asChild variant="outline"><a href={resumePath(kind)} target="_blank" rel="noopener noreferrer">View current PDF <ArrowUpRight className="ml-2 size-4" /></a></Button>}
        {active && <Button variant="ghost" disabled={!loaded || busy || loading} onClick={() => setConfirm("unpublish")}>Unpublish</Button>}
      </div>
    </section>

    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <h2 className="text-xl font-semibold">Upload a new version</h2>
      <p className="mt-2 text-sm text-muted-foreground">PDF only, up to 3 MB. New uploads are private until you explicitly publish them. Review contact details before sharing a résumé publicly.</p>
      <form onSubmit={upload} className="mt-5 space-y-4">
        <div className="space-y-2"><Label htmlFor="resume-label">Version label</Label><Input id="resume-label" required maxLength={120} value={label} onChange={event => setLabel(event.target.value)} placeholder="e.g. Software engineering — May 2027" disabled={busy} /></div>
        <div className="space-y-2"><Label htmlFor="resume-file">PDF document</Label><Input ref={fileInput} id="resume-file" type="file" accept=".pdf,application/pdf" required disabled={busy} onChange={event => { const selected = event.target.files?.[0] ?? null; setFile(selected); if (selected && !label.trim()) setLabel(selected.name.replace(/\.pdf$/i, "").slice(0,120)) }} /></div>
        <Button type="submit" disabled={busy || loading || !loaded || !file || !label.trim()}>{busy ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Upload className="mr-2 size-4" />} Save private version</Button>
      </form>
    </section>

    {confirm !== null && <section ref={confirmPanel} tabIndex={-1} className="rounded-xl border border-border bg-muted/30 p-5" aria-labelledby="resume-confirm-heading"><h2 id="resume-confirm-heading" className="font-semibold">{confirm === "unpublish" ? "Remove the public résumé?" : `Publish ${pendingVersion?.label ?? "this version"}?`}</h2><p className="mt-2 text-sm text-muted-foreground">{confirm === "unpublish" ? "The stable URL will no longer serve a PDF. All files remain in your archive." : "Anyone with the stable link can access this PDF. The previous edition becomes private. Existing downloaded copies cannot be recalled."}</p><div className="mt-4 flex flex-wrap gap-2"><Button disabled={busy} onClick={publish}>{confirm === "unpublish" ? "Confirm unpublish" : "Confirm publish"}</Button><Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button></div></section>}
    {error && <p role="alert" className="rounded-xl border border-destructive p-4 text-sm text-destructive">{error}</p>}
    {notice && <p role="status" className="rounded-xl border border-border bg-card p-4 text-sm">{notice}</p>}

    <section className="rounded-2xl border border-border bg-card p-5 sm:p-7">
      <div className="flex items-center justify-between gap-3"><div><h2 className="text-xl font-semibold">Version history</h2><p className="mt-1 text-sm text-muted-foreground">{loaded ? `${versions.length} retained version${versions.length === 1 ? "" : "s"}` : "Archive status unavailable"}</p></div><Button variant="outline" size="icon" aria-label="Refresh résumé archive" disabled={busy || loading} onClick={() => void reload()}><RefreshCw className="size-4" /></Button></div>
      {loading ? <p className="mt-5 text-sm text-muted-foreground">Loading archive…</p> : loaded && versions.length === 0 ? <div className="mt-5 rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground"><Archive className="mx-auto mb-3 size-7" /> No versions yet. Upload your first PDF to begin.</div> : loaded && <div className="mt-5 divide-y divide-border">{versions.map(version => <article key={version.id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3"><FileText className="mt-1 size-5 shrink-0 text-muted-foreground" /><div className="min-w-0"><p className="break-words font-medium">{version.label}</p><p className="mt-1 break-all text-xs text-muted-foreground">{version.filename} · {(version.size_bytes / 1024).toFixed(0)} KB</p><p className="mt-1 text-xs text-muted-foreground">Saved {date(version.created_at)}{version.published_at ? ` · Last published ${date(version.published_at)}` : ""}</p><p className="mt-2 text-xs font-medium">{version.is_active ? "Published · current" : version.published_at ? "Archived · private" : "Draft · private"}</p></div></div>
        <div className="flex shrink-0 flex-wrap gap-2"><Button asChild variant="outline" size="sm"><a target="_blank" rel="noopener noreferrer" href={url + "&preview=1&id=" + encodeURIComponent(version.id)}>Preview</a></Button><Button asChild variant="outline" size="sm"><a href={url + "&id=" + encodeURIComponent(version.id)}><Download className="mr-2 size-4" /> PDF</a></Button>{!version.is_active && <Button size="sm" disabled={busy || confirm !== null} onClick={() => setConfirm(version.id)}>{version.published_at ? "Restore" : "Publish"}</Button>}</div>
      </article>)}</div>}
      <p className="mt-5 border-t border-border pt-4 text-xs text-muted-foreground">Versions are never automatically overwritten or deleted. A previously downloaded or externally hosted copy cannot be revoked by changing publication here.</p>
    </section>
  </div>
}
