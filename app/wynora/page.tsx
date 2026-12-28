import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { MobileActionBar } from "@/components/mobile-action-bar"
import { MobileWorldLinks } from "@/components/mobile-world-links"
import { CompanyNavbar } from "@/components/company/navbar"
import { InquiryGuide } from "@/components/company/inquiry-guide"
import { CompanyHero } from "@/components/company/hero"
import { CompanyAbout } from "@/components/company/about"
import { CompanyServices } from "@/components/company/services"
import { CompanyPortfolio } from "@/components/company/portfolio"
import { CompanyTestimonials } from "@/components/company/testimonials"
import { CompanyContact } from "@/components/company/contact"
import { CompanyFooter } from "@/components/company/footer"

import { MusicSection } from "@/components/company/music-section"
import { SilentPianist } from "@/components/company/silent-pianist"
import { AudioSamples } from "@/components/company/audio-samples"
import { BookingSection } from "@/components/company/booking-section"
import { DigitalProducts } from "@/components/company/digital-products"

import { VideoShowcase } from "@/components/sections/video-showcase"

import {
  getCompanyPageData,
  getWynoraMediaData,
} from "@/lib/content/companies"

const title = "Wynora | Live Pianist, Performance & Music Services"
const description =
  "Live piano for weddings, church services, private events, accompaniment, recordings, and arrangements through Wynora by Deshawn Goodwyn."

export const revalidate = 300

export const metadata: Metadata = {
  title: {
    absolute: title,
  },

  description,

  alternates: {
    canonical: "/wynora",
  },

  openGraph: {
    title,
    description,
    url: "/wynora",
    type: "website",
    images: [
      {
        url: "/og-wynora.jpg",
        width: 1200,
        height: 630,
        alt: "Wynora — Live Pianist, Performance & Music Services",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-wynora.jpg"],
  },
}

export default async function WynoraPage() {
  const companyData =
    await getCompanyPageData(
      "wynora",
      true,
    )

  if (!companyData) {
    notFound()
  }

  const {
    company,
    services,
    portfolio,
    testimonials,
    faqs,
  } = companyData

  const {
    audioClips,
    silentPianistVideos,
    audioSamples,
    musicVideos,
  } = await getWynoraMediaData(
    company.id,
    true,
  )

  return (
    <>
      <CompanyNavbar company={company} hasPortfolio={portfolio.length > 0} hasTestimonials={testimonials.length > 0} />

      <main
        id="main-content"
        className="min-h-screen"
      >
        {/* Atmosphere + promise */}
        <CompanyHero
          company={company}
        />

        <section aria-label="Performance experience" className="border-b border-border/60 py-5">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:px-6 lg:px-8">
            <div className="rounded-xl border border-border/60 p-4"><p className="text-3xl font-semibold tracking-tight">250+</p><p className="mt-1 text-sm text-muted-foreground">Performances</p></div>
            <div className="rounded-xl border border-border/60 p-4"><p className="text-3xl font-semibold tracking-tight">200+</p><p className="mt-1 text-sm text-muted-foreground">Chord charts</p></div>
          </div>
        </section>
        <InquiryGuide slug={company.slug} services={services} />

        {/* Let them hear you before selling */}
        {audioSamples.length >
          0 && (
          <AudioSamples
            samples={audioSamples}
          />
        )}

        {/* What can they hire you for? */}
        <CompanyServices
          company={company}
          services={services}
        />

        {/* Performance proof */}
        {silentPianistVideos.length >
          0 && (
          <SilentPianist
            videos={
              silentPianistVideos
            }
          />
        )}

        {/* More selective media */}
        {musicVideos.length >
          0 && (
          <VideoShowcase
            videos={musicVideos}
          />
        )}

        {/* Projects / professional work */}
        {portfolio.length > 0 && (
          <CompanyPortfolio
            company={company}
            portfolio={portfolio}
          />
        )}

        {/* Social proof */}
        {testimonials.length >
          0 && (
          <CompanyTestimonials
            company={company}
            testimonials={
              testimonials
            }
          />
        )}

        {/* The person behind the work */}
        <CompanyAbout
          company={company}
        />

        {/* Main conversion */}
        <BookingSection
          companyName={
            company.name
          }
          primaryColor={
            company.primary_color
          }
          schedulingUrl={
            company.scheduling_url
          }
        />

        {/* Deeper listening */}
        {audioClips.length > 0 && (
          <MusicSection
            clips={audioClips}
            companyName={
              company.name
            }
          />
        )}

        {/* Secondary revenue stream */}
        <DigitalProducts
          companyId={company.id}
          primaryColor={
            company.primary_color
          }
        />

        {/* Questions / custom inquiry */}
        <CompanyContact
          company={company}
          faqs={faqs}
        />
        <MobileWorldLinks current="/music" />
      </main>

      <CompanyFooter
        company={company}
      />
      <MobileActionBar tone="music" primary={{ href: "#contact", label: "Request booking" }} secondary={{ href: "#services", label: "Services" }} />
    </>
  )
}
