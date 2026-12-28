export const graduation = "May 2027"
export const availability = "Open to internships and May 2027 graduate opportunities in software engineering, full-stack development and application support."

export const vsuGpa = "3.44"

export function publicResumeUrl(value: string | null | undefined): string | null {
  const url = value?.trim()
  if (!url) return null
  if (url.startsWith("/") && !url.startsWith("//") && !url.includes("\\") && !/[\u0000-\u0020]/.test(url)) return url
  try {
    const parsed = new URL(url)
    return parsed.protocol === "https:" && !parsed.username && !parsed.password ? parsed.href : null
  } catch { return null }
}
