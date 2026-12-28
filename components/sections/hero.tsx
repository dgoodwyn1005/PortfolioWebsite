"use client"

import { graduation, availability, publicResumeUrl } from "@/lib/content/career"
import { useReducedMotion } from "@/lib/use-reduced-motion"

import Link from "next/link"

import {
  ArrowDown,
  FileText,
  ArrowUpRight,
  Code2,
  Music2,
  Camera,
} from "lucide-react"

import {
  motion,
} from "framer-motion"

import { ArrivalReveal } from "@/components/arrival-reveal"
import styles from "@/styles/worlds.module.css"

const worlds = [
  {
    icon: Code2,
    number: "01",
    name: "Build",
    kicker: "Structure",
    description:
      "Technology, products, ventures, and the ideas behind them.",
    href: "/build",
    visualClass: styles.homeBuildTile,
  },
  {
    icon: Music2,
    number: "02",
    name: "Music",
    kicker: "Presence",
    description:
      "Piano, performance, arranging, and musical creation.",
    href: "/music",
    visualClass: styles.homeMusicTile,
  },
  {
    icon: Camera,
    number: "03",
    name: "Life",
    kicker: "Motion",
    description:
      "Athletics, education, experiences, and the story in between.",
    href: "/life",
    visualClass: styles.homeLifeTile,
  },
]

interface HeroSectionProps {
  backgroundImage?: string | null
  description?: string | null
  hasSonisphere?: boolean
  resumeUrl?: string | null
}

export function HeroSection({
  backgroundImage = null,
  hasSonisphere = false,
  resumeUrl = null,
  description =
    "I build digital products, play piano, and carry the discipline of collegiate athletics into everything I do.",
}: HeroSectionProps) {
  const shouldReduceMotion =
    useReducedMotion()

  const resume = publicResumeUrl(resumeUrl)
  const transition = {
    duration:
      shouldReduceMotion
        ? 0
        : 0.8,

    ease: [
      0.22,
      1,
      0.36,
      1,
    ] as const,
  }

  return (
    <section
      aria-labelledby="home-heading"
      className="relative isolate overflow-hidden lg:min-h-[100svh]"
    >
      <ArrivalReveal />
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-20"
      >
        {backgroundImage && (
          <img
            src={backgroundImage}
            alt=""
            className="h-full w-full object-cover object-center opacity-30"
          />
        )}
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-gradient-to-b from-background/60 via-background/80 to-background"
      />

      {hasSonisphere && <div aria-hidden="true" className={styles.homeOrbit} />}
      <div className="mx-auto flex max-w-7xl flex-col px-4 pb-8 pt-24 sm:px-6 sm:pb-10 sm:pt-28 lg:min-h-[100svh] lg:px-8 lg:pb-12 lg:pt-32">
        <div className="flex flex-1 items-center">
          <div className="w-full">
            <motion.p
              initial={
                shouldReduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 16,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={
                transition
              }
              className="mb-3 text-xs font-medium uppercase tracking-[0.24em] text-muted-foreground sm:text-sm"
            >
              Build · Music · Life
            </motion.p>

            <motion.h1
              id="home-heading"
              initial={
                shouldReduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 28,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                ...transition,

                delay:
                  shouldReduceMotion
                    ? 0
                    : 0.08,
              }}
              className="max-w-6xl text-[clamp(3rem,12vw,9.5rem)] font-semibold leading-[0.82] tracking-[-0.07em] text-foreground"
            >
              <span className="block">
                Deshawn
              </span>

              <span className="block">
                Goodwyn
              </span>
            </motion.h1>

            <motion.div
              initial={
                shouldReduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 18,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                ...transition,

                delay:
                  shouldReduceMotion
                    ? 0
                    : 0.18,
              }}
              className="mt-5 max-w-2xl sm:mt-8"
            >
              <p className="text-lg font-medium leading-snug text-foreground sm:text-2xl">Software builder. Pianist. Athlete.</p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Virginia State University · <span>Expected graduation · {graduation}</span></p>
              <div className="mt-5 grid gap-2 sm:flex sm:flex-wrap">
                <a href="#work-with-me" className="inline-flex min-h-12 items-center justify-between gap-2 rounded-xl bg-foreground px-4 py-3 text-sm font-semibold text-background">Book or work with me <ArrowUpRight className="size-4" aria-hidden="true" /></a>
                <a href="#explore" className="inline-flex min-h-12 items-center justify-between gap-2 rounded-xl border border-border bg-background/70 px-4 py-3 text-sm font-medium">Explore my world <ArrowDown className="size-4" aria-hidden="true" /></a>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
                <Link href="/career" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4"><FileText className="size-4" aria-hidden="true" /> Career & résumé</Link>
                {resume && <a href={resume} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">View résumé <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{availability}</p>
              <details className="mt-1 max-w-xl text-sm text-muted-foreground"><summary className="min-h-11 cursor-pointer py-3 font-medium">More about my path</summary><p className="pb-3 leading-relaxed">{description || "I build digital products, play piano, and carry the discipline of collegiate athletics into everything I do."}</p></details>
            </motion.div>
          </div>
        </div>

        <motion.div
          initial={
            shouldReduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 24,
                }
          }
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            ...transition,

            delay:
              shouldReduceMotion
                ? 0
                : 0.35,
          }}
          id="explore"
          aria-label="Explore my world"
          className="mt-4 grid scroll-mt-24 grid-cols-3 gap-2 sm:gap-3 lg:mt-12"
        >
          {worlds.map(
            (world) => (
              <Link
                key={world.name}
                href={world.href}
                className={[
                  styles.homeWorldTile,
                  world.visualClass,
                  "group relative flex min-h-24 min-w-0 flex-col justify-between rounded-xl border border-border/70 p-3 sm:p-5",
                  "transition-colors lg:min-h-40",
                ].join(" ")}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <world.icon className="size-5 text-foreground sm:size-6" aria-hidden="true" />
                    <p className="mt-2 hidden text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground sm:block">
                      {world.kicker}
                    </p>
                  </div>

                  <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-foreground" />
                </div>

                <div className="mt-3">
                  <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-3xl">
                    {world.name}
                  </h2>

                  <p className="mt-2 hidden max-w-xs text-sm leading-relaxed text-muted-foreground sm:block">
                    {world.description}
                  </p>
                </div>
              </Link>
            ),
          )}
        </motion.div>
        {hasSonisphere && <Link href="/build/sonisphere" className="mt-3 flex min-h-16 items-center justify-between gap-3 rounded-xl border border-violet-400/40 bg-background/85 px-4 py-3"><span className="min-w-0"><span className="block font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Flagship product</span><span className="mt-1 block text-sm font-semibold sm:text-base">Sonisphere · Music, made spatial.</span></span><ArrowUpRight className="size-5 shrink-0 text-violet-500 dark:text-violet-300" aria-hidden="true"/></Link>}
      </div>
    </section>
  )
}
