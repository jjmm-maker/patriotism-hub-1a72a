create table public.explore_uganda (
  id text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  section text not null check (section in ('intro','heading','values','trainers','album','calendar','places','books','history')),
  title text not null check (length(trim(title)) between 1 and 140),
  label text not null default '' check (length(label) <= 160),
  body text not null default '' check (length(body) <= 3000),
  media text not null default '' check (media = '' or media ~ '^/uganda/[0-9]+[.]jpg$' or media ~ '^[a-f0-9-]{36}/[a-f0-9-]{36}[.](jpg|png|webp|mp4|webm)$'),
  day date,
  annual boolean not null default false,
  position integer not null default 0,
  removed boolean not null default false,
  version uuid not null default gen_random_uuid(),
  updated_by uuid not null default auth.uid(),
  updated_at timestamptz not null default now(),
  check (section <> 'calendar' or day is not null),
  check (section not in ('intro','album') or media <> ''),
  check (section = 'album' or media !~ '[.](mp4|webm)$'),
  check (section not in ('intro','heading') or not removed)
);
alter table public.explore_uganda enable row level security;
revoke all on public.explore_uganda from public, anon, authenticated;
grant select,insert,update (title,label,body,media,day,annual,position,removed,version,updated_at,updated_by) on public.explore_uganda to authenticated;
create policy explore_read on public.explore_uganda for select to authenticated
using ((select private.is_approved_user()));
create policy explore_add on public.explore_uganda for insert to authenticated
with check ((select private.is_approved_user()) and updated_by = (select auth.uid()));
create policy explore_edit on public.explore_uganda for update to authenticated
using ((select private.is_approved_user()))
with check ((select private.is_approved_user()) and updated_by = (select auth.uid()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('explore-uganda','explore-uganda',false,41943040,array['image/jpeg','image/png','image/webp','video/mp4','video/webm']);
create policy explore_files_read on storage.objects for select to authenticated
using (bucket_id='explore-uganda' and (select private.is_approved_user()));
create policy explore_files_upload on storage.objects for insert to authenticated
with check (bucket_id='explore-uganda' and (select private.is_approved_user())
and (storage.foldername(name))[1]=(select auth.uid())::text
and name ~ '^[a-f0-9-]{36}/[a-f0-9-]{36}[.](jpg|png|webp|mp4|webm)$');
create policy explore_files_cleanup on storage.objects for delete to authenticated
using (bucket_id='explore-uganda' and (select private.is_approved_user())
and ((storage.foldername(name))[1]=(select auth.uid())::text or (select private.is_national_admin()))
and not exists(select 1 from public.explore_uganda e where e.media=name and not e.removed));
notify pgrst, 'reload schema';

