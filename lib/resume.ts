export const RESUME_BUCKET = "resume-archive"
export const RESUME_PATH = "/resume.pdf"
export const MAX_RESUME_BYTES = 3 * 1024 * 1024
export const VERSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export interface ResumeVersion {
  id: string
  filename: string
  label: string
  size_bytes: number
  created_at: string
  published_at: string | null
  is_active: boolean
}

export function isPdfHeader(bytes: Uint8Array) {
  return bytes.length >= 5 && bytes[0] === 37 && bytes[1] === 80 && bytes[2] === 68 && bytes[3] === 70 && bytes[4] === 45
}

export function resumeObjectPath(id: string) {
  if (!VERSION_ID.test(id)) throw new Error("Invalid version ID")
  return id + ".pdf"
}
