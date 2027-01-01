import { serveResume } from "@/lib/resume-server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export function GET(request: Request) {
  return serveResume(request, "technology")
}
