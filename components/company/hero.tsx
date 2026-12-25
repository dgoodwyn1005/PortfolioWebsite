"use client"

import { useReducedMotion } from "@/lib/use-reduced-motion"
import { motion } from "framer-motion"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"

interface Company {
  name: string
  slug?: string
  tagline: string
  hero_title: string
  hero_subtitle: string
  primary_color: string
  logo_url?: string
  hero_background_image?: string | null
}

export function CompanyHero({ company }: { company: Company }) {
  const reduceMotion = useReducedMotion()
  const hasImage = Boolean(company.hero_background_image)
  return (
    <section 
      className="sm:min-h-[75svh] lg:min-h-[82svh] flex items-center justify-center relative overflow-hidden bg-cover bg-center"
      style={{
        backgroundImage: company.hero_background_image 
          ? `url('${company.hero_background_image}')` 
          : 'none',
        backgroundColor: !company.hero_background_image ? 'var(--background)' : 'transparent'
      }}
    >
      {/* Dark Overlay (only visible if an image exists) */}
      {company.hero_background_image && (
        <div className="absolute inset-0 bg-black/60 z-0" />
      )}

      {/* Background gradient (Keep this for extra branding) */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          background: `radial-gradient(circle at 30% 50%, ${company.primary_color}40 0%, transparent 50%)`,
        }}
      />

      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-8 pt-24 sm:py-28 relative z-10">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center"
        >
          {company.logo_url && (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="mb-4 sm:mb-8"
            >
              <img 
                src={company.logo_url} 
                alt={company.name} 
                className="h-16 max-w-full object-contain sm:h-32 md:h-40 lg:h-48 w-auto mx-auto"
              />
            </motion.div>
          )}

          <motion.p
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-sm uppercase tracking-widest mb-4"
            style={{ color: hasImage ? "#ffffff" : company.primary_color }}
          >
            {company.tagline}
          </motion.p>

          <motion.h1
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold mb-4 text-balance ${hasImage ? "text-white" : "text-foreground"}`}
          >
            {company.slug === "wynora" && company.hero_title?.trim().toLowerCase() === "music that heals" ? "Live piano for your occasion." : company.hero_title}
          </motion.h1>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className={`text-base md:text-xl max-w-2xl mx-auto mb-5 text-pretty ${hasImage ? "text-white/85" : "text-muted-foreground"}`}
          >
            {company.hero_subtitle}
          </motion.p>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-2 sm:gap-4 justify-center"
          >
            <Button size="lg" className={hasImage ? "min-h-12 bg-white text-slate-950 hover:bg-white/90" : "min-h-12 bg-foreground text-background"} asChild>
              <a href="#contact">
                {company.slug === "wynora" ? "Request a booking" : "Start a project"}
                <ArrowRight className="ml-2 h-4 w-4" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="min-h-12" asChild>
              <a href="#services">View Services</a>
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  )
}
