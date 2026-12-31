import type { Metadata } from "next"

import { MobileActionBar } from "@/components/mobile-action-bar"
import { IdentityFilm } from "@/components/identity-film"
import { WorkWithMe } from "@/components/sections/work-with-me"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"

import { isSonisphere } from "@/components/sonisphere-spotlight"
import { HeroSection } from "@/components/sections/hero"
import { AboutSection } from "@/components/sections/about"
import { ProjectsSection } from "@/components/sections/projects"
import { PhotoGallerySection } from "@/components/sections/photo-gallery"
import { VideoShowcase } from "@/components/sections/video-showcase"
import { ContactSection } from "@/components/sections/contact"

import {
  getHomePageData,
} from "@/lib/content/home"

// Refresh public content after database recovery without a full redeploy.
// Requests after this interval can trigger static regeneration.
export const revalidate = 300

const homeDescription =
  "Deshawn Goodwyn's official website — exploring technology, music, athletics, and the work connecting them."

export const metadata: Metadata = {
  title: {
    absolute:
      "Deshawn Goodwyn | Build · Music · Life",
  },

  description: homeDescription,

  alternates: {
    canonical: "/",
  },
}

export default async function Home() {
  const {
    navigation,
    hero,
    projects,
    about,
    videos,
    photos,
    contact,
  } = await getHomePageData()

  return (
    <>
      <Navbar
        logo={navigation.logo}
        linkedinUrl={
          navigation.linkedinUrl
        }
      />

      <main id="main-content" data-portfolio="home">
        <HeroSection
          hasSonisphere={projects.some(isSonisphere)}
          resumeUrl={about.resumeUrl}
          backgroundImage={
            hero.backgroundImage
          }
          description={
            hero.description
          }
        />

        <WorkWithMe />

        <IdentityFilm />

        <ProjectsSection
          projects={projects}
        />

        <AboutSection
          {...about}
        />

        <PhotoGallerySection
          photos={photos}
        />

        <VideoShowcase
          videos={videos}
        />

        <ContactSection
          {...contact}
        />
      </main>

      <Footer />
      <MobileActionBar primary={{ href: "/#work-with-me", label: "Book or work with me" }} secondary={{ href: "/#projects", label: "Work" }} />
    </>
  )
}