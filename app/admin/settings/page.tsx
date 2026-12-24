import { SettingsForm } from "@/components/admin/settings-form"
import { requireAdmin } from "@/lib/admin/require-admin"

export default async function SettingsPage() {
  const { supabase } = await requireAdmin()

  const { data: settings } = await supabase.from("site_settings").select("key,value").in("key", ["hero_title", "hero_subtitle", "hero_description", "hero_background_image", "about_paragraph_1", "about_paragraph_2", "about_paragraph_3", "about_profile_image", "site_logo", "site_favicon", "scheduling_url", "calendly_url", "scheduling_button_text", "contact_heading", "contact_description", "primary_color", "secondary_color", "accent_color"]).order("key")

  // Convert to key-value object
  const settingsMap: Record<string, string> = {}
  settings?.forEach((s) => {
    settingsMap[s.key] = s.value
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Site Settings</h1>
        <p className="text-muted-foreground mt-1">
          Edit the text content, colors, and branding displayed on your portfolio.
        </p>
      </div>
      <SettingsForm settings={settingsMap} />
    </div>
  )
}
