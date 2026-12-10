-- UPGRADE TO THE LATEST VERSION. Safe to run more than once. Run it in Supabase > SQL Editor if you already ran an older setup.sql.
-- (On a brand new project run setup.sql instead.)

-- 1. Columns that were added over time
alter table profiles add column if not exists photo_path text;
alter table notices add column if not exists subject text;
alter table notices add column if not exists student_id uuid references profiles on delete cascade;
alter table notices add column if not exists author_id uuid default auth.uid();
alter table diary add column if not exists teacher_name text;
alter table diary add column if not exists kind text not null default 'note';
alter table diary drop constraint if exists diary_kind_check;
alter table diary add constraint diary_kind_check check (kind in('good','improve','note','complaint'));
alter table timetable add column if not exists teacher_id uuid references profiles on delete set null;
alter table toppers add column if not exists rank int check(rank between 1 and 3);
alter table toppers add column if not exists student_id uuid references profiles on delete set null;

-- 2. Everything else (tables, functions, security rules), made safe to repeat
-- Roles: student (parents use this login), teacher (limited to the classes/subjects the principal assigns), principal (runs the school), developer (full control).
create table if not exists profiles(id uuid primary key references auth.users on delete cascade, full_name text, role text not null default 'student' check(role in('student','teacher','principal','developer')), class_name text, roll_no int, phone text, login_id text unique, photo_path text);
create table if not exists notices(id bigint generated always as identity primary key, title text not null, body text not null, audience text not null default 'all', subject text, student_id uuid references profiles on delete cascade, author_id uuid default auth.uid(), author_name text, created_at timestamptz default now());
create table if not exists attendance(student_id uuid references profiles on delete cascade, on_date date, present boolean not null, primary key(student_id,on_date));
create table if not exists timetable(id bigint generated always as identity primary key, class_name text not null, day text not null, period int not null, time text, subject text not null, teacher text, teacher_id uuid references profiles on delete set null);
create table if not exists events(id bigint generated always as identity primary key, title text not null, event_date date not null, details text);
create table if not exists diary(id bigint generated always as identity primary key, student_id uuid not null references profiles on delete cascade, note text not null, kind text not null default 'note' check(kind in('good','improve','note','complaint')), teacher_name text, created_at timestamptz default now());
create table if not exists fees(id bigint generated always as identity primary key, student_id uuid not null references profiles on delete cascade, title text not null, amount numeric not null, due_date date, paid boolean default false, paid_on date, receipt_no text);
create table if not exists results(id bigint generated always as identity primary key, student_id uuid not null references profiles on delete cascade, exam text not null, subject text not null, marks numeric not null, max_marks numeric not null default 100);
create table if not exists transport(id bigint generated always as identity primary key, route text not null, bus_no text, stops text, monthly_fee numeric);
create table if not exists toppers(id bigint generated always as identity primary key, class_name text, rank int check(rank between 1 and 3), student_id uuid references profiles on delete set null, student_name text not null, exam text, percentage numeric);

-- Which classes and subjects each teacher may work with (the principal sets this in the Teachers tab).
-- Class teacher: subject is empty, covers the whole class. Subject teacher: one row per class and subject.
create table if not exists teacher_assignments(id bigint generated always as identity primary key, teacher_id uuid not null references profiles on delete cascade, class_name text not null, subject text, is_class_teacher boolean not null default false, check ((is_class_teacher and subject is null) or (not is_class_teacher and subject is not null)));
create unique index if not exists teacher_assignments_uq on teacher_assignments(teacher_id, class_name, coalesce(lower(subject),''));

create or replace function is_staff() returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role in('teacher','principal','developer')) $$;
create or replace function is_admin() returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role in('principal','developer')) $$;
create or replace function is_dev() returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role='developer') $$;
create or replace function student_class(sid uuid) returns text language sql security definer stable set search_path=public as $$ select class_name from profiles where id=sid $$;
create or replace function teaches_class(c text) returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from teacher_assignments where teacher_id=auth.uid() and class_name=c) $$;
create or replace function is_class_teacher(c text) returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from teacher_assignments where teacher_id=auth.uid() and class_name=c and is_class_teacher) $$;
create or replace function can_teach(c text, s text) returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from teacher_assignments where teacher_id=auth.uid() and class_name=c and (is_class_teacher or lower(subject)=lower(s))) $$;
create or replace function my_class() returns text language sql security definer stable set search_path=public as $$ select class_name from profiles where id=auth.uid() $$;

alter table profiles enable row level security; alter table teacher_assignments enable row level security; alter table notices enable row level security; alter table attendance enable row level security; alter table diary enable row level security; alter table fees enable row level security; alter table results enable row level security; alter table timetable enable row level security; alter table events enable row level security; alter table toppers enable row level security; alter table transport enable row level security;

-- People. A teacher sees only the students of the classes they teach.
drop policy if exists "read profiles" on profiles;
create policy "read profiles" on profiles for select to authenticated using (id=auth.uid() or is_admin() or (is_staff() and role='student' and teaches_class(class_name)));
drop policy if exists "admin edit profiles" on profiles;
create policy "admin edit profiles" on profiles for update to authenticated using (is_dev() or (is_admin() and role<>'developer')) with check (is_dev() or role<>'developer');
drop policy if exists "developer delete profiles" on profiles;
create policy "developer delete profiles" on profiles for delete to authenticated using (is_dev());
drop policy if exists "read assignments" on teacher_assignments;
create policy "read assignments" on teacher_assignments for select to authenticated using (teacher_id=auth.uid() or is_admin());
drop policy if exists "principal sets assignments" on teacher_assignments;
create policy "principal sets assignments" on teacher_assignments for all to authenticated using (is_admin()) with check (is_admin());

-- Notices. Principal: anyone. Class teacher: own class, any subject. Subject teacher: own class, only their subject. Nobody else posts.
drop policy if exists "read notices" on notices;
create policy "read notices" on notices for select using (case when student_id is null then (audience='all' or audience=my_class() or teaches_class(audience)) else (student_id=auth.uid() or teaches_class(audience)) end or is_admin() or author_id=auth.uid());
drop policy if exists "post notices" on notices;
create policy "post notices" on notices for insert to authenticated with check (is_admin() or (is_staff() and audience<>'all' and (is_class_teacher(audience) or (subject is not null and can_teach(audience,subject))) and (student_id is null or student_class(student_id)=audience)));
drop policy if exists "delete own notices" on notices;
create policy "delete own notices" on notices for delete to authenticated using (is_admin() or author_id=auth.uid());

-- Attendance: only the class teacher of that class. Diary: any teacher of that class.
drop policy if exists "attendance read" on attendance;
create policy "attendance read" on attendance for select to authenticated using (student_id=auth.uid() or is_admin() or is_class_teacher(student_class(student_id)));
drop policy if exists "attendance write" on attendance;
create policy "attendance write" on attendance for all to authenticated using (is_admin() or is_class_teacher(student_class(student_id))) with check (is_admin() or is_class_teacher(student_class(student_id)));
drop policy if exists "diary read" on diary;
create policy "diary read" on diary for select to authenticated using (student_id=auth.uid() or is_admin() or teaches_class(student_class(student_id)));
drop policy if exists "diary write" on diary;
create policy "diary write" on diary for all to authenticated using (is_admin() or teaches_class(student_class(student_id))) with check (is_admin() or teaches_class(student_class(student_id)));

-- Marks and report cards: only the class teacher of the child's class (or the principal) enters and sees them. Subject teachers do not.
drop policy if exists "results read" on results;
create policy "results read" on results for select to authenticated using (student_id=auth.uid() or is_admin() or is_class_teacher(student_class(student_id)));
drop policy if exists "results write" on results;
create policy "results write" on results for all to authenticated using (is_admin() or is_class_teacher(student_class(student_id))) with check (is_admin() or is_class_teacher(student_class(student_id)));

-- Fees: principal only (parents see their own).
drop policy if exists "fees read" on fees;
create policy "fees read" on fees for select to authenticated using (student_id=auth.uid() or is_admin());
drop policy if exists "fees write" on fees;
create policy "fees write" on fees for all to authenticated using (is_admin()) with check (is_admin());


-- Timetable: only the class teacher (or principal) edits it.
drop policy if exists "timetable read" on timetable;
create policy "timetable read" on timetable for select to authenticated using (class_name=my_class() or is_admin() or teaches_class(class_name));
drop policy if exists "timetable write" on timetable;
create policy "timetable write" on timetable for all to authenticated using (is_admin() or is_class_teacher(class_name)) with check (is_admin() or is_class_teacher(class_name));

-- Events, toppers and transport: everyone reads (events and toppers also show on the public homepage), principal edits.
drop policy if exists "events public read" on events;
create policy "events public read" on events for select using (true);
drop policy if exists "events write" on events;
create policy "events write" on events for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists "toppers public read" on toppers;
create policy "toppers public read" on toppers for select using (true);
drop policy if exists "toppers write" on toppers;
create policy "toppers write" on toppers for all to authenticated using (is_admin() or is_class_teacher(class_name)) with check (is_admin() or is_class_teacher(class_name));
drop policy if exists "transport read" on transport;
create policy "transport read" on transport for select to authenticated using (true);
drop policy if exists "transport write" on transport;
create policy "transport write" on transport for all to authenticated using (is_admin()) with check (is_admin());

-- Admissions: anyone can apply and track; only principal/developer can read the applications.
create table if not exists admissions(id bigint generated always as identity primary key, ref_code text unique not null, child_name text not null, dob date, class_applying text not null, parent_name text not null, phone text not null, email text, address text, previous_school text, message text, status text not null default 'new' check(status in('new','contacted','visit_scheduled','offered','waitlisted','declined')), school_reply text, created_at timestamptz default now());
alter table admissions enable row level security;
drop policy if exists "admin read" on admissions;
create policy "admin read" on admissions for select to authenticated using (is_admin());
drop policy if exists "admin update" on admissions;
create policy "admin update" on admissions for update to authenticated using (is_admin());
drop policy if exists "admin delete" on admissions;
create policy "admin delete" on admissions for delete to authenticated using (is_admin());
create or replace function submit_admission(p jsonb) returns text language plpgsql security definer set search_path=public as $$
declare c text := 'ADM-'||upper(substr(md5(random()::text||clock_timestamp()::text),1,6));
begin
  if length(coalesce(p->>'child_name',''))<2 or length(regexp_replace(coalesce(p->>'phone',''),'\D','','g'))<10 then raise exception 'Please fill in the required fields'; end if;
  insert into admissions(ref_code,child_name,dob,class_applying,parent_name,phone,email,address,previous_school,message)
  values(c,p->>'child_name',nullif(p->>'dob','')::date,p->>'class_applying',p->>'parent_name',p->>'phone',p->>'email',p->>'address',p->>'previous_school',p->>'message');
  return c;
end $$;
create or replace function track_admission(p_ref text, p_phone text) returns table(child_name text, class_applying text, status text, school_reply text, created_at timestamptz) language sql security definer stable set search_path=public as $$
  select child_name,class_applying,status,school_reply,created_at from admissions where ref_code=upper(trim(p_ref)) and right(regexp_replace(phone,'\D','','g'),10)=right(regexp_replace(p_phone,'\D','','g'),10) $$;
grant execute on function submit_admission(jsonb), track_admission(text,text) to anon, authenticated;

-- Exam schedule: shown on admit cards. The class teacher (or principal) adds it; students see their own class.
create table if not exists exam_schedule(id bigint generated always as identity primary key, class_name text not null, exam text not null, exam_date date not null, subject text not null, exam_time text);
alter table exam_schedule enable row level security;
drop policy if exists "exam read" on exam_schedule;
create policy "exam read" on exam_schedule for select to authenticated using (class_name=my_class() or is_admin() or teaches_class(class_name));
drop policy if exists "exam write" on exam_schedule;
create policy "exam write" on exam_schedule for all to authenticated using (is_admin() or is_class_teacher(class_name)) with check (is_admin() or is_class_teacher(class_name));

-- Who teaches what in a class (used when a class teacher builds the timetable).
create or replace function class_roster(c text) returns table(teacher_id uuid, full_name text, subject text, is_class_teacher boolean) language sql security definer stable set search_path=public as $$
  select p.id,p.full_name,a.subject,a.is_class_teacher from teacher_assignments a join profiles p on p.id=a.teacher_id where a.class_name=c and (is_admin() or teaches_class(c)) order by a.is_class_teacher desc, a.subject $$;
grant execute on function class_roster(text) to authenticated;

-- PTM schedule: only the principal or developer edits it; everyone else just sees when the next meeting is.
create table if not exists ptm_dates(id bigint generated always as identity primary key, class_name text not null default 'all', ptm_date date not null, ptm_time text, note text);
alter table ptm_dates enable row level security;
drop policy if exists "ptm read" on ptm_dates;
create policy "ptm read" on ptm_dates for select to authenticated using (class_name='all' or class_name=my_class() or is_staff());
drop policy if exists "ptm write" on ptm_dates;
create policy "ptm write" on ptm_dates for all to authenticated using (is_admin()) with check (is_admin());

-- A parent sees the teachers of their child's class (name, photo, phone, subject) through this function only.
create or replace function class_teachers() returns table(teacher_id uuid, full_name text, phone text, photo_path text, subject text, is_class_teacher boolean) language sql security definer stable set search_path=public as $$
  select p.id,p.full_name,p.phone,p.photo_path,a.subject,a.is_class_teacher from teacher_assignments a join profiles p on p.id=a.teacher_id where a.class_name=my_class() order by a.is_class_teacher desc, a.subject $$;
grant execute on function class_teachers() to authenticated;
-- Anyone can set their own profile photo path (nothing else on their profile).
create or replace function set_my_photo(p text) returns void language sql security definer set search_path=public as $$ update profiles set photo_path=p where id=auth.uid() $$;
grant execute on function set_my_photo(text) to authenticated;

-- Profile photos: private bucket. Each person's photo lives in a folder named after their id; the principal can upload for anyone.
insert into storage.buckets(id,name,public) values('avatars','avatars',false) on conflict do nothing;
drop policy if exists "read avatars" on storage.objects;
create policy "read avatars" on storage.objects for select to authenticated using (bucket_id='avatars');
drop policy if exists "upload avatars" on storage.objects;
create policy "upload avatars" on storage.objects for insert to authenticated with check (bucket_id='avatars' and (is_admin() or (storage.foldername(name))[1]=auth.uid()::text));
drop policy if exists "replace avatars" on storage.objects;
create policy "replace avatars" on storage.objects for update to authenticated using (bucket_id='avatars' and (is_admin() or (storage.foldername(name))[1]=auth.uid()::text));
drop policy if exists "delete avatars" on storage.objects;
create policy "delete avatars" on storage.objects for delete to authenticated using (bucket_id='avatars' and (is_admin() or (storage.foldername(name))[1]=auth.uid()::text));


-- Complaints and messages from parents, sent straight to the principal. Teachers cannot see them; the principal and developer can.
create table if not exists complaints(id bigint generated always as identity primary key, student_id uuid not null default auth.uid() references profiles on delete cascade, about text not null, title text, message text not null, status text not null default 'new' check(status in('new','seen','resolved')), reply text, created_at timestamptz default now(), replied_at timestamptz);
alter table complaints enable row level security;
drop policy if exists "parents send complaints" on complaints;
create policy "parents send complaints" on complaints for insert to authenticated with check (student_id=auth.uid() and status='new' and reply is null);
drop policy if exists "read complaints" on complaints;
create policy "read complaints" on complaints for select to authenticated using (student_id=auth.uid() or is_admin());
drop policy if exists "principal handles complaints" on complaints;
create policy "principal handles complaints" on complaints for update to authenticated using (is_admin()) with check (is_admin());
drop policy if exists "principal deletes complaints" on complaints;
create policy "principal deletes complaints" on complaints for delete to authenticated using (is_admin());

create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin insert into profiles(id,full_name,login_id) values(new.id,new.raw_user_meta_data->>'full_name',split_part(new.email,'@',1)); return new; end $$;
drop trigger if exists on_signup on auth.users;
create trigger on_signup after insert on auth.users for each row execute function handle_new_user();
-- After creating YOUR login in Authentication > Users, make yourself developer (change the email):
-- update profiles set role='developer' where id=(select id from auth.users where email='you@example.com');
