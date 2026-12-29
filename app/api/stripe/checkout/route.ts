import { NextResponse } from "next/server"

// The active site is inquiry-first. Do not create public payment sessions until
// an allowlisted catalog and signed webhook reconciliation are ready.
export async function POST() {
  return NextResponse.json({ error: "Online checkout is not available. Contact us for a confirmed quote and invoice." }, { status: 503, headers: { "Cache-Control": "no-store" } })
}
