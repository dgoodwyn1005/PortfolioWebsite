import { requireAdmin } from "@/lib/admin/require-admin"
import { ResumeManager } from "@/components/admin/resume-manager"

export default async function ResumePage() {
  await requireAdmin()
  return <div className="space-y-6">
    <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">Publish / Career</p><h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">Résumé manager</h1><p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">Upload new editions, retain your history, and choose exactly which PDF employers can access.</p></div>
    <ResumeManager />
  </div>
}
