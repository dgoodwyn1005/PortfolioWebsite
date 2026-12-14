-- Keep public site settings readable while restricting private credentials.
-- Administrators retain access through the existing database-backed role check.
alter policy public_read on public.site_settings
using (
  key in (
    'about_paragraph_1', 'about_paragraph_2', 'about_paragraph_3',
    'about_profile_image', 'accent_color', 'basketball_description',
    'calendly_url', 'contact_heading', 'contact_description', 'resume_url', 'hero_background_image',
    'hero_description', 'hero_subtitle', 'hero_title', 'music_description',
    'primary_color', 'scheduling_button_text', 'scheduling_url',
    'secondary_color', 'site_favicon', 'site_logo', 'stripe_connected',
    'stripe_publishable_key'
  ) or private.is_admin()
);
