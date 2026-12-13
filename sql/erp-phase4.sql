-- Run once in Supabase > SQL Editor > New query > paste ALL > Run.
-- Idempotent migration for Vedians ERP Phase 4: Question Paper & Exam Readiness Tracker.
-- (Auto Report Remarks, Monthly Digest, Early-Warning Radar, and Memory Timeline reuse existing tables.)

create table if not exists exam_papers (
  id bigint generated always as identity primary key,
  exam text not null,
  class_name text not null,
  subject text not null,
  teacher_id uuid default auth.uid() references profiles on delete set null,
  teacher_name text,
  status text not null default 'Pending' check (status in ('Pending','Submitted','Checked','Printed')),
  paper_url text,
  note text,
  updated_at timestamptz not null default now(),
  unique (exam, class_name, subject)
);
alter table exam_papers enable row level security;

-- Strictly staff-only: students/parents can NEVER read draft/submitted question papers
drop policy if exists "staff read exam papers" on exam_papers;
create policy "staff read exam papers" on exam_papers for select to authenticated
  using (is_manager() or is_staff());

drop policy if exists "staff write exam papers" on exam_papers;
create policy "staff write exam papers" on exam_papers for all to authenticated
  using (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = exam_papers.class_name)
  )
  with check (
    is_manager()
    or exists (select 1 from teacher_assignments ta where ta.teacher_id = auth.uid() and ta.class_name = exam_papers.class_name)
  );
