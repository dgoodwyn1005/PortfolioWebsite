"use client"

import { useEffect, useRef, useState } from "react"

// Decorative only: no blocking network requests, pointer capture or scroll lock.
export function ArrivalReveal() {
  const [visible, setVisible] = useState(false)
  const started = useRef(false)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.visibilityState !== "visible" || window.location.hash || window.scrollY > 20) return
    try {
      if (!started.current && sessionStorage.getItem("dg-arrival-v2")) return
      started.current = true
      sessionStorage.setItem("dg-arrival-v2", "1")
    } catch { return } // Do not repeat a splash when storage is unavailable.
    setVisible(true)
    const dismiss = () => setVisible(false)
    const timer = window.setTimeout(dismiss, 1250)
    window.addEventListener("pointerdown", dismiss, { once: true })
    window.addEventListener("keydown", dismiss, { once: true })
    window.addEventListener("scroll", dismiss, { once: true })
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener("pointerdown", dismiss)
      window.removeEventListener("keydown", dismiss)
      window.removeEventListener("scroll", dismiss)
    }
  }, [])
  if (!visible) return null
  return <div aria-hidden="true" data-arrival-reveal className="dg-arrival-reveal" />
}
