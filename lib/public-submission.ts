import { z } from "zod"

const email = z.string().trim().email().max(254).transform(v => v.toLowerCase())
const optionalText = (max: number) => z.string().trim().max(max).optional().default("")
export const testimonialInput = z.object({
  companyId: z.string().uuid(),
  client_name: z.string().trim().min(1).max(120),
  client_email: email,
  client_role: optionalText(120),
  client_company: optionalText(120),
  content: z.string().trim().min(20).max(3000),
  rating: z.number().int().min(1).max(5),
  website: optionalText(200),
}).strict()
export const waitlistInput = z.object({
  productId: z.string().uuid(),
  email,
  website: optionalText(200),
}).strict()

export async function submissionBody(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.includes("application/json")) throw new Error("Invalid request format.")
  if (Number(request.headers.get("content-length") ?? 0) > 12000) throw new Error("Request is too large.")
  const text = await request.text()
  if (new TextEncoder().encode(text).byteLength > 12000) throw new Error("Request is too large.")
  return JSON.parse(text)
}
