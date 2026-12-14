import "server-only"
import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

// Do not rely on the /admin page proxy for API authorization.
export async function requireAdmin(): Promise<NextResponse | null> {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 })
    }
    const { data: role, error } = await supabase
      .from("user_roles").select("is_admin").eq("user_id", user.id).maybeSingle()
    if (error || role?.is_admin !== true) {
      return NextResponse.json({ error: "Administrator access required" }, { status: 403 })
    }
    return null
  } catch {
    return NextResponse.json({ error: "Authorization unavailable" }, { status: 503 })
  }
}
