import type { ReactNode } from "react"
import { requireAdmin } from "@/lib/admin/require-admin"

export default async function DigitalProductsLayout({ children }: { children: ReactNode }) {
  await requireAdmin()
  return children
}
