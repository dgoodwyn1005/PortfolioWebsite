"use client"

import { useEffect, useState } from "react"
import { createPortal } from "react-dom"

// Decorative only: no blocking network requests, pointer capture or scroll lock.
export function ArrivalReveal() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.visibilityState !== "visible" || window.location.hash || window.scrollY > 20) return
    try {
      if (sessionStorage.getItem("dg-arrival-v2")) return
      sessionStorage.setItem("dg-arrival-v2", "1")
    } catch { return } // Do not repeat a splash when storage is unavailable.
    setVisible(true)
    const dismiss = () => setVisible(false)
    const timer = window.setTimeout(dismiss, 2600)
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
  return createPortal(<div aria-hidden="true" onAnimationEnd={event => { if (event.target === event.currentTarget) setVisible(false) }} data-arrival-reveal className="dg-arrival-reveal pointer-events-none fixed inset-0 z-[150] flex items-center justify-center overflow-hidden bg-[#090a0d] px-5 text-white">
    <div className="w-full max-w-5xl">
      <div className="dg-arrival-type text-[clamp(2.8rem,13vw,9rem)] font-semibold uppercase leading-[.82] tracking-[-.075em]"><span className="dg-arrival-first block">Deshawn</span><span className="dg-arrival-last block">Goodwyn</span></div>
      <p className="dg-arrival-caption mt-5 text-xs font-medium uppercase tracking-[.23em] text-white/70">Build · Music · Life</p>
      <div className="dg-arrival-rule mt-5 h-px w-full origin-left bg-white/60" />
    </div>
  </div>, document.body)
}
