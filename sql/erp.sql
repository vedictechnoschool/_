-- Run AFTER setup.sql. Supabase > SQL Editor > New query > paste > Run.
alter table profiles add column phone text, add column admission_no text;
create function is_admin() returns boolean language sql security definer stable set search_path=public as $$ select exists(select 1 from profiles where id=auth.uid() and role='admin') $$;

create table attendance(id bigint generated always as identity primary key, student_id uuid not null references profiles(id) on delete cascade, day date not null, status text not null check(status in('P','A')), unique(student_id,day));
create table timetable(id bigint generated always as identity primary key, class_name text not null, day text not null, period int not null, subject text not null, teacher text, time_slot text);
create table fees(id bigint generated always as identity primary key, student_id uuid not null references profiles(id) on delete cascade, title text not null, amount numeric not null, due_date date, paid boolean not null default false, paid_on date, receipt_no text);
create table marks(id bigint generated always as identity primary key, student_id uuid not null references profiles(id) on delete cascade, exam text not null, subject text not null, marks numeric not null, max_marks numeric not null default 100, unique(student_id,exam,subject));
create table leaves(id bigint generated always as identity primary key, student_id uuid not null references profiles(id) on delete cascade, from_date date not null, to_date date not null, reason text not null, status text not null default 'Pending' check(status in('Pending','Approved','Rejected')), created_at timestamptz default now());
create table events(id bigint generated always as identity primary key, title text not null, event_date date not null, details text);

alter table attendance enable row level security; alter table timetable enable row level security; alter table fees enable row level security;
alter table marks enable row level security; alter table leaves enable row level security; alter table events enable row level security;

-- Who can read
create policy "att read" on attendance for select to authenticated using (student_id=auth.uid() or is_staff());
create policy "tt read" on timetable for select to authenticated using (true);
create policy "fees read" on fees for select to authenticated using (student_id=auth.uid() or is_admin());
create policy "marks read" on marks for select to authenticated using (student_id=auth.uid() or is_staff());
create policy "leave read" on leaves for select to authenticated using (student_id=auth.uid() or is_staff());
create policy "events read" on events for select to authenticated using (true);
-- Who can write
create policy "att add" on attendance for insert to authenticated with check (is_staff());
create policy "att edit" on attendance for update to authenticated using (is_staff());
create policy "tt add" on timetable for insert to authenticated with check (is_admin());
create policy "tt del" on timetable for delete to authenticated using (is_admin());
create policy "fees add" on fees for insert to authenticated with check (is_admin());
create policy "fees edit" on fees for update to authenticated using (is_admin());
create policy "marks add" on marks for insert to authenticated with check (is_staff());
create policy "marks edit" on marks for update to authenticated using (is_staff());
create policy "leave add" on leaves for insert to authenticated with check (student_id=auth.uid());
create policy "leave decide" on leaves for update to authenticated using (is_staff());
create policy "events add" on events for insert to authenticated with check (is_admin());
create policy "events del" on events for delete to authenticated using (is_admin());
