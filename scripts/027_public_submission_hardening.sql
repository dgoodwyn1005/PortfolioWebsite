-- Compatibility: current public testimonials have no contact emails and no waitlists are open.
-- Apply before or with the server-only query and submission routes.
-- Existing approved testimonials have no contact emails. Retain those public rows
-- for older deployments, but never expose rows containing private contact emails.
alter policy public_read on public.company_testimonials
using (private.is_admin() or (is_visible is true and status = 'approved' and nullif(btrim(client_email),'') is null));
-- Only the service-role endpoint (or administrators) may insert a waitlist record.
alter policy public_insert_waitlist on public.product_waitlist
with check (private.is_admin());
create unique index if not exists product_waitlist_product_email_unique on public.product_waitlist (product_id, lower(btrim(email)));
create index if not exists idx_testimonials_email_created on public.company_testimonials (client_email, created_at desc);
create index if not exists idx_waitlist_email_created on public.product_waitlist (email, created_at desc);
create index if not exists idx_audio_clips_company_id on public.audio_clips (company_id);
create index if not exists idx_audio_samples_company_id on public.audio_samples (company_id);
create index if not exists idx_company_faqs_company_id on public.company_faqs (company_id);
create index if not exists idx_company_portfolio_company_id on public.company_portfolio (company_id);
create index if not exists idx_company_services_company_id on public.company_services (company_id);
create index if not exists idx_company_team_company_id on public.company_team (company_id);
create index if not exists idx_company_testimonials_company_id on public.company_testimonials (company_id);
create index if not exists idx_orders_company_id on public.orders (company_id);
create index if not exists idx_silent_pianist_videos_company_id on public.silent_pianist_videos (company_id);
