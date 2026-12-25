import { ImageResponse } from "next/og"

export const dynamic = "force-static"

export function GET() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#090909", color: "#fff", fontSize: 78, fontWeight: 700, letterSpacing: "-7px", paddingRight: 7 }}>DG</div>,
    { width: 180, height: 180 },
  )
}
