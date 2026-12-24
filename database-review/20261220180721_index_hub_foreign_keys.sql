create index announcements_created_by_idx on public.announcements (created_by);
create index discussion_groups_created_by_idx on public.discussion_groups (created_by);
create index discussion_replies_created_by_idx on public.discussion_replies (created_by);
create index discussions_created_by_idx on public.discussions (created_by);
create index meetings_created_by_idx on public.meetings (created_by);
create index profiles_school_id_idx on public.profiles (school_id);
create index school_reports_school_id_idx on public.school_reports (school_id);
create index school_reports_submitted_by_idx on public.school_reports (submitted_by);

