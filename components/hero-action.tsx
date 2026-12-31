"use client"

import type { PointerEvent } from "react"
import { ArrowUpRight } from "lucide-react"

// Only the contents move. The link stays under the pointer at the edges.
function attract(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== "mouse" || !window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)").matches) return
  const button = event.currentTarget
  const rect = button.getBoundingClientRect()
  button.style.setProperty("--pull-x", `${8 * ((event.clientX - rect.left) / rect.width - 0.5)}px`)
  button.style.setProperty("--pull-y", `${6 * ((event.clientY - rect.top) / rect.height - 0.5)}px`)
}

function release(event: PointerEvent<HTMLAnchorElement>) {
  event.currentTarget.style.removeProperty("--pull-x")
  event.currentTarget.style.removeProperty("--pull-y")
}

export function HeroAction() {
  return (
    <a
      href="#work-with-me"
      onPointerMove={attract}
      onPointerLeave={release}
      onPointerCancel={release}
      className="dg-primary inline-flex min-h-12 items-center rounded-xl bg-foreground px-4 py-3 text-sm font-semibold text-background"
    >
      <span className="flex w-full items-center justify-between gap-2">
        Book or work with me <ArrowUpRight className="size-4" aria-hidden="true" />
      </span>
    </a>
  )
}
