begin;
alter table public.resume_versions add column discipline text not null default 'technology'
  check (discipline in ('technology','music','athletics'));
drop index public.resume_one_active;
create unique index resume_one_active_per_discipline on public.resume_versions(discipline) where is_active;

create function public.publish_discipline_resume(p_discipline text, p_version uuid)
returns void language plpgsql security invoker set search_path = '' as $$
begin
  if p_discipline is null or p_discipline not in ('technology','music','athletics') then
    raise exception 'Unknown discipline';
  end if;
  lock table public.resume_versions in share row exclusive mode;
  if p_version is not null and not exists (
    select 1 from public.resume_versions where id=p_version and discipline=p_discipline
  ) then
    raise exception 'Resume version not found' using errcode='P0002';
  end if;
  update public.resume_versions set is_active=false where is_active and discipline=p_discipline;
  update public.resume_versions set is_active=true, published_at=now()
    where id=p_version and discipline=p_discipline;
  if p_discipline='technology' then
    insert into public.site_settings (key,value,updated_at)
    values ('resume_url',case when p_version is null then '' else '/resume.pdf' end,now())
    on conflict (key) do update set value=excluded.value, updated_at=excluded.updated_at;
  end if;
end;
$$;
revoke all on function public.publish_discipline_resume(text,uuid) from public, anon, authenticated;
grant execute on function public.publish_discipline_resume(text,uuid) to service_role;

-- Legacy admin calls may change technology only.
create or replace function public.publish_resume_version(p_version uuid)
returns void language sql security invoker set search_path = '' as $$
  select public.publish_discipline_resume('technology',p_version);
$$;
commit;
