import Link from "next/link"
import { ArrowUpRight, Code2, Music2, Camera } from "lucide-react"

const worlds = [
  { name: "Build", href: "/build", icon: Code2, detail: "Software & products", tone: "text-sky-500 dark:text-sky-300" },
  { name: "Music", href: "/music", icon: Music2, detail: "Piano & performance", tone: "text-amber-600 dark:text-amber-300" },
  { name: "Life", href: "/life", icon: Camera, detail: "Life beyond the work", tone: "text-emerald-600 dark:text-emerald-300" },
]
export function MobileWorldLinks({ current }: { current?: string }) {
  return <section aria-label="Explore other worlds" className="border-t border-border px-4 py-8 lg:hidden">
    <div className="mx-auto max-w-lg">
      <h2 className="text-lg font-semibold tracking-tight">Keep exploring</h2>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {worlds.filter(world => world.href !== current).map(({name,href,icon: Icon,detail,tone}) => <Link key={name} href={href} className="flex min-h-24 min-w-0 flex-col justify-between rounded-xl border border-border bg-card p-3"><Icon className={`size-5 ${tone}`} aria-hidden="true"/><span className="mt-2 text-sm font-medium">{name}</span><span className="text-[10px] leading-snug text-muted-foreground">{detail}</span></Link>)}
        {current && <Link href="/#work-with-me" className="flex min-h-24 min-w-0 flex-col justify-between rounded-xl border border-border bg-card p-3"><ArrowUpRight className="size-5" aria-hidden="true"/><span className="mt-2 text-sm font-medium">Work with me</span><span className="text-[10px] leading-snug text-muted-foreground">Choose an inquiry</span></Link>}
      </div>
    </div>
  </section>
}
