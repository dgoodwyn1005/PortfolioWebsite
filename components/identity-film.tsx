"use client"

import { useRef, useState } from "react"
import { ArrowUpRight, Play } from "lucide-react"
import Link from "next/link"
import { track } from "@vercel/analytics"

const identityReelUrl = "https://www.instagram.com/reel/DYhiQHSucmg/"
const embedUrl = "https://www.instagram.com/reel/DYhiQHSucmg/embed/"

export function IdentityFilm() {
  const [opened, setOpened] = useState(false)
  const launch = useRef<HTMLButtonElement>(null)

  function open() {
    setOpened(true)
    try { track("identity_reel_load", { page: "/" }) } catch { /* analytics is optional */ }
  }

  function close() {
    setOpened(false)
    requestAnimationFrame(() => launch.current?.focus())
  }

  return (
    <section id="identity" aria-labelledby="identity-heading" className="scroll-mt-24 border-b border-border/60 py-12 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="dg-film overflow-hidden rounded-[1.5rem] border border-white/10 bg-[#111318] text-white sm:rounded-[2rem]">
          <div className="grid items-center lg:grid-cols-[1fr_1fr]">
            <div className="min-w-0 p-6 sm:p-10 lg:p-12">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">Personal film / 02:27</p>
              <h2 id="identity-heading" className="mt-4 text-5xl font-semibold tracking-[-0.055em] sm:text-7xl">Identity.</h2>
              <p className="mt-4 text-xl font-medium text-slate-100">My story. My ambitions.</p>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">A short film about my life, the things that shaped me, and where I want to go.</p>
              <div className="mt-3 flex flex-wrap gap-x-5">
                {["Build", "Music", "Life"].map(name => (
                  <Link key={name} href={`/${name.toLowerCase()}`} data-world={name.toLowerCase()}
                    className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline-offset-4 hover:underline">
                    {name}<ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </Link>
                ))}
              </div>
              <a href={identityReelUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center gap-2 text-sm font-medium text-slate-100 underline underline-offset-4">Watch on Instagram <ArrowUpRight className="size-4 shrink-0" aria-hidden="true" /></a>
            </div>
            <div className="min-w-0 border-t border-white/10 p-4 sm:p-6 lg:border-l lg:border-t-0 lg:p-8">
              {opened ? (
                <div className="mx-auto w-full max-w-[420px]">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-300">Instagram Reel</span>
                    <button type="button" onClick={close} className="min-h-11 rounded-lg border border-white/25 px-3 text-sm font-medium">Close film</button>
                  </div>
                  <iframe id="identity-reel" title="Identity — Deshawn Goodwyn on Instagram" src={embedUrl} className="block h-[min(780px,177vw)] w-full rounded-xl border-0 bg-white sm:h-[780px]" allow="fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                  <p className="mt-3 text-xs leading-relaxed text-slate-300">If the Reel does not load, use the Watch on Instagram link.</p>
                </div>
              ) : (
                <button ref={launch} type="button" onClick={open} aria-label="Load Identity film" className="group relative flex min-h-52 w-full flex-col items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[radial-gradient(ellipse_at_50%_35%,#36404e_0%,#1e222b_45%,#12151b_85%)] px-5 py-10 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:min-h-72">
                  <span className="flex size-16 items-center justify-center rounded-full border border-white/30 bg-white/10 transition-colors group-hover:bg-white/20"><Play className="ml-1 size-7 fill-current" aria-hidden="true" /></span>
                  <span className="mt-5 text-lg font-semibold">Watch Identity</span>
                  <span className="mt-2 text-xs text-slate-300">2:27 · Loads the Instagram player on request</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
