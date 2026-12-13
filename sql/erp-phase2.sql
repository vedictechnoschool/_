-- Run once in Supabase > SQL Editor > New query > paste ALL > Run.
-- Idempotent migration for Vedians ERP Phase 2 features:
-- Classwork/Homework Diary, Syllabus Tracker, Substitution Planner, Gate Pass,
-- Student Health Card, Bus Route Linking, Fee Concessions & Proof Upload,
-- Staff Attendance & Salary Slips, Yearly Holidays Calendar, Consent Forms & Polls.

-- 1. Profile extensions: student health card, bus route link, fee concession
alter table profiles
  add column if not exists bus_route_id bigint references transport(id) on delete set null,
  add column if not exists bus_stop text,
  add column if not exists fee_concession_pct numeric not null default 0,
  add column if not exists fee_concession_amt numeric not null default 0,
  add column if not exists concession_note text,
  add column if not exists allergies text,
  add column if not exists medical_notes text,
  add column if not exists emergency_contact text,
  add column if not exists doctor_info text,
  add column if not exists height_cm text,
  add column if not exists weight_kg text,
  add column if not exists health_updated_at timestamptz;

drop policy if exists "student update own health fields" on profiles;
create policy "student update own health fields" on profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create or replace function guard_profile_self_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_manager() and not is_admin() then
    -- Non-managers updating their own row cannot escalate role/class/concession/bus/login
    if new.id = auth.uid() then
      new.role := old.role;
      new.class_name := old.class_name;
      new.roll_no := old.roll_no;
      new.login_id := old.login_id;
      new.admission_no := old.admission_no;
      new.bus_route_id := old.bus_route_id;
      new.bus_stop := old.bus_stop;
      new.fee_concession_pct := old.fee_concession_pct;
      new.fee_concession_amt := old.fee_concession_amt;
      new.concession_note := old.concession_note;
    end if;
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_profile_self_update on profiles;
create trigger trg_guard_profile_self_update
  before update on profiles for each row
  execute function guard_profile_self_update();

-- Allow class teachers to update health fields of students in their class
drop policy if exists "class teacher update student health" on profiles;
create policy "class teacher update student health" on profiles for update to authenticated
  using (
    role = 'student' and exists (
      select 1 from teacher_assignments ta
      where ta.teacher_id = auth.uid() and ta.class_name = profiles.class_name and ta.is_class_teacher = true
    )
  )
  with check (role = 'student');

-- 2. Fees extensions: UPI proof screenshot & discount tracking
alter table fees
  add column if not exists proof_url text,
  add column if not exists discount_applied numeric not null default 0;

-- Storage bucket for classwork attachments & fee payment proofs
insert into storage.buckets (id, name, public)
values ('erp_files', 'erp_files', true)
on conflict (id) do update set public = true;

drop policy if exists "public read erp files" on storage.objects;
create policy "public read erp files" on storage.objects for select to anon, authenticated
  using (bucket_id = 'erp_files');

drop policy if exists "auth upload erp files" on storage.objects;
create policy "auth upload erp files" on storage.objects for insert to authenticated
  with check (bucket_id = 'erp_files');

drop policy if exists "auth update erp files" on storage.objects;
create policy "auth update erp files" on storage.objects for update to authenticated
  using (bucket_id = 'erp_files');

drop policy if exists "admin delete erp files" on storage.objects;
create policy "admin delete erp files" on storage.objects for delete to authenticated
  using (bucket_id = 'erp_files' and (is_manager() or is_staff()));

-- 3. Classwork & Homework Diary
create table if not exists classwork (
  id bigint generated always as identity primary key,
  class_name text not null,
  subject text not null,
  work_type text not null default 'Homework' check (work_type in ('Classwork','Homework')),
  title text not null,
  details text not null,
  due_date date,
  attachment_url text,
  teacher_id uuid default auth.uid() references profiles on delete set null,
  teacher_name text,
  created_at timestamptz not null default now()
);
alter table classwork enable row level security;

drop policy if exists "read classwork" on classwork;
create policy "read classwork" on classwork for select to authenticated
  using (
    is_manager() or is_staff()
    or exists (select 1 from profiles p where p.id = auth.uid() and p.class_name = classwork.class_name)
  );

drop policy if exists "write classwork" on classwork;
create policy "write classwork" on classwork for all to authenticated
  using (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = classwork.class_name)
  )
  with check (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = classwork.class_name)
  );

create table if not exists classwork_done (
  id bigint generated always as identity primary key,
  classwork_id bigint not null references classwork(id) on delete cascade,
  student_id uuid not null default auth.uid() references profiles on delete cascade,
  done_at timestamptz not null default now(),
  unique (classwork_id, student_id)
);
alter table classwork_done enable row level security;

drop policy if exists "read classwork done" on classwork_done;
create policy "read classwork done" on classwork_done for select to authenticated
  using (student_id = auth.uid() or is_manager() or is_staff());

drop policy if exists "student toggle classwork done" on classwork_done;
create policy "student toggle classwork done" on classwork_done for all to authenticated
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

-- 4. Syllabus Tracker
create table if not exists syllabus_topics (
  id bigint generated always as identity primary key,
  class_name text not null,
  subject text not null,
  chapter text not null,
  status text not null default 'Pending' check (status in ('Pending','Ongoing','Completed')),
  progress_pct int not null default 0 check (progress_pct between 0 and 100),
  notes text,
  updated_by uuid default auth.uid() references profiles on delete set null,
  updated_at timestamptz not null default now()
);
alter table syllabus_topics enable row level security;

drop policy if exists "read syllabus" on syllabus_topics;
create policy "read syllabus" on syllabus_topics for select to authenticated
  using (
    is_manager() or is_staff()
    or exists (select 1 from profiles p where p.id = auth.uid() and p.class_name = syllabus_topics.class_name)
  );

drop policy if exists "write syllabus" on syllabus_topics;
create policy "write syllabus" on syllabus_topics for all to authenticated
  using (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = syllabus_topics.class_name)
  )
  with check (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = syllabus_topics.class_name)
  );

-- 5. Substitution / Proxy Teacher Planner (Principal / Developer manage; teachers view)
create table if not exists substitutions (
  id bigint generated always as identity primary key,
  sub_date date not null,
  class_name text not null,
  period int not null,
  subject text,
  absent_teacher_id uuid references profiles on delete set null,
  absent_teacher_name text,
  sub_teacher_id uuid not null references profiles on delete cascade,
  sub_teacher_name text,
  note text,
  created_at timestamptz not null default now(),
  unique (sub_date, class_name, period)
);
alter table substitutions enable row level security;

drop policy if exists "read substitutions" on substitutions;
create policy "read substitutions" on substitutions for select to authenticated
  using (is_admin() or is_manager() or is_staff());

drop policy if exists "admin manage substitutions" on substitutions;
create policy "admin manage substitutions" on substitutions for all to authenticated
  using (is_admin()) with check (is_admin());

-- 6. Early Pickup / Gate Pass
create table if not exists gate_passes (
  id bigint generated always as identity primary key,
  student_id uuid not null default auth.uid() references profiles on delete cascade,
  student_name text,
  class_name text,
  pickup_date date not null,
  pickup_time text not null,
  person_name text not null,
  person_relation text not null,
  person_phone text,
  reason text not null,
  pass_code text,
  status text not null default 'pending' check (status in ('pending','approved','rejected','picked_up')),
  reviewed_by text,
  created_at timestamptz not null default now()
);
alter table gate_passes enable row level security;

drop policy if exists "read gate passes" on gate_passes;
create policy "read gate passes" on gate_passes for select to authenticated
  using (
    student_id = auth.uid() or is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = gate_passes.class_name and ta.is_class_teacher = true)
  );

drop policy if exists "student submit gate pass" on gate_passes;
create policy "student submit gate pass" on gate_passes for insert to authenticated
  with check (student_id = auth.uid() and status = 'pending');

drop policy if exists "staff review gate pass" on gate_passes;
create policy "staff review gate pass" on gate_passes for update to authenticated
  using (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = gate_passes.class_name and ta.is_class_teacher = true)
  )
  with check (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = gate_passes.class_name and ta.is_class_teacher = true)
  );

drop policy if exists "delete gate pass" on gate_passes;
create policy "delete gate pass" on gate_passes for delete to authenticated
  using (is_manager() or (student_id = auth.uid() and status = 'pending'));

-- 7. Staff Attendance & Salary Slips (Principal / Developer manage; staff view own)
create table if not exists staff_attendance (
  id bigint generated always as identity primary key,
  staff_id uuid not null references profiles on delete cascade,
  on_date date not null,
  status text not null default 'present' check (status in ('present','absent','half_day','leave')),
  note text,
  unique (staff_id, on_date)
);
alter table staff_attendance enable row level security;

drop policy if exists "read staff attendance" on staff_attendance;
create policy "read staff attendance" on staff_attendance for select to authenticated
  using (is_admin() or staff_id = auth.uid());

drop policy if exists "admin manage staff attendance" on staff_attendance;
create policy "admin manage staff attendance" on staff_attendance for all to authenticated
  using (is_admin()) with check (is_admin());

create table if not exists staff_salaries (
  staff_id uuid primary key references profiles on delete cascade,
  basic_pay numeric not null default 0,
  allowances numeric not null default 0,
  deductions numeric not null default 0,
  bank_note text,
  updated_at timestamptz not null default now()
);
alter table staff_salaries enable row level security;

drop policy if exists "read staff salary config" on staff_salaries;
create policy "read staff salary config" on staff_salaries for select to authenticated
  using (is_admin() or staff_id = auth.uid());

drop policy if exists "admin manage staff salary config" on staff_salaries;
create policy "admin manage staff salary config" on staff_salaries for all to authenticated
  using (is_admin()) with check (is_admin());

create table if not exists salary_slips (
  id bigint generated always as identity primary key,
  staff_id uuid not null references profiles on delete cascade,
  staff_name text,
  designation text,
  month_ym text not null,
  working_days int not null default 26,
  present_days numeric not null default 0,
  half_days int not null default 0,
  absent_days int not null default 0,
  paid_leaves int not null default 0,
  gross_pay numeric not null default 0,
  deductions numeric not null default 0,
  net_pay numeric not null default 0,
  paid boolean not null default false,
  paid_on date,
  created_at timestamptz not null default now(),
  unique (staff_id, month_ym)
);
alter table salary_slips enable row level security;

drop policy if exists "read salary slips" on salary_slips;
create policy "read salary slips" on salary_slips for select to authenticated
  using (is_admin() or staff_id = auth.uid());

drop policy if exists "admin manage salary slips" on salary_slips;
create policy "admin manage salary slips" on salary_slips for all to authenticated
  using (is_admin()) with check (is_admin());

-- 8. Yearly Holiday & Academic Calendar
create table if not exists school_holidays (
  id bigint generated always as identity primary key,
  h_date date not null unique,
  title text not null,
  kind text not null default 'public' check (kind in ('public','school','vacation')),
  note text
);
alter table school_holidays enable row level security;

drop policy if exists "read holidays" on school_holidays;
create policy "read holidays" on school_holidays for select to authenticated
  using (true);

drop policy if exists "manager write holidays" on school_holidays;
create policy "manager write holidays" on school_holidays for all to authenticated
  using (is_manager()) with check (is_manager());

-- 9. Digital Consent Forms & Quick Polls
create table if not exists school_polls (
  id bigint generated always as identity primary key,
  title text not null,
  details text,
  kind text not null default 'consent' check (kind in ('consent','poll')),
  audience text not null default 'all',
  options jsonb not null default '["Yes, I consent","No"]'::jsonb,
  closes_on date,
  created_by uuid default auth.uid() references profiles on delete set null,
  author_name text,
  created_at timestamptz not null default now()
);
alter table school_polls enable row level security;

drop policy if exists "read polls" on school_polls;
create policy "read polls" on school_polls for select to authenticated
  using (
    is_manager() or is_staff() or audience = 'all'
    or exists (select 1 from profiles p where p.id = auth.uid() and p.class_name = school_polls.audience)
  );

drop policy if exists "write polls" on school_polls;
create policy "write polls" on school_polls for all to authenticated
  using (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = school_polls.audience and ta.is_class_teacher = true)
  )
  with check (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = school_polls.audience and ta.is_class_teacher = true)
  );

create table if not exists poll_responses (
  id bigint generated always as identity primary key,
  poll_id bigint not null references school_polls(id) on delete cascade,
  student_id uuid not null default auth.uid() references profiles on delete cascade,
  student_name text,
  class_name text,
  choice text not null,
  note text,
  responded_at timestamptz not null default now(),
  unique (poll_id, student_id)
);
alter table poll_responses enable row level security;

drop policy if exists "read poll responses" on poll_responses;
create policy "read poll responses" on poll_responses for select to authenticated
  using (student_id = auth.uid() or is_manager() or is_staff());

drop policy if exists "submit poll response" on poll_responses;
create policy "submit poll response" on poll_responses for all to authenticated
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

-- Optional push notifications for classwork, gate passes, and polls (when push.sql is installed)
do $$
begin
  if exists (select 1 from pg_proc where proname = 'notify_push') then
    create or replace function push_classwork() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push(jsonb_build_object('audience', new.class_name), new.work_type || ': ' || new.subject, new.title);
      return new;
    end $fn$;
    drop trigger if exists trg_push_classwork on classwork;
    create trigger trg_push_classwork after insert on classwork for each row execute function push_classwork();

    create or replace function push_gate_pass() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      if TG_OP = 'INSERT' then
        perform notify_push('{"admins":true}'::jsonb, 'Early pickup request', coalesce(new.student_name,'Student') || ' (' || coalesce(new.class_name,'') || ') at ' || new.pickup_time);
      elsif new.status is distinct from old.status and new.status in ('approved','rejected','picked_up') then
        perform notify_push(jsonb_build_object('user', new.student_id), 'Gate pass ' || replace(new.status,'_',' '), coalesce(new.pass_code,'') || ' · ' || new.pickup_date || ' ' || new.pickup_time);
      end if;
      return new;
    end $fn$;
    drop trigger if exists trg_push_gate_pass on gate_passes;
    create trigger trg_push_gate_pass after insert or update on gate_passes for each row execute function push_gate_pass();

    create or replace function push_poll() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push(jsonb_build_object('audience', new.audience), case when new.kind='consent' then 'Consent form' else 'School poll' end, new.title);
      return new;
    end $fn$;
    drop trigger if exists trg_push_poll on school_polls;
    create trigger trg_push_poll after insert on school_polls for each row execute function push_poll();
  end if;
end $$;
