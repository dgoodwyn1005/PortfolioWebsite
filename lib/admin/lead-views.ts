export const leadStatuses = ["new", "contacted", "qualified", "won", "lost", "archived"] as const
export type LeadStatus = (typeof leadStatuses)[number]
export type LeadView = "all" | "open" | "followup" | "delivery"
export const FOLLOWUP_DAYS = 7

export function parseLeadView(value: unknown): LeadView {
  return value === "open" || value === "followup" || value === "delivery" ? value : "all"
}
export function parseLeadStatus(value: unknown): LeadStatus | "all" {
  return leadStatuses.find(status => status === value) ?? "all"
}
export function parseLeadCompany(value: unknown): "all" | "wyntech" | "wynora" | "general" {
  return value === "wyntech" || value === "wynora" || value === "general" ? value : "all"
}
export function followupFilter(now = Date.now()) {
  const cutoff = new Date(now - FOLLOWUP_DAYS * 86400000).toISOString()
  return `updated_at.lt.${cutoff},and(updated_at.is.null,created_at.lt.${cutoff})`
}
