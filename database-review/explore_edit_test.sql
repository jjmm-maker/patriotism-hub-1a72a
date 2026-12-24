begin;
do $test$
declare person record; key_id text:=gen_random_uuid()::text; old_v uuid; seen int:=0;
begin
  for person in select distinct on (role) id,role from public.profiles where approval_status='approved' order by role,id loop
    perform set_config('request.jwt.claims',json_build_object('sub',person.id,'role','authenticated')::text,true);
    set local role authenticated;
    if seen=0 then
      insert into public.explore_uganda(id,section,title,day) values(key_id,'calendar','Calendar check','2026-10-09') returning version into old_v;
    end if;
    update public.explore_uganda set title='Check edit',version=gen_random_uuid(),updated_by=auth.uid(),updated_at=now() where id=key_id and version=old_v returning version into old_v;
    if not found then raise exception 'Shared edit failed'; end if;
    update public.explore_uganda set title='Stale write' where id=key_id and version=gen_random_uuid();
    if found then raise exception 'Version check failed'; end if;
    perform count(*) from storage.objects where bucket_id='explore-uganda';
    reset role;
    seen:=seen+1;
  end loop;
  if seen<>2 then raise exception 'Expected two roles'; end if;
  perform set_config('request.jwt.claims',json_build_object('sub',gen_random_uuid(),'role','authenticated')::text,true);
  set local role authenticated;
  if exists(select 1 from public.explore_uganda where id=key_id) then raise exception 'Unexpected visibility'; end if;
  reset role;
end
$test$;
select 'passed' as approved_roles_and_access;
rollback;