-- Run once in Supabase > SQL Editor > New query > paste ALL > Run.
-- Safe to run more than once (idempotent). Does not touch existing users, attendance, marks, or fees.

-- 1. Reviews moderation table (new reviews wait for Principal/Developer approval)
create table if not exists reviews (
  id bigint generated always as identity primary key,
  name text not null,
  rating int not null check (rating between 1 and 5),
  review text not null,
  approved boolean not null default false,
  created_at timestamptz not null default now()
);
alter table reviews enable row level security;
drop policy if exists "read approved reviews" on reviews;
create policy "read approved reviews" on reviews for select to anon, authenticated
  using (approved = true or is_admin());
drop policy if exists "submit review" on reviews;
create policy "submit review" on reviews for insert to anon, authenticated
  with check (approved = false and char_length(trim(name)) between 1 and 80 and char_length(trim(review)) between 3 and 300 and rating between 1 and 5);
drop policy if exists "admin manage reviews" on reviews;
create policy "admin manage reviews" on reviews for update to authenticated
  using (is_admin()) with check (is_admin());
drop policy if exists "admin delete reviews" on reviews;
create policy "admin delete reviews" on reviews for delete to authenticated
  using (is_admin());

-- 2. Dynamic Photo Gallery (managed from Admin > Gallery, displayed on public homepage)
create table if not exists gallery_photos (
  id bigint generated always as identity primary key,
  storage_path text,
  image_url text not null,
  caption text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
alter table gallery_photos enable row level security;
drop policy if exists "public read gallery" on gallery_photos;
create policy "public read gallery" on gallery_photos for select to anon, authenticated
  using (true);
drop policy if exists "admin write gallery" on gallery_photos;
create policy "admin write gallery" on gallery_photos for all to authenticated
  using (is_admin()) with check (is_admin());

insert into storage.buckets (id, name, public)
values ('gallery', 'gallery', true)
on conflict (id) do update set public = true;

drop policy if exists "public read gallery files" on storage.objects;
create policy "public read gallery files" on storage.objects for select to anon, authenticated
  using (bucket_id = 'gallery');
drop policy if exists "admin upload gallery files" on storage.objects;
create policy "admin upload gallery files" on storage.objects for insert to authenticated
  with check (bucket_id = 'gallery' and is_admin());
drop policy if exists "admin update gallery files" on storage.objects;
create policy "admin update gallery files" on storage.objects for update to authenticated
  using (bucket_id = 'gallery' and is_admin());
drop policy if exists "admin delete gallery files" on storage.objects;
create policy "admin delete gallery files" on storage.objects for delete to authenticated
  using (bucket_id = 'gallery' and is_admin());

-- 3. Fee Payment UPI QR & UTR Verification
alter table fees
  add column if not exists utr_no text,
  add column if not exists payment_note text,
  add column if not exists payment_submitted_at timestamptz;

create table if not exists school_settings (
  key text primary key,
  value text
);
alter table school_settings enable row level security;
drop policy if exists "read school settings" on school_settings;
create policy "read school settings" on school_settings for select to authenticated
  using (true);
drop policy if exists "admin write school settings" on school_settings;
create policy "admin write school settings" on school_settings for all to authenticated
  using (is_admin()) with check (is_admin());

drop policy if exists "student submit utr" on fees;
create policy "student submit utr" on fees for update to authenticated
  using (student_id = auth.uid() and coalesce(paid, false) = false)
  with check (student_id = auth.uid() and coalesce(paid, false) = false);

create or replace function guard_fee_student_update() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then
    new.student_id := old.student_id;
    new.title := old.title;
    new.amount := old.amount;
    new.due_date := old.due_date;
    new.paid := old.paid;
    new.paid_on := old.paid_on;
    new.receipt_no := old.receipt_no;
  end if;
  return new;
end $$;

drop trigger if exists trg_guard_fee_student_update on fees;
create trigger trg_guard_fee_student_update
  before update on fees for each row
  execute function guard_fee_student_update();

-- 4. Admissions: allow 'enrolled' status for 1-click enrollment
do $$
declare cname text;
begin
  for cname in
    select conname from pg_constraint
    where conrelid = 'public.admissions'::regclass and contype = 'c' and pg_get_constraintdef(oid) ilike '%status%'
  loop
    execute format('alter table public.admissions drop constraint %I', cname);
  end loop;
end $$;

alter table public.admissions
  add constraint admissions_status_check
  check (status in ('new','contacted','visit_scheduled','offered','waitlisted','declined','enrolled'));

-- 5. Teacher Leave Requests (Teacher -> Principal / Developer)
create table if not exists teacher_leaves (
  id bigint generated always as identity primary key,
  teacher_id uuid not null default auth.uid() references profiles on delete cascade,
  teacher_name text,
  from_date date not null,
  to_date date not null,
  leave_type text not null default 'Casual',
  reason text not null,
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  admin_reply text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);
alter table teacher_leaves enable row level security;
drop policy if exists "read teacher leaves" on teacher_leaves;
create policy "read teacher leaves" on teacher_leaves for select to authenticated
  using (is_admin() or (is_staff() and teacher_id = auth.uid()));
drop policy if exists "teacher submit leave" on teacher_leaves;
create policy "teacher submit leave" on teacher_leaves for insert to authenticated
  with check (is_staff() and teacher_id = auth.uid() and status = 'pending' and admin_reply is null);
drop policy if exists "admin update teacher leave" on teacher_leaves;
create policy "admin update teacher leave" on teacher_leaves for update to authenticated
  using (is_admin()) with check (is_admin());
drop policy if exists "delete teacher leave" on teacher_leaves;
create policy "delete teacher leave" on teacher_leaves for delete to authenticated
  using (is_admin() or (teacher_id = auth.uid() and status = 'pending'));

-- Optional push notifications for teacher leave requests (only if push.sql was already installed)
do $$
begin
  if exists (select 1 from pg_proc where proname = 'notify_push') then
    create or replace function push_teacher_leave() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      if TG_OP = 'INSERT' then
        perform notify_push('{"admins":true}'::jsonb, 'Teacher leave request', coalesce(new.teacher_name, 'A teacher') || ' (' || new.from_date || ' to ' || new.to_date || ')');
      elsif new.status is distinct from old.status and new.status in ('approved', 'rejected') then
        perform notify_push(jsonb_build_object('user', new.teacher_id), 'Leave request ' || new.status, coalesce(new.admin_reply, new.from_date || ' to ' || new.to_date));
      end if;
      return new;
    end $fn$;

    drop trigger if exists trg_push_teacher_leave on teacher_leaves;
    create trigger trg_push_teacher_leave
      after insert or update on teacher_leaves for each row
      execute function push_teacher_leave();
  end if;
end $$;
