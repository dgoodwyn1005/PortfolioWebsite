"use client"

import { track } from "@vercel/analytics"
import { ArrowUpRight, Download } from "lucide-react"
import { names, resumePath, type Discipline } from "@/lib/resume"

export function ResumeLinks({ kinds, tech, home = false }: {
  kinds: Discipline[]
  tech?: string | null
  home?: boolean
}) {
  if (!kinds.length) return null
  const links = kinds.map(kind => {
    const path = kind === "technology" && tech ? tech : resumePath(kind)
    const managed = path === resumePath(kind)
    function log(action: "view" | "download") {
      try { track("resume_intent", { discipline: kind, action }) } catch { /* optional */ }
    }
    return <div key={kind} className="flex flex-wrap items-center gap-x-3">
      <a href={path} target="_blank" rel="noopener noreferrer" onClick={() => log("view")}
        className="inline-flex min-h-11 items-center gap-1 text-sm font-medium underline underline-offset-4">
        {home && kinds.length === 1 && kind === "technology" ? "View résumé" : names[kind] + " résumé"}
        <ArrowUpRight aria-hidden className="size-4"/>
      </a>
      {managed && <a href={path + "?download=1"} download aria-label={"Download " + names[kind] + " résumé"}
        onClick={() => log("download")} className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full hover:bg-muted">
        <Download aria-hidden className="size-4"/>
      </a>}
    </div>
  })
  if (home && kinds.length > 1) return <details className="text-sm">
    <summary className="min-h-11 cursor-pointer py-3 font-medium underline underline-offset-4">View résumés</summary>
    <div className="rounded-xl border bg-card px-4 py-1">{links}</div>
  </details>
  return <div className="flex flex-wrap gap-x-5 print:hidden">{links}</div>
}
