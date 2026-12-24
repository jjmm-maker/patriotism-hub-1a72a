set local lock_timeout = '4s';
create schema private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;
alter function public.is_approved_user() set schema private;
alter function public.is_national_admin() set schema private;
revoke execute on function private.is_approved_user(), private.is_national_admin() from public, anon;
grant execute on function private.is_approved_user(), private.is_national_admin() to authenticated, service_role;

drop policy "Approved users read published announcements" on public.announcements;
drop policy "National admins manage announcements" on public.announcements;
drop policy "Approved users read group memberships" on public.discussion_group_members;
drop policy "National admins manage group memberships" on public.discussion_group_members;
drop policy "Approved users read discussion groups" on public.discussion_groups;
drop policy "National admins manage discussion groups" on public.discussion_groups;
drop policy "Approved users create accessible replies" on public.discussion_replies;
drop policy "Approved users read accessible replies" on public.discussion_replies;
drop policy "National admins manage discussion replies" on public.discussion_replies;
drop policy "Approved users create accessible discussions" on public.discussions;
drop policy "Approved users read accessible discussions" on public.discussions;
drop policy "National admins manage discussions" on public.discussions;
drop policy "Approved users can view meetings" on public.meetings;
drop policy "National admins can create meetings" on public.meetings;
drop policy "National admins can delete meetings" on public.meetings;
drop policy "National admins can update meetings" on public.meetings;
drop policy "National admins can update profiles" on public.profiles;
drop policy "National admins can view all profiles" on public.profiles;
drop policy "Users can view their own profile" on public.profiles;
drop policy "Coordinators submit reports for assigned schools" on public.school_reports;
drop policy "National admins manage reports" on public.school_reports;
drop policy "Users view their own reports" on public.school_reports;
drop policy "Approved users can view schools" on public.schools;
drop policy "National admins manage schools" on public.schools;

-- Posting is server-only. Reply visibility inherits the parent discussion's RLS.
create policy "hub_announcements_select" on public.announcements for SELECT to authenticated
  using ((select private.is_national_admin()) or (published and (select private.is_approved_user())));
create policy "hub_announcements_insert" on public.announcements for INSERT to authenticated
  with check ((select private.is_national_admin()));
create policy "hub_announcements_update" on public.announcements for UPDATE to authenticated
  using ((select private.is_national_admin()))
  with check ((select private.is_national_admin()));
create policy "hub_announcements_delete" on public.announcements for DELETE to authenticated
  using ((select private.is_national_admin()));
create policy "hub_schools_select" on public.schools for SELECT to authenticated
  using ((select private.is_approved_user()));
create policy "hub_schools_insert" on public.schools for INSERT to authenticated
  with check ((select private.is_national_admin()));
create policy "hub_schools_update" on public.schools for UPDATE to authenticated
  using ((select private.is_national_admin()))
  with check ((select private.is_national_admin()));
create policy "hub_schools_delete" on public.schools for DELETE to authenticated
  using ((select private.is_national_admin()));
create policy "hub_discussion_groups_select" on public.discussion_groups for SELECT to authenticated
  using ((select private.is_approved_user()));
create policy "hub_discussion_groups_insert" on public.discussion_groups for INSERT to authenticated
  with check ((select private.is_national_admin()));
create policy "hub_discussion_groups_update" on public.discussion_groups for UPDATE to authenticated
  using ((select private.is_national_admin()))
  with check ((select private.is_national_admin()));
create policy "hub_discussion_groups_delete" on public.discussion_groups for DELETE to authenticated
  using ((select private.is_national_admin()));
create policy "hub_discussion_group_members_select" on public.discussion_group_members for SELECT to authenticated
  using ((select private.is_national_admin()) or (user_id = (select auth.uid()) and (select private.is_approved_user())));
create policy "hub_discussion_group_members_insert" on public.discussion_group_members for INSERT to authenticated
  with check ((select private.is_national_admin()));
create policy "hub_discussion_group_members_update" on public.discussion_group_members for UPDATE to authenticated
  using ((select private.is_national_admin()))
  with check ((select private.is_national_admin()));
create policy "hub_discussion_group_members_delete" on public.discussion_group_members for DELETE to authenticated
  using ((select private.is_national_admin()));
create policy "hub_meetings_select" on public.meetings for SELECT to authenticated
  using ((select private.is_approved_user()));
create policy "hub_meetings_insert" on public.meetings for INSERT to authenticated
  with check ((select private.is_national_admin()) and created_by = (select auth.uid()));
create policy "hub_meetings_update" on public.meetings for UPDATE to authenticated
  using ((select private.is_national_admin()))
  with check ((select private.is_national_admin()));
create policy "hub_meetings_delete" on public.meetings for DELETE to authenticated
  using ((select private.is_national_admin()));
create policy "hub_profiles_select" on public.profiles for SELECT to authenticated
  using (id = (select auth.uid()) or (select private.is_national_admin()));
create policy "hub_profiles_update" on public.profiles for UPDATE to authenticated
  using ((select private.is_national_admin()) and role <> 'national_admin')
  with check ((select private.is_national_admin()) and role <> 'national_admin');
create policy "hub_school_reports_select" on public.school_reports for SELECT to authenticated
  using ((select private.is_national_admin()) or ((select private.is_approved_user()) and submitted_by = (select auth.uid())));
create policy "hub_school_reports_insert" on public.school_reports for INSERT to authenticated
  with check ((select private.is_national_admin()) or (
    (select private.is_approved_user()) and submitted_by = (select auth.uid())
    and school_id = (select p.school_id from public.profiles p where p.id = (select auth.uid()))
    and status = 'open' and administrator_notes is null
  ));
create policy "hub_school_reports_update" on public.school_reports for UPDATE to authenticated
  using ((select private.is_national_admin()))
  with check ((select private.is_national_admin()));
create policy "hub_school_reports_delete" on public.school_reports for DELETE to authenticated
  using ((select private.is_national_admin()));
create policy "hub_discussions_select" on public.discussions for SELECT to authenticated
  using ((select private.is_national_admin()) or (
    (select private.is_approved_user()) and (group_id is null or group_id in (
      select m.group_id from public.discussion_group_members m where m.user_id = (select auth.uid())
    ))
  ));
create policy "hub_discussions_update" on public.discussions for UPDATE to authenticated
  using ((select private.is_national_admin()))
  with check ((select private.is_national_admin()));
create policy "hub_discussions_delete" on public.discussions for DELETE to authenticated
  using ((select private.is_national_admin()));
create policy "hub_discussion_replies_select" on public.discussion_replies for SELECT to authenticated
  using ((select private.is_national_admin()) or (
    (select private.is_approved_user()) and exists (
      select 1 from public.discussions d where d.id = discussion_replies.discussion_id
    )
  ));
create policy "hub_discussion_replies_update" on public.discussion_replies for UPDATE to authenticated
  using ((select private.is_national_admin()))
  with check ((select private.is_national_admin()));
create policy "hub_discussion_replies_delete" on public.discussion_replies for DELETE to authenticated
  using ((select private.is_national_admin()));

notify pgrst, 'reload schema';
