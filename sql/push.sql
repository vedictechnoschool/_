-- PUSH NOTIFICATIONS (optional). Run AFTER setup.sql, then deploy the send-push function (see SETUP_GUIDE.md).
-- Parents get a notification when a notice or event is posted, when their child is marked present/absent,
-- when marks, remarks or a fee are added, and when a parent-teacher meeting is scheduled.
create extension if not exists pg_net with schema extensions;

create table if not exists push_subscriptions(id bigint generated always as identity primary key, user_id uuid not null default auth.uid() references profiles on delete cascade, endpoint text not null unique, p256dh text not null, auth text not null, created_at timestamptz default now());
alter table push_subscriptions enable row level security;
drop policy if exists "manage own subscriptions" on push_subscriptions;
create policy "manage own subscriptions" on push_subscriptions for all to authenticated using (user_id=auth.uid()) with check (user_id=auth.uid());

-- Private settings the database uses to call the function. No policies = nobody can read it from the website.
create table if not exists app_config(key text primary key, value text not null);
alter table app_config enable row level security;
-- EDIT the second value: choose a long random text, and set the SAME text as the function secret PUSH_SECRET.
insert into app_config(key,value) values
  ('push_url','https://jlorpqrllqebohckhwju.supabase.co/functions/v1/send-push'),
  ('push_secret','CHANGE-THIS-TO-A-LONG-RANDOM-TEXT')
  on conflict (key) do nothing;   -- running this file again never overwrites your saved secret

create or replace function notify_push(target jsonb, title text, body text) returns void language plpgsql security definer set search_path=public as $$
declare u text; s text;
begin
  select value into u from app_config where key='push_url';
  select value into s from app_config where key='push_secret';
  if u is null or s is null then return; end if;
  perform net.http_post(url:=u, headers:=jsonb_build_object('Content-Type','application/json','x-push-secret',s), body:=jsonb_build_object('target',target,'title',title,'body',body));
exception when others then null;   -- a notification problem must never block saving the record
end $$;

create or replace function push_change() returns trigger language plpgsql security definer set search_path=public as $$
declare tgt jsonb; t text; b text; nm text;
begin
  if TG_TABLE_NAME='notices' then
    tgt := case when new.student_id is not null then jsonb_build_object('user',new.student_id) when new.audience='all' then '{"all":true}'::jsonb else jsonb_build_object('class',new.audience) end;
    t := 'New notice: '||new.title; b := coalesce(new.subject||': ','')||left(new.body,140);
  elsif TG_TABLE_NAME='events' then
    tgt := '{"all":true}'::jsonb; t := 'New event: '||new.title; b := to_char(new.event_date,'DD Mon YYYY')||coalesce(' - '||new.details,'');
  elsif TG_TABLE_NAME='attendance' then
    if TG_OP='UPDATE' and old.present=new.present then return new; end if;
    select full_name into nm from profiles where id=new.student_id;
    tgt := jsonb_build_object('user',new.student_id); t := 'Attendance';
    b := coalesce(nm,'Your child')||' was '||case when new.present then 'present' else 'absent' end||' on '||to_char(new.on_date,'DD Mon YYYY');
  elsif TG_TABLE_NAME='results' then
    tgt := jsonb_build_object('user',new.student_id); t := 'New marks: '||new.subject; b := new.exam||': '||new.marks||' out of '||new.max_marks;
  elsif TG_TABLE_NAME='diary' then
    tgt := jsonb_build_object('user',new.student_id); t := 'New remark from '||coalesce(new.teacher_name,'the teacher');
    b := case new.kind when 'good' then 'Did well: ' when 'improve' then 'Needs improvement: ' when 'complaint' then 'Complaint: ' else '' end||left(new.note,140);
  elsif TG_TABLE_NAME='ptm_dates' then
    tgt := case when new.class_name='all' then '{"all":true}'::jsonb else jsonb_build_object('class',new.class_name) end; t := 'Parent-teacher meeting';
    b := to_char(new.ptm_date,'DD Mon YYYY')||coalesce(' at '||new.ptm_time,'');
  elsif TG_TABLE_NAME='fees' then
    tgt := jsonb_build_object('user',new.student_id);
    if TG_OP='INSERT' then t := 'Fee due: '||new.title; b := 'Rs '||new.amount||coalesce(', due '||to_char(new.due_date,'DD Mon YYYY'),'');
    elsif new.paid and not coalesce(old.paid,false) then t := 'Payment received'; b := new.title||coalesce(', receipt '||new.receipt_no,'');
    else return new; end if;
  elsif TG_TABLE_NAME='complaints' then
    if TG_OP='INSERT' then tgt := '{"admins":true}'::jsonb; t := 'New complaint'; b := coalesce(new.title,new.about)||': '||left(new.message,120);
    elsif new.reply is not null and new.reply is distinct from old.reply then tgt := jsonb_build_object('user',new.student_id); t := 'Reply from the principal'; b := left(new.reply,140);
    else return new; end if;
  else return new; end if;
  perform notify_push(tgt,t,b);
  return new;
end $$;

drop trigger if exists push_notices on notices;
create trigger push_notices after insert on notices for each row execute function push_change();
drop trigger if exists push_events on events;
create trigger push_events after insert on events for each row execute function push_change();
drop trigger if exists push_attendance on attendance;
create trigger push_attendance after insert or update on attendance for each row execute function push_change();
drop trigger if exists push_results on results;
create trigger push_results after insert on results for each row execute function push_change();
drop trigger if exists push_diary on diary;
create trigger push_diary after insert on diary for each row execute function push_change();
drop trigger if exists push_fees on fees;
create trigger push_fees after insert or update on fees for each row execute function push_change();
drop trigger if exists push_ptm on ptm_dates;
create trigger push_ptm after insert on ptm_dates for each row execute function push_change();
drop trigger if exists push_complaints on complaints;
create trigger push_complaints after insert or update on complaints for each row execute function push_change();
