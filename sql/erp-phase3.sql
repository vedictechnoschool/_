-- Run once in Supabase > SQL Editor > New query > paste ALL > Run.
-- Idempotent migration for Vedians ERP Phase 3 features:
-- Student Badges, Today's Birthdays RPC, Notice Read Receipts, Subject Doubt Box,
-- Co-Curricular Grading, Exam Seating Plans, Maintenance Log, and Audit Logs.

-- 1. Student Star Badges
create table if not exists student_badges (
  id bigint generated always as identity primary key,
  student_id uuid not null references profiles on delete cascade,
  badge_key text not null default 'star',
  title text not null,
  reason text,
  awarded_by text,
  created_at timestamptz not null default now()
);
alter table student_badges enable row level security;

drop policy if exists "read student badges" on student_badges;
create policy "read student badges" on student_badges for select to authenticated
  using (student_id = auth.uid() or is_manager() or is_staff());

drop policy if exists "staff award badges" on student_badges;
create policy "staff award badges" on student_badges for all to authenticated
  using (is_manager() or is_staff())
  with check (is_manager() or is_staff());

-- 2. Today's Birthdays RPC (privacy-safe: exposes only name, role, class_name for today's birthdays)
create or replace function todays_birthdays()
returns table(full_name text, role text, class_name text)
language sql security definer stable set search_path = public as $$
  select full_name, role, class_name
  from profiles
  where dob is not null
    and extract(month from dob) = extract(month from (now() at time zone 'Asia/Kolkata')::date)
    and extract(day from dob) = extract(day from (now() at time zone 'Asia/Kolkata')::date)
  order by role, class_name, full_name
$$;

-- 3. Notice Read Receipts ("Seen by Parent")
create table if not exists notice_reads (
  id bigint generated always as identity primary key,
  notice_id bigint not null references notices(id) on delete cascade,
  user_id uuid not null default auth.uid() references profiles on delete cascade,
  read_at timestamptz not null default now(),
  unique (notice_id, user_id)
);
alter table notice_reads enable row level security;

drop policy if exists "read notice receipts" on notice_reads;
create policy "read notice receipts" on notice_reads for select to authenticated
  using (user_id = auth.uid() or is_manager() or is_staff());

drop policy if exists "mark notice read" on notice_reads;
create policy "mark notice read" on notice_reads for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- 4. Subject Doubt Box
create table if not exists student_doubts (
  id bigint generated always as identity primary key,
  student_id uuid not null default auth.uid() references profiles on delete cascade,
  student_name text,
  class_name text,
  subject text not null,
  question text not null,
  photo_url text,
  reply text,
  replied_by text,
  status text not null default 'open' check (status in ('open','answered')),
  created_at timestamptz not null default now(),
  replied_at timestamptz
);
alter table student_doubts enable row level security;

drop policy if exists "read doubts" on student_doubts;
create policy "read doubts" on student_doubts for select to authenticated
  using (
    student_id = auth.uid() or is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = student_doubts.class_name)
  );

drop policy if exists "student ask doubt" on student_doubts;
create policy "student ask doubt" on student_doubts for insert to authenticated
  with check (student_id = auth.uid() and status = 'open');

drop policy if exists "teacher answer doubt" on student_doubts;
create policy "teacher answer doubt" on student_doubts for update to authenticated
  using (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = student_doubts.class_name)
  )
  with check (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = student_doubts.class_name)
  );

drop policy if exists "delete doubt" on student_doubts;
create policy "delete doubt" on student_doubts for delete to authenticated
  using (is_manager() or (student_id = auth.uid() and status = 'open'));

-- 5. Co-Curricular & Life-Skills Grading
create table if not exists cocurricular_grades (
  id bigint generated always as identity primary key,
  student_id uuid not null references profiles on delete cascade,
  exam text not null,
  skill text not null,
  grade text not null,
  remark text,
  updated_by text,
  updated_at timestamptz not null default now(),
  unique (student_id, exam, skill)
);
alter table cocurricular_grades enable row level security;

drop policy if exists "read cocurricular" on cocurricular_grades;
create policy "read cocurricular" on cocurricular_grades for select to authenticated
  using (student_id = auth.uid() or is_manager() or is_staff());

drop policy if exists "write cocurricular" on cocurricular_grades;
create policy "write cocurricular" on cocurricular_grades for all to authenticated
  using (
    is_manager()
    or exists (
      select 1 from profiles p
      join teacher_assignments ta on ta.class_name = p.class_name
      where p.id = cocurricular_grades.student_id and ta.teacher_id = auth.uid()
    )
  )
  with check (
    is_manager()
    or exists (
      select 1 from profiles p
      join teacher_assignments ta on ta.class_name = p.class_name
      where p.id = cocurricular_grades.student_id and ta.teacher_id = auth.uid()
    )
  );

-- 6. Exam Room & Seating Plan Generator
create table if not exists exam_seating (
  id bigint generated always as identity primary key,
  exam text not null,
  room_name text not null,
  capacity int not null default 24,
  class_names text not null,
  seats jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
alter table exam_seating enable row level security;

drop policy if exists "read exam seating" on exam_seating;
create policy "read exam seating" on exam_seating for select to authenticated
  using (is_manager() or is_staff());

drop policy if exists "manage exam seating" on exam_seating;
create policy "manage exam seating" on exam_seating for all to authenticated
  using (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.is_class_teacher = true)
  )
  with check (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.is_class_teacher = true)
  );

-- 7. School Maintenance / Issue Log
create table if not exists maintenance_issues (
  id bigint generated always as identity primary key,
  title text not null,
  location text not null,
  details text,
  photo_url text,
  priority text not null default 'Normal' check (priority in ('Normal','Urgent')),
  status text not null default 'pending' check (status in ('pending','in_progress','fixed')),
  reported_by_id uuid default auth.uid() references profiles on delete set null,
  reported_by text,
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table maintenance_issues enable row level security;

drop policy if exists "read maintenance" on maintenance_issues;
create policy "read maintenance" on maintenance_issues for select to authenticated
  using (is_manager() or is_staff());

drop policy if exists "staff report maintenance" on maintenance_issues;
create policy "staff report maintenance" on maintenance_issues for insert to authenticated
  with check (is_manager() or is_staff());

drop policy if exists "manager update maintenance" on maintenance_issues;
create policy "manager update maintenance" on maintenance_issues for update to authenticated
  using (is_manager()) with check (is_manager());

drop policy if exists "delete maintenance" on maintenance_issues;
create policy "delete maintenance" on maintenance_issues for delete to authenticated
  using (is_admin() or (reported_by_id = auth.uid() and status = 'pending'));

-- 8. Activity / Audit Log (tamper-evident: Principal/Developer read only; no updates/deletes)
create table if not exists audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid default auth.uid() references profiles on delete set null,
  actor_name text,
  actor_role text,
  action text not null,
  target text,
  details text,
  created_at timestamptz not null default now()
);
alter table audit_logs enable row level security;

drop policy if exists "admin read audit logs" on audit_logs;
create policy "admin read audit logs" on audit_logs for select to authenticated
  using (is_admin());

drop policy if exists "auth insert audit logs" on audit_logs;
create policy "auth insert audit logs" on audit_logs for insert to authenticated
  with check (actor_id = auth.uid());

-- Optional push notifications for doubt replies and badges (if push.sql is installed)
do $$
begin
  if exists (select 1 from pg_proc where proname = 'notify_push') then
    create or replace function push_doubt() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      if new.status = 'answered' and old.status is distinct from 'answered' then
        perform notify_push(jsonb_build_object('user', new.student_id), 'Doubt answered (' || new.subject || ')', coalesce(left(new.reply, 120), 'Check Vedians'));
      end if;
      return new;
    end $fn$;
    drop trigger if exists trg_push_doubt on student_doubts;
    create trigger trg_push_doubt after update on student_doubts for each row execute function push_doubt();

    create or replace function push_badge() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push(jsonb_build_object('user', new.student_id), 'New Star Badge!', new.title);
      return new;
    end $fn$;
    drop trigger if exists trg_push_badge on student_badges;
    create trigger trg_push_badge after insert on student_badges for each row execute function push_badge();
  end if;
end $$;
