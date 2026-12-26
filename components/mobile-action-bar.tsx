"use client"

import { useEffect, useState } from "react"
import { ArrowUpRight, Compass, Layers3 } from "lucide-react"

type Action = { href: string; label: string }
export function MobileActionBar({ primary, secondary, tone = "neutral" }: { primary: Action; secondary?: Action; tone?: "neutral" | "music" | "build" | "sonisphere" }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    let frame = 0
    function measure() {
      frame = 0
      const main = document.getElementById("main-content")
      const hero = main?.querySelector("section")
      const height = window.visualViewport?.height ?? window.innerHeight
      const active = document.activeElement
      const editing = active instanceof HTMLElement && (active.matches("input, textarea, select, [contenteditable=true]") || active.getAttribute("role") === "combobox")
      const keyboard = height < window.innerHeight * .8
      const menu = document.querySelector('button[aria-controls="mobile-navigation"][aria-expanded="true"], button[aria-controls="company-mobile-navigation"][aria-expanded="true"]')
      const dialog = document.querySelector('[role="dialog"][data-state="open"], [role="listbox"][data-state="open"]')
      const contact = document.getElementById("contact")
      const contactForm = document.getElementById("contact-form")
      const intersects = (element: Element | null) => {
        if (!element) return false
        const rect = element.getBoundingClientRect()
        return rect.bottom > 70 && rect.top < height
      }
      const media = Array.from(main?.querySelectorAll("iframe, video, audio") ?? []).some(intersects)
      const focusedControl = active instanceof HTMLElement && active.matches("a, button, summary") && active.closest("main") && active.getBoundingClientRect().bottom > height - 90
      const atContact = intersects(contactForm) || intersects(contact) || intersects(document.getElementById("work-with-me"))
      const footer = document.querySelector("footer")
      const atFooter = intersects(footer)
      const show = !!hero && hero.getBoundingClientRect().bottom < height * .55 && window.innerWidth < 1024 && !editing && !focusedControl && !keyboard && !menu && !dialog && !media && !atContact && !atFooter && !document.fullscreenElement
      setVisible(show)
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(measure) }
    const events = ["scroll", "resize", "focusin", "focusout", "click", "hashchange", "fullscreenchange"] as const
    events.forEach(event => window.addEventListener(event, schedule, { passive: true }))
    window.visualViewport?.addEventListener("resize", schedule)
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["aria-expanded", "data-state"] })
    schedule()
    return () => {
      events.forEach(event => window.removeEventListener(event, schedule))
      window.visualViewport?.removeEventListener("resize", schedule)
      observer.disconnect()
      if (frame) cancelAnimationFrame(frame)
    }
  }, [])
  const localHref = (href: string) => typeof window !== "undefined" && href.startsWith("/#") && window.location.pathname === "/" ? href.slice(1) : href
  const primaryStyle = tone === "music" ? "bg-[#f0d0a0] text-[#201810]" : tone === "build" ? "bg-[#dbeafe] text-[#10151e]" : tone === "sonisphere" ? "bg-[#d9ccff] text-[#171126]" : "bg-foreground text-background"
  if (!visible) return null
  return <nav data-mobile-action-bar aria-label="Quick actions" className="dg-mobile-action-bar fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-3 pt-2 shadow-[0_-4px_20px_rgba(0,0,0,.08)] backdrop-blur lg:hidden">
    <div className="mx-auto flex max-w-lg items-center gap-2">
      <a href={localHref("/#explore")} className="flex min-h-12 shrink-0 flex-col items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-muted-foreground"><Compass className="size-5" aria-hidden="true" /> Explore</a>
      {secondary && <a href={localHref(secondary.href)} className="flex min-h-12 shrink-0 flex-col items-center justify-center gap-1 rounded-lg px-2 text-xs font-medium text-muted-foreground"><Layers3 className="size-5" aria-hidden="true" /> {secondary.label}</a>}
      <a href={localHref(primary.href)} className={`flex min-h-12 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-center text-sm font-semibold ${primaryStyle}`}>{primary.label}<ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /></a>
    </div>
  </nav>
}
