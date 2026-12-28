import type { Metadata } from "next"
import Link from "next/link"
import { ArrowUpRight, ArrowLeft, FileText } from "lucide-react"
import { MobileActionBar } from "@/components/mobile-action-bar"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { getHomeSiteContent } from "@/lib/content/site"
import { getProjectsByWorld } from "@/lib/content/projects"
import { isSonisphere } from "@/components/sonisphere-spotlight"
import { graduation, availability, vsuGpa, publicResumeUrl } from "@/lib/content/career"

export const revalidate = 300
export const metadata: Metadata = {
  title: "Career & résumé",
  description: "Deshawn Goodwyn — computer science student at Virginia State University, expected graduation May 2027. Explore selected software engineering work and career availability.",
  alternates: { canonical: "/career" },
}

export default async function CareerPage() {
  const [site, projects] = await Promise.all([getHomeSiteContent(true), getProjectsByWorld("build", true)])
  const flagship = projects.find(isSonisphere)
  const resume = publicResumeUrl(site.about.resumeUrl)
  return (
    <>
      <div className="print:hidden"><Navbar logo={site.navigation.logo} linkedinUrl={site.navigation.linkedinUrl} /></div>
      <main id="main-content" className="mx-auto max-w-5xl px-4 pb-20 pt-28 sm:px-6 lg:px-8 print:max-w-none print:p-0">
        <Link href="/" className="inline-flex min-h-11 items-center gap-2 text-sm text-muted-foreground print:hidden"><ArrowLeft className="size-4" aria-hidden="true" /> Back to portfolio</Link>
        <header className="mt-8 border-b border-border pb-8 print:mt-0">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">Career profile / 2027</p>
          <h1 className="mt-4 text-[clamp(2.5rem,8vw,5.5rem)] font-semibold leading-[0.95] tracking-[-0.055em]">Deshawn Goodwyn</h1>
          <p className="mt-4 text-xl font-medium sm:text-2xl">Software developer · Computer Science</p>
          <p className="mt-4 max-w-2xl leading-relaxed text-muted-foreground">{availability}</p><p className="mt-2 text-sm text-muted-foreground">Richmond, Virginia · Open to international relocation · Flexible work arrangements</p>
          <div className="mt-6 flex flex-wrap gap-3 print:hidden">
            {resume && <a href={resume} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background"><FileText className="size-4" aria-hidden="true" /> View résumé <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
            <Link href="/#contact" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium">Career inquiries <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
            {site.navigation.linkedinUrl && <a href={site.navigation.linkedinUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium">LinkedIn <ArrowUpRight className="size-4" aria-hidden="true" /></a>}
          </div>
          {!resume && <p className="mt-4 text-sm text-muted-foreground print:hidden">Contact me for my current résumé.</p>}
        </header>
        <section className="grid gap-4 border-b border-border py-8 sm:grid-cols-[1fr_2fr] print:break-inside-avoid">
          <h2 className="text-lg font-semibold">Education</h2>
          <div><p className="font-medium">Virginia State University</p><p className="mt-1 text-muted-foreground">B.S. in Computer Science · Expected graduation {graduation} · VSU GPA {vsuGpa}/4.0</p>{flagship && <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Senior project: continued development and evaluation of Sonisphere, a real-time audiovisual experience platform.</p>}<p className="mt-3 text-sm text-muted-foreground">Previous study: American University (2022–2023, Dean’s List) and Gardner-Webb University (2023–2025).</p><p className="mt-2 text-sm text-muted-foreground">Certificate of Outstanding Academic Achievement · April 2026</p></div>
        </section>
        <section className="border-b border-border py-8 print:break-inside-avoid"><h2 className="text-xl font-semibold">Engineering experience</h2><h3 className="mt-4 font-medium">Founder &amp; Software Developer · Wyntech</h3><p className="mt-1 text-sm text-muted-foreground">January 2025 – Present · Independent freelance studio</p><p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">Develop websites, digital products and automation solutions, with responsibilities spanning product design, requirements, systems management, integrations and technical support.</p><Link href="/wyntech" className="mt-3 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Explore Wyntech <ArrowUpRight className="size-4" aria-hidden="true" /></Link></section>
        <section className="border-b border-border py-8">
          <h2 className="text-xl font-semibold tracking-tight">Selected engineering work</h2>
          {flagship && <article className="mt-5 rounded-xl border border-border p-5 print:break-inside-avoid"><h3 className="text-lg font-semibold">{flagship.title}</h3><p className="mt-2 leading-relaxed text-muted-foreground">Sole creator and primary developer of a browser-first music experience platform combining real-time audio interpretation, versioned 3D worlds and shareable experiences. Public launch: October 16, 2026. The engineering case study covers the design constraints, alternatives, implementation and verification.</p><div className="mt-4 flex flex-wrap gap-4"><Link href="/build/sonisphere#engineering" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Engineering case study <ArrowUpRight className="size-4" aria-hidden="true" /></Link><a href="https://www.sonisphere.dev/try" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Live product <ArrowUpRight className="size-4" aria-hidden="true" /></a></div></article>}
          {projects.filter(p => !isSonisphere(p)).map(project => <article key={project.id} className="border-b border-border/60 py-5 last:border-b-0 print:break-inside-avoid"><h3 className="font-semibold">{project.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{project.description}</p>{project.tech?.length ? <p className="mt-2 text-xs text-muted-foreground">{project.tech.join(" · ")}</p> : null}</article>)}
          <article className="border-b border-border/60 py-5 print:break-inside-avoid"><h3 className="font-semibold">Personal portfolio &amp; business platform</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">A full-stack personal and business hub with database-driven content, service inquiries, administrative workflows, résumé management and payment integrations. Built and maintained with AI-assisted development tools.</p><p className="mt-2 text-xs text-muted-foreground">Next.js · TypeScript · Supabase · PostgreSQL · Vercel</p></article>
          <Link href="/build" className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4 print:hidden">Explore all published work <ArrowUpRight className="size-4" aria-hidden="true" /></Link>
        </section>
        <section className="py-8 print:break-inside-avoid"><h2 className="text-xl font-semibold">Technical focus</h2><p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">Python, React, HTML/CSS, Supabase/PostgreSQL, Three.js/React Three Fiber, Git and Vercel are my strongest technical areas. I also have working knowledge of JavaScript, TypeScript, Java, SQL, Next.js, REST APIs, Tailwind CSS, Web Audio and CI/CD. I use AI-assisted development alongside design, systems management and analysis.</p><h2 className="mt-8 text-xl font-semibold">Leadership &amp; athletics</h2><p className="mt-3 max-w-3xl leading-relaxed text-muted-foreground">NCAA Division I and II collegiate basketball experience at American University, Gardner-Webb and Virginia State University (2022–2026). Two Virginia high school record-book seasons with 107 and 105 three-pointers. Systems thinking, adaptability and attention to detail guide my work.</p><p className="mt-5 text-sm">Portfolio: <a href="https://www.deshawngoodwyn.com" className="underline underline-offset-4">deshawngoodwyn.com</a></p></section>
      </main>
      <div className="print:hidden"><Footer /><MobileActionBar primary={{ href: "/#contact", label: "Career inquiry" }} secondary={{ href: "/build", label: "Work" }} /></div>
    </>
  )
}
