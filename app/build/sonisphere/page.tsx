import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Orbit, SlidersHorizontal, Share2, MonitorPlay, Layers3 } from "lucide-react"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { SonisphereEmbed } from "@/components/sonisphere-embed"
import { isSonisphere } from "@/components/sonisphere-spotlight"
import { getProjectsByWorld } from "@/lib/content/projects"
import { getHomeSiteContent } from "@/lib/content/site"
import styles from "@/styles/worlds.module.css"

export const revalidate = 300
const title = "Sonisphere — Music, made spatial"
const description = "Explore the live Sonisphere visualizer and the engineering behind a browser-first music experience platform by Deshawn Goodwyn."
export const metadata: Metadata = {
  title, description, alternates: { canonical: "/build/sonisphere" },
  openGraph: { title, description, url: "/build/sonisphere", type: "website", images: [{ url: "/share/sonisphere", width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: ["/share/sonisphere"] },
}

const pipeline = [
  { icon: AudioLines, title: "Listen", detail: "Web Audio turns the signal into musical evidence: transients, frequency energy, tonal movement and changes over time." },
  { icon: SlidersHorizontal, title: "Interpret", detail: "Micro, spectral, tonal, passage and structural signals inform an authored preset. The analyzer describes the music; the preset decides how to express it." },
  { icon: Orbit, title: "Compose", detail: "A seeded, versioned world recipe defines the sphere, surrounding geometry, camera, light and particles. The music shapes their behavior." },
  { icon: Share2, title: "Preserve", detail: "A saved Experience can retain the visual interpretation, generator provenance and rights-aware audio references, with creator-controlled visibility." },
]

const paths = [
  { icon: Orbit, title: "Explore the demo", copy: "Listen to a built-in track and generate a different world without creating an account.", href: "#experience", label: "Enter the stage", external: false },
  { icon: MonitorPlay, title: "Make it yours", copy: "Open the full product for its listening, shaping, capture and performance workflows. Some features require an account or plan.", href: "https://www.sonisphere.dev/try", label: "Open Sonisphere", external: true },
  { icon: Layers3, title: "Understand the system", copy: "Read the public product documentation and explore the concepts behind presets, worlds and Experiences.", href: "https://www.sonisphere.dev/docs", label: "Read the docs", external: true },
]

export default async function SonispherePage() {
  const [projects, site] = await Promise.all([getProjectsByWorld("build", true), getHomeSiteContent(true)])
  const project = projects.find(isSonisphere)
  if (!project) notFound()

  return (
    <>
      <Navbar logo={site.navigation.logo} linkedinUrl={site.navigation.linkedinUrl} />
      <main id="main-content">
        <section className={styles.sonisphereHero + " relative overflow-hidden border-b border-white/10 bg-[#080a13] text-white"}>
          <div className="mx-auto max-w-7xl px-4 pb-14 pt-28 sm:px-6 sm:pb-20 lg:px-8 lg:pt-32">
            <Link href="/build" className="inline-flex min-h-11 items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft className="size-4" aria-hidden="true" /> Back to Build</Link>
            <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)] lg:items-end">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-violet-300">Flagship / Software × Music</p>
                <h1 className="mt-5 text-[clamp(3.2rem,11vw,9rem)] font-semibold leading-[0.86] tracking-[-0.07em]">Sonisphere<span className="block text-violet-300">.</span></h1>
              </div>
              <div className="pb-2">
                <p className="text-3xl font-medium tracking-tight sm:text-4xl">Music, made spatial.</p>
                <p className="mt-4 max-w-xl leading-relaxed text-slate-300">Not just a visualizer. A browser-first platform for interpreting music, composing living 3D worlds, and sharing the experience.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href="#experience" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-violet-200 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-white">Experience it <ArrowDown className="size-4" aria-hidden="true" /></a>
                  <a data-portfolio-event="sonisphere_product_visit" href="https://www.sonisphere.dev/try" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-medium hover:bg-white/10">Full product <ArrowUpRight className="size-4" aria-hidden="true" /></a>
                </div>
              </div>
            </div>
            <div id="experience" className="mt-10 scroll-mt-24 overflow-hidden rounded-2xl border border-white/20 bg-black shadow-2xl sm:mt-14">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-violet-200"><span className="size-2 rounded-full bg-violet-300" aria-hidden="true" /> Interactive stage</div>
                <span className="text-xs text-slate-300">Real Sonisphere renderer · Sound is opt-in</span>
              </div>
              <SonisphereEmbed imageUrl={project.image_url} immersive />
              <div className="grid gap-3 border-t border-white/10 p-4 text-xs leading-relaxed text-slate-300 sm:grid-cols-3 sm:p-6">
                {["01 / Load the live demo", "02 / Choose Play demo inside the stage", "03 / Generate a new world or go fullscreen"].map(step => <p key={step}>{step}</p>)}
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400">The stage loads only when requested. Audio and rendering stop when you close it or leave its viewport. No microphone or sign-in required.</p>
          </div>
        </section>

        <section className="border-b border-border/70 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Three ways in</p>
            <h2 className="mt-3 text-3xl font-medium tracking-tight sm:text-5xl">Listen. Create. Explore.</h2>
            <div className="mt-9 grid gap-4 md:grid-cols-3">
              {paths.map(({icon: Icon, title, copy, href, label, external}) => (
                <a key={title} href={href} target={external ? "_blank" : undefined} rel={external ? "noopener noreferrer" : undefined} data-portfolio-event={href.endsWith("/try") ? "sonisphere_product_visit" : undefined} className="group flex min-w-0 flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-violet-400/70 sm:p-8">
                  <Icon className="size-7 text-violet-500 dark:text-violet-300" aria-hidden="true" />
                  <h3 className="mt-7 text-xl font-medium">{title}</h3><p className="mt-3 flex-1 text-sm leading-relaxed text-muted-foreground">{copy}</p>
                  <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium">{label} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden="true" /></span>
                </a>
              ))}
            </div>
          </div>
        </section>

        <section id="engineering" className="border-b border-border/70 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
              <div><p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Engineering case study</p><h2 className="mt-4 text-4xl font-medium tracking-[-0.05em] sm:text-6xl">From sound<br />to space.</h2></div>
              <div className="self-end"><p className="text-lg leading-relaxed text-muted-foreground">Sonisphere started with an audio-reactive sphere. The challenge was to move beyond matching volume to motion: how can a visual world respond to the character and structure of music, remain expressive, and be reconstructed later?</p><p className="mt-4 text-sm leading-relaxed text-muted-foreground">The architecture separates musical analysis, authored interpretation, deterministic world generation and rendering. Each layer can evolve without making the others inseparable.</p></div>
            </div>
            <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
              {pipeline.map(({icon: Icon, title, detail}, index) => <li key={title} className="min-w-0 bg-card p-6 sm:p-8"><div className="flex items-center justify-between"><Icon className="size-6 text-violet-500 dark:text-violet-300" aria-hidden="true" /><span className="font-mono text-xs text-muted-foreground">0{index+1}</span></div><h3 className="mt-8 text-xl font-medium">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{detail}</p></li>)}
            </ol>
            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              <article className="rounded-2xl border border-border p-6 sm:p-8"><p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Design decision / 01</p><h3 className="mt-4 text-2xl font-medium tracking-tight">Variation without losing identity.</h3><p className="mt-3 leading-relaxed text-muted-foreground">A seed and generator version preserve the generated starting world. Presets control the interpretation, so a different musical input can change motion without erasing the visual composition.</p></article>
              <article className="rounded-2xl border border-border p-6 sm:p-8"><p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Design decision / 02</p><h3 className="mt-4 text-2xl font-medium tracking-tight">A stage, not a dashboard.</h3><p className="mt-3 leading-relaxed text-muted-foreground">The renderer remains the focus. The embedded surface uses a lighter rendering configuration and explicit playback; the full product provides deeper controls, capture and presentation modes.</p></article>
            </div>
            <div className="mt-8 flex flex-wrap gap-2">{Array.from(new Set(["Web Audio", "Three.js", "React Three Fiber", "GLSL", "TypeScript", ...(project.tech ?? []).filter(t => !["React-Three-Fiber", "Shaders"].includes(t))])).map(t => <span key={t} className="rounded-full border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground">{t}</span>)}</div>
            {project.github_url && <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Explore the source <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
          </div>
        </section>

        <section className="py-16 sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="rounded-2xl bg-[#101322] p-6 text-white sm:p-12"><p className="font-mono text-xs uppercase tracking-widest text-violet-300">Built by Deshawn Goodwyn</p><h2 className="mt-4 max-w-3xl text-3xl font-medium tracking-tight sm:text-5xl">Two worlds. One product.</h2><p className="mt-4 max-w-xl leading-relaxed text-slate-300">Sonisphere connects my work as a software builder with my life as a musician. Explore either side of that story, or talk to me about building something of your own.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/music" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-medium">Explore Music <ArrowRight className="size-4" aria-hidden="true" /></Link><Link href="/wyntech#contact" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-slate-950">Start a project <ArrowUpRight className="size-4" aria-hidden="true" /></Link></div></div></div></section>
      </main>
      <Footer />
    </>
  )
}
