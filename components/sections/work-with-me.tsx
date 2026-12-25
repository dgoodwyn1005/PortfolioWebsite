import Link from "next/link"
import { ArrowUpRight, Music2, Code2, FileText } from "lucide-react"

export function WorkWithMe() {
  const choices = [
    { title: "Book piano & music", text: "Live piano, events, accompaniment and recording.", href: "/wynora#contact", more: "/wynora", moreLabel: "Services & pricing", icon: Music2, tone: "text-amber-600 dark:text-amber-300" },
    { title: "Hire Wyntech", text: "Websites, applications, automation and custom software.", href: "/wyntech#contact", more: "/wyntech", moreLabel: "Explore the studio", icon: Code2, tone: "text-sky-600 dark:text-sky-300" },
    { title: "Career & résumé", text: "Software engineering · Expected graduation May 2027.", href: "/career", more: "/#contact", moreLabel: "General inquiry", icon: FileText, tone: "text-foreground" },
  ]
  return <section id="work-with-me" aria-labelledby="work-with-me-heading" className="scroll-mt-20 border-y border-border bg-muted/15 px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
    <div className="mx-auto max-w-7xl">
      <p className="font-mono text-[10px] uppercase tracking-[.2em] text-muted-foreground">Let's connect</p>
      <h2 id="work-with-me-heading" className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">What brings you here?</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">Explore first or go directly to an inquiry. No commitment required.</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">{choices.map(({title,text,href,more,moreLabel,icon:Icon,tone}) => <article key={title} className="flex min-w-0 flex-col rounded-2xl border border-border bg-card p-4 sm:p-6"><Icon className={`size-6 ${tone}`} aria-hidden="true"/><h3 className="mt-3 text-lg font-semibold">{title}</h3><p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{text}</p><Link href={href} className="mt-4 flex min-h-12 items-center justify-between gap-2 rounded-xl bg-foreground px-4 text-sm font-medium text-background">{title}<ArrowUpRight className="size-4 shrink-0" aria-hidden="true"/></Link><Link href={more} className="mt-1 inline-flex min-h-11 items-center text-sm underline underline-offset-4">{moreLabel}</Link></article>)}</div>
    </div>
  </section>
}
