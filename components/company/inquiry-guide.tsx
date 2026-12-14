import Link from "next/link"
import { ArrowRight, ArrowUpRight } from "lucide-react"

interface Service { id: string; title: string; price: string; is_featured: boolean }
export function InquiryGuide({ slug, services }: { slug: string; services: Service[] }) {
  const music = slug === "wynora"
  const featured = [...services].sort((a,b) => Number(b.is_featured) - Number(a.is_featured)).slice(0, 3)
  return (
    <section aria-labelledby="inquiry-guide-heading" className="border-y border-border/70 bg-muted/20">
      <div className="mx-auto grid max-w-6xl gap-7 px-4 py-8 sm:px-6 sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] lg:items-center lg:px-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">{music ? "Booking / Start here" : "Projects / Start here"}</p>
          <h2 id="inquiry-guide-heading" className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">{music ? "What are you planning?" : "What do you need built?"}</h2>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">{music ? "Choose a service to prefill your inquiry. Share your event details and request availability." : "Choose a service to prefill your inquiry, or describe your idea for a custom quote."}</p>
          <Link href={`/${slug}#contact`} className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-medium underline underline-offset-4">Not sure yet? Send a message <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
        <div className="grid gap-2">
          {featured.map(service => <Link key={service.id} href={`/${slug}?service=${encodeURIComponent(service.title)}#contact`} className="group flex min-h-16 items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 transition-colors hover:border-foreground/50"><span className="min-w-0"><span className="block break-words font-medium">{service.title}</span>{service.price && <span className="mt-1 block text-xs text-muted-foreground">{service.price}</span>}</span><ArrowUpRight className="size-4 shrink-0 text-muted-foreground group-hover:text-foreground" aria-hidden="true" /></Link>)}
          <Link href="#services" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium">Compare all services <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </div>
    </section>
  )
}
