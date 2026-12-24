begin read only;
do $checks$
declare
  person record;
  expected_profiles integer := (select count(*) from public.profiles);
  expected_members integer := (select count(*) from public.discussion_group_members);
  expected_reports integer := (select count(*) from public.school_reports);
  checked integer := 0;
begin
  for person in select p.id, p.role, (select count(*) from public.discussion_group_members m where m.user_id=p.id) as member_count, (select count(*) from public.school_reports r where r.submitted_by=p.id) as report_count from public.profiles p where p.approval_status='approved'
  loop
    perform set_config('request.jwt.claims',json_build_object('sub',person.id,'role','authenticated')::text,true);
    set local role authenticated;
    if auth.uid() is distinct from person.id or not private.is_approved_user() then raise exception 'profile access check failed'; end if;
    if person.role='national_admin' then
      if not private.is_national_admin() or (select count(*) from public.profiles)<>expected_profiles or (select count(*) from public.discussion_group_members)<>expected_members or (select count(*) from public.school_reports)<>expected_reports then raise exception 'administration visibility mismatch'; end if;
    else
      if private.is_national_admin() or (select count(*) from public.profiles)<>1 or (select count(*) from public.discussion_group_members)<>person.member_count or exists (select 1 from public.discussion_group_members where user_id<>auth.uid()) or (select count(*) from public.school_reports)<>person.report_count or exists (select 1 from public.school_reports where submitted_by<>auth.uid()) then raise exception 'coordinator visibility mismatch'; end if;
    end if;
    perform count(*) from public.discussion_replies;
    perform count(*) from public.discussions;
    perform count(*) from public.schools;
    perform count(*) from public.meetings;
    perform count(*) from public.announcements;
    perform count(*) from public.discussion_groups;
    reset role;
    checked:=checked+1;
  end loop;
  if checked<>expected_profiles or checked=0 then raise exception 'role coverage incomplete'; end if;
end
$checks$;
select 'passed' as role_visibility, count(*) as profiles_tested from public.profiles;
rollback;
