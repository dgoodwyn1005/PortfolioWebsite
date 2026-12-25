"use client"

import { useEffect } from "react"
import { track } from "@vercel/analytics"

const events = new Set(["sonisphere_demo_launch", "sonisphere_demo_external", "sonisphere_product_visit", "video_player_launch", "video_external_open"])

export function PortfolioEngagement() {
  useEffect(() => {
    const pages = ["/", "/build", "/build/sonisphere", "/music", "/life", "/wynora", "/wyntech", "/career"]
    const sources = ["instagram", "tiktok", "linkedin", "youtube", "facebook", "threads", "x"]
    try {
      const explicit = new URLSearchParams(window.location.search).get("utm_source")?.toLowerCase()
      const host = document.referrer ? new URL(document.referrer).hostname.toLowerCase() : ""
      const ref = sources.find(source => host === source + ".com" || host.endsWith("." + source + ".com"))
      const source = explicit && sources.includes(explicit) ? explicit : ref
      if (source && pages.includes(location.pathname) && !sessionStorage.getItem("dg-social-arrival")) {
        sessionStorage.setItem("dg-social-arrival", "1")
        track("social_arrival", { source, page: location.pathname, mobile_layout: window.innerWidth < 1024 })
      }
    } catch { /* storage or analytics unavailable */ }
    function record(event: MouseEvent) {
      if (!(event.target instanceof Element)) return
      const control = event.target.closest<HTMLElement>("[data-portfolio-event]")
      const name = control?.dataset.portfolioEvent
      const page = window.location.pathname
      if (!pages.includes(page)) return
      const link = event.target.closest<HTMLAnchorElement>("a[href]")
      if (link) {
        const destination = new URL(link.href, window.location.origin)
        if (destination.origin === window.location.origin && destination.pathname !== page && ["/build", "/music", "/life", "/build/sonisphere", "/career", "/wynora", "/wyntech"].includes(destination.pathname)) {
          try { track("world_explore", { page, destination: destination.pathname }) } catch { /* never block navigation */ }
        }
        if (destination.origin === window.location.origin && destination.hash === "#work-with-me") {
          try { track("work_options_open", { page }) } catch { /* never block navigation */ }
        }
        if (destination.origin === window.location.origin && destination.hash === "#contact") {
          const venture = destination.pathname === "/wynora" ? "wynora" : destination.pathname === "/wyntech" ? "wyntech" : destination.pathname === "/" ? "general" : null
          if (venture) {
            try { track("inquiry_intent", { page, venture, service_selected: destination.searchParams.has("service") }) } catch { /* never block navigation */ }
          }
        }
      }
      if (!control || !name || !events.has(name)) return
      const props: Record<string, string> = { page }
      const id = control.dataset.contentId
      if (id && /^[a-zA-Z0-9_-]{1,64}$/.test(id)) props.content_id = id
      const platform = control.dataset.videoPlatform
      if (platform === "youtube" || platform === "tiktok") props.platform = platform
      try { track(name, props) } catch { /* analytics cannot block the interaction */ }
    }
    document.addEventListener("click", record, true)
    return () => document.removeEventListener("click", record, true)
  }, [])
  return null
}
