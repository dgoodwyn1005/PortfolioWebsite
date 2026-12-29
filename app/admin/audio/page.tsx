import { requireAdmin } from "@/lib/admin/require-admin"
import { AudioClipsManager } from "@/components/admin/audio-clips-manager"

export default async function AudioPage() {
  await requireAdmin()
  return (
    <div className="p-6">
      <AudioClipsManager />
    </div>
  )
}
