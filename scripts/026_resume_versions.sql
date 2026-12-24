-- Résumé history is private. Only the server-side service role can access it.
-- The stable public route streams the currently selected version; no signed archive URLs.
create table public.resume_versions (
  id uuid primary key default gen_random_uuid(),
  filename text not null check (char_length(filename) between 1 and 160),
  label text not null check (char_length(label) between 1 and 120),
  size_bytes integer not null check (size_bytes between 5 and 3145728),
  created_at timestamptz not null default now(),
  published_at timestamptz,
  is_active boolean not null default false
);
alter table public.resume_versions enable row level security;
revoke all on public.resume_versions from public, anon, authenticated;
grant select, insert, update on public.resume_versions to service_role;
create unique index resume_one_active on public.resume_versions (is_active) where is_active;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resume-archive', 'resume-archive', false, 3145728, array['application/pdf']);

-- Deny browser access even if another permissive storage policy is added later.
create policy resume_archive_server_only on storage.objects
as restrictive for all to anon, authenticated
using (bucket_id <> 'resume-archive')
with check (bucket_id <> 'resume-archive');

-- Serialize publication so the selected version and public setting change together.
create function public.publish_resume_version(p_version uuid)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  lock table public.resume_versions in share row exclusive mode;
  if p_version is not null and not exists (
    select 1 from public.resume_versions where id = p_version
  ) then
    raise exception 'Resume version not found' using errcode = 'P0002';
  end if;
  update public.resume_versions set is_active = false where is_active;
  if p_version is not null then
    update public.resume_versions set is_active = true, published_at = now() where id = p_version;
  end if;
  insert into public.site_settings (key, value, updated_at)
  values ('resume_url', case when p_version is null then '' else '/resume.pdf' end, now())
  on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at;
end;
$$;
revoke all on function public.publish_resume_version(uuid) from public, anon, authenticated;
grant execute on function public.publish_resume_version(uuid) to service_role;
