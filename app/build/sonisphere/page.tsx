import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, AudioLines, Orbit, SlidersHorizontal, Share2, MonitorPlay, Layers3 } from "lucide-react"
import { MobileActionBar } from "@/components/mobile-action-bar"
import { MobileWorldLinks } from "@/components/mobile-world-links"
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

const decisions = [
  { title: "Separate musical evidence from visual interpretation", challenge: "Directly mapping FFT energy to geometry made it hard for multiple render systems to agree on what the music was doing. A sustained chord and a fast, quiet passage should not produce the same motion just because their levels are similar.", decision: "Use shared musical features and passage-level estimates, then let presets interpret them. Keep listener gains separate from neutral analysis; estimate intensity and motion independently.", tradeoff: "Smoothing and temporal context can delay reactions, while short windows can make estimates unstable. Heuristic tonal and structural estimates must retain uncertainty rather than claim exact transcription.", result: "Multiple visual systems consume the same interpretation, and users can adjust visual response without changing the underlying musical classification." },
  { title: "Generate worlds that remain reproducible", challenge: "Procedural variety is useful only if a saved visual composition can be reconstructed after sharing it or upgrading the generator.", decision: "Persist the seed, generator version and authored recipe; separate deterministic world composition from real-time musical response.", tradeoff: "Versioned reconstruction creates a compatibility burden. The same starting recipe does not guarantee identical animation at every moment or on every device.", result: "New worlds and seed variations are distinct operations. Saved Experiences can retain a visual identity while new generator versions evolve independently." },
  { title: "Keep playback state coherent through rapid changes", challenge: "Track switches, crossfades and live-input transitions can leave stale load operations or old musical evidence driving a new source.", decision: "Centralize playback ownership, use load generations to reject stale work, and reset source-scoped analysis when the transport changes.", tradeoff: "Explicit lifecycle boundaries require more state coordination. Resetting analysis can briefly reduce continuity after a source change.", result: "The playback architecture has a clear authority and a mechanism for preventing older asynchronous work from replacing the latest selection." },
  { title: "Balance an immersive stage with browser constraints", challenge: "A full 3D experience must coexist with device limits, autoplay restrictions, mobile usability and the need for a lightweight public portfolio.", decision: "Use local audio processing and a shared rendering engine across product surfaces. The portfolio loads a restricted, lighter embed only on demand and removes it when it leaves the viewport.", tradeoff: "The embedded stage deliberately omits advanced controls and input modes. Lower rendering complexity trades visual fidelity for reduced work; actual performance varies by hardware.", result: "Visitors can explore the real renderer without a sign-in or automatic audio. The full product remains available for advanced workflows." },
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
      <main id="main-content" data-portfolio="sonisphere">
        <section className={styles.sonisphereHero + " relative overflow-hidden border-b border-white/10 bg-[#080a13] text-white"}>
          <div className="mx-auto max-w-7xl px-4 pb-10 pt-24 sm:px-6 sm:pb-20 lg:px-8 lg:pt-32">
            <Link href="/build" className="inline-flex min-h-11 items-center gap-2 text-sm text-slate-300 hover:text-white"><ArrowLeft className="size-4" aria-hidden="true" /> Back to Build</Link>
            <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.6fr)] lg:items-end">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-violet-300">Flagship / Software × Music</p>
                <h1 className="mt-3 text-[clamp(2.65rem,10.5vw,8.5rem)] font-semibold leading-[0.86] tracking-[-0.07em]">Sonisphere<span className="text-violet-300">.</span></h1>
              </div>
              <div className="pb-2">
                <p className="text-3xl font-medium tracking-tight sm:text-4xl">Music, made spatial.</p>
                <p className="mt-4 max-w-xl leading-relaxed text-slate-300">Not just a visualizer. A browser-first platform for interpreting music, composing living 3D worlds, and sharing the experience.</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href="#experience" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-violet-200 px-5 py-3 text-sm font-semibold text-slate-950 hover:bg-white">Experience it <ArrowDown className="size-4" aria-hidden="true" /></a>
                  <a href="#engineering" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-violet-300/50 px-5 py-3 text-sm font-medium hover:bg-white/10">Engineering case study <ArrowDown className="size-4" aria-hidden="true" /></a>
                  <a data-portfolio-event="sonisphere_product_visit" href="https://www.sonisphere.dev/try" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-medium hover:bg-white/10">Full product <ArrowUpRight className="size-4" aria-hidden="true" /></a>
                </div>
              </div>
            </div>
            <div id="experience" className="mt-6 scroll-mt-24 overflow-hidden rounded-2xl border border-white/20 bg-black shadow-2xl sm:mt-14">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-violet-200"><span className="size-2 rounded-full bg-violet-300" aria-hidden="true" /> Interactive stage</div>
                <span className="text-xs text-slate-300">Real Sonisphere renderer · Sound is opt-in</span>
              </div>
              <SonisphereEmbed imageUrl={project.image_url} immersive />
              <div className="grid gap-3 border-t border-white/10 p-4 text-xs leading-relaxed text-slate-300 sm:grid-cols-3 sm:p-6">
                {["01 / Load the live demo", "02 / Choose Play demo inside the stage", "03 / Generate a new world or go fullscreen"].map(step => <p key={step}>{step}</p>)}
              </div>
            </div>
            <p className="mt-4 text-xs text-slate-400">The stage loads only when requested. The embedded session closes when you leave its viewport. No microphone or sign-in required.</p>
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

        <section id="engineering" className="scroll-mt-24 border-b border-border/70 py-16 sm:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
              <div><p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Engineering case study</p><h2 className="mt-4 text-4xl font-medium tracking-[-0.05em] sm:text-6xl">From sound<br />to space.</h2></div>
              <div className="self-end"><p className="text-lg leading-relaxed text-muted-foreground">Sonisphere grew out of conversations with my older brother about ways to interpret sound visually. Development began in June 2026, and the product launched publicly on October 16, 2026. It started with an audio-reactive sphere. The challenge was to move beyond matching volume to motion: how can a visual world respond to the character and structure of music, remain expressive, and be reconstructed later?</p><p className="mt-4 text-sm leading-relaxed text-muted-foreground">I created Sonisphere and continue to develop it as my Virginia State University computer science senior project. The case study examines engineering decisions and their observable consequences rather than requiring access to the private repository.</p></div>
            </div>
            <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-border bg-border sm:grid-cols-2 xl:grid-cols-4">
              {pipeline.map(({icon: Icon, title, detail}, index) => <li key={title} className="min-w-0 bg-card p-6 sm:p-8"><div className="flex items-center justify-between"><Icon className="size-6 text-violet-500 dark:text-violet-300" aria-hidden="true" /><span className="font-mono text-xs text-muted-foreground">0{index+1}</span></div><h3 className="mt-8 text-xl font-medium">{title}</h3><p className="mt-3 text-sm leading-relaxed text-muted-foreground">{detail}</p></li>)}
            </ol>
            <div className="mt-14">
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Architecture / Decision records</p>
              <h3 className="mt-3 text-3xl font-medium tracking-tight">The hard decisions.</h3>
              <div className="mt-6 grid gap-4 lg:grid-cols-2">
                {decisions.map((item, index) => <article key={item.title} className="min-w-0 rounded-2xl border border-border bg-card p-5 sm:p-7">
                  <p className="font-mono text-xs uppercase tracking-widest text-violet-600 dark:text-violet-300">Decision / 0{index + 1}</p>
                  <h4 className="mt-3 text-2xl font-medium tracking-tight">{item.title}</h4>
                  <dl className="mt-6 space-y-5 text-sm leading-relaxed">{([["Challenge", item.challenge], ["Chosen approach", item.decision], ["Tradeoff", item.tradeoff], ["Implementation outcome", item.result]] as const).map(([label, value]) => <div key={label}><dt className="font-semibold">{label}</dt><dd className="mt-1 text-muted-foreground">{value}</dd></div>)}</dl>
                </article>)}
              </div>
            </div>
            <section aria-labelledby="verification-heading" className="mt-10 rounded-2xl border border-border bg-muted/20 p-5 sm:p-8">
              <p className="font-mono text-xs uppercase tracking-widest text-muted-foreground">Verification / December 2026</p>
              <h3 id="verification-heading" className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">What the results actually show.</h3>
              <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">A documented internal offline replay compared the first minute of two demo tracks at 30, 60 and 120 simulated frames per second using approximate FFT measurements. For one track, the time classified as Maximal Kinetic stayed at 4.2% at all three rates; Atmospheric varied between 2.2% and 5.8%.</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {[["30 / 60 / 120", "Simulated frame rates"], ["4.2%", "Maximal Kinetic at each rate"], ["2.2–5.8%", "Atmospheric range"]].map(([value,label]) => <div key={label} className="rounded-xl border border-border bg-card p-4"><p className="text-2xl font-semibold tabular-nums tracking-tight">{value}</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">{label}</p></div>)}
              </div>
              <p className="mt-5 text-sm leading-relaxed text-muted-foreground">This is evidence of consistency for one classification under replay conditions, not proof of musical accuracy, live GPU performance or user satisfaction. Independent listener labels, more recordings and physical-device testing remain necessary. The senior project continues that evaluation.</p>
              <div className="mt-6 border-t border-border pt-5"><h4 className="font-semibold">Explore the implemented result</h4><p className="mt-2 text-sm text-muted-foreground">Load the public stage, start playback and generate a new world to see the live product. The public documentation explains the supported workflows and their boundaries.</p><div className="mt-4 flex flex-wrap gap-4"><a href="#experience" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Return to the live stage <ArrowUpRight className="size-4" aria-hidden="true" /></a><a href="https://www.sonisphere.dev/docs" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Public product documentation <ArrowUpRight className="size-4" aria-hidden="true" /></a></div></div>
            </section>
            <div className="mt-8 flex flex-wrap gap-2">{Array.from(new Set(["Web Audio", "Three.js", "React Three Fiber", "GLSL", "TypeScript", ...(project.tech ?? []).filter(t => !["React-Three-Fiber", "Shaders"].includes(t))])).map(t => <span key={t} className="rounded-full border border-border px-3 py-1.5 font-mono text-xs text-muted-foreground">{t}</span>)}</div>
            <Link href="/career" className="mt-6 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Creator’s career profile <ArrowRight className="size-4" aria-hidden="true" /></Link>
          </div>
        </section>

        <section className="py-16 sm:py-24"><div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"><div className="rounded-2xl bg-[#101322] p-6 text-white sm:p-12"><p className="font-mono text-xs uppercase tracking-widest text-violet-300">Built by Deshawn Goodwyn</p><h2 className="mt-4 max-w-3xl text-3xl font-medium tracking-tight sm:text-5xl">Two worlds. One product.</h2><p className="mt-4 max-w-xl leading-relaxed text-slate-300">Sonisphere connects my work as a software builder with my life as a musician. Explore either side of that story, or talk to me about building something of your own.</p><div className="mt-7 flex flex-wrap gap-3"><Link href="/music" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-5 text-sm font-medium">Explore Music <ArrowRight className="size-4" aria-hidden="true" /></Link><Link href="/wyntech#contact" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-slate-950">Start a project <ArrowUpRight className="size-4" aria-hidden="true" /></Link></div></div></div></section>
        <MobileWorldLinks current="/build" />
      </main>
      <Footer />
      <MobileActionBar tone="sonisphere" primary={{ href: "#experience", label: "Try the demo" }} secondary={{ href: "#engineering", label: "Case study" }} />
    </>
  )
}
