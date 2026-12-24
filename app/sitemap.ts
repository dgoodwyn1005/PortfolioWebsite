import type { MetadataRoute } from "next"
import { getProjectsByWorld } from "@/lib/content/projects"
import { isSonisphere } from "@/components/sonisphere-spotlight"

export const revalidate = 300

const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://www.deshawngoodwyn.com"
).replace(/\/$/, "")

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjectsByWorld("build", true)
  return [
    { url: siteUrl },
    { url: `${siteUrl}/career` },
    { url: `${siteUrl}/build` },
    ...(projects.some(isSonisphere) ? [{ url: `${siteUrl}/build/sonisphere` }] : []),
    { url: `${siteUrl}/music` },
    { url: `${siteUrl}/life` },
    { url: `${siteUrl}/wyntech` },
    { url: `${siteUrl}/wynora` },
  ]
}
