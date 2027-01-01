-- Isolated test database only, after 026, one active legacy fixture, then 029.
begin;
set local role service_role;
do $$
declare
  tech uuid;
  music uuid;
  sport uuid;
begin
  select id into strict tech from public.resume_versions where is_active and discipline='technology';
  insert into public.resume_versions(filename,label,size_bytes,discipline)
    values ('m.pdf','concert',100,'music') returning id into music;
  insert into public.resume_versions(filename,label,size_bytes,discipline)
    values ('a.pdf','basketball',100,'athletics') returning id into sport;
  perform public.publish_discipline_resume('music',music);
  perform public.publish_discipline_resume('athletics',sport);
  begin
    perform public.publish_discipline_resume('music',sport);
    raise exception 'Cross-discipline publication accepted';
  exception when no_data_found then null;
  end;
  assert (select count(*) from public.resume_versions where is_active)=3;
  perform public.publish_resume_version(null);
  assert (select count(*) from public.resume_versions where is_active)=2;
  perform public.publish_resume_version(tech);
  perform public.publish_discipline_resume('music',null);
  assert (select is_active from public.resume_versions where id=sport);
  assert not (select is_active from public.resume_versions where id=music);
  assert (select value from public.site_settings where key='resume_url')='/resume.pdf';
  assert not has_function_privilege('anon','public.publish_discipline_resume(text,uuid)','execute');
  assert not has_function_privilege('authenticated','public.publish_discipline_resume(text,uuid)','execute');
end;
$$;
rollback;
