-- Run once in Supabase > SQL Editor > New query > paste ALL > Run.
-- Ensures Web Push triggers cover EVERY module (Notices, Events, Holidays, Classwork/HW,
-- Syllabus, Remarks, Attendance, Results, Co-curricular, Fees & UTR, PTM, Timetable,
-- Exam Schedule, Toppers, Polls/Consent, Doubts, Star Badges, Gate Passes,
-- Teacher Leaves, Proxy Substitutions, Salary Slips, Complaints, Maintenance).
-- Matches send-push targets: {all:true}, {class:"..."}, {user:"uuid"}, {admins:true}.

do $$
begin
  if not exists (select 1 from pg_proc where proname = 'notify_push') then
    raise notice 'notify_push() not found — run push.sql first before push-all-triggers.sql';
    return;
  end if;

  -- 1. Holidays (All parents & staff)
  if to_regclass('public.school_holidays') is not null then
    create or replace function push_holiday() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push('{"all":true}'::jsonb, 'Holiday: ' || new.title, to_char(new.h_date, 'DD Mon YYYY') || coalesce(' · ' || new.note, ''));
      return new;
    end $fn$;
    drop trigger if exists trg_push_holiday on school_holidays;
    create trigger trg_push_holiday after insert or update on school_holidays for each row execute function push_holiday();
  end if;

  -- 2. Classwork / Homework (Targets exact class!)
  if to_regclass('public.classwork') is not null then
    create or replace function push_classwork() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push(jsonb_build_object('class', new.class_name), new.work_type || ': ' || new.subject, new.title || coalesce(' (Due ' || to_char(new.due_date, 'DD Mon') || ')', ''));
      return new;
    end $fn$;
    drop trigger if exists trg_push_classwork on classwork;
    create trigger trg_push_classwork after insert on classwork for each row execute function push_classwork();
  end if;

  -- 3. Syllabus Tracker (Targets exact class)
  if to_regclass('public.syllabus_topics') is not null then
    create or replace function push_syllabus() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      if TG_OP = 'UPDATE' and new.status = old.status and new.progress_pct = old.progress_pct then return new; end if;
      perform notify_push(jsonb_build_object('class', new.class_name), 'Syllabus: ' || new.subject, new.chapter || ' · ' || new.status || ' (' || new.progress_pct || '%)');
      return new;
    end $fn$;
    drop trigger if exists trg_push_syllabus on syllabus_topics;
    create trigger trg_push_syllabus after insert or update on syllabus_topics for each row execute function push_syllabus();
  end if;

  -- 4. Consent Forms & Polls (Targets whole school or exact class!)
  if to_regclass('public.school_polls') is not null then
    create or replace function push_poll() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    declare tgt jsonb;
    begin
      tgt := case when new.audience = 'all' then '{"all":true}'::jsonb else jsonb_build_object('class', new.audience) end;
      perform notify_push(tgt, case when new.kind = 'consent' then 'New Consent Form' else 'New School Poll' end, new.title);
      return new;
    end $fn$;
    drop trigger if exists trg_push_poll on school_polls;
    create trigger trg_push_poll after insert on school_polls for each row execute function push_poll();
  end if;

  -- 5. Co-Curricular Grades (Targets student/parent)
  if to_regclass('public.cocurricular_grades') is not null then
    create or replace function push_cocurricular() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push(jsonb_build_object('user', new.student_id), 'Co-curricular grade: ' || new.skill, new.exam || ' — Grade ' || new.grade);
      return new;
    end $fn$;
    drop trigger if exists trg_push_cocurricular on cocurricular_grades;
    create trigger trg_push_cocurricular after insert or update on cocurricular_grades for each row execute function push_cocurricular();
  end if;

  -- 6. Toppers Announced (Targets exact class)
  if to_regclass('public.toppers') is not null then
    create or replace function push_topper() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push(jsonb_build_object('class', new.class_name), 'Class Topper (' || new.class_name || ')', '#' || new.rank || ' ' || new.student_name || ' (' || new.percentage || '%)');
      return new;
    end $fn$;
    drop trigger if exists trg_push_topper on toppers;
    create trigger trg_push_topper after insert on toppers for each row execute function push_topper();
  end if;

  -- 7. Student Doubts (New doubt -> admins; Answered -> student)
  if to_regclass('public.student_doubts') is not null then
    create or replace function push_doubt() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      if TG_OP = 'INSERT' then
        perform notify_push('{"admins":true}'::jsonb, 'New doubt (' || new.subject || ')', coalesce(new.student_name, 'Student') || ': ' || left(new.question, 110));
      elsif new.status = 'answered' and old.status is distinct from 'answered' then
        perform notify_push(jsonb_build_object('user', new.student_id), 'Doubt answered (' || new.subject || ')', coalesce(left(new.reply, 120), 'Check Vedians'));
      end if;
      return new;
    end $fn$;
    drop trigger if exists trg_push_doubt on student_doubts;
    create trigger trg_push_doubt after insert or update on student_doubts for each row execute function push_doubt();
  end if;

  -- 8. Star Badges (Targets student/parent)
  if to_regclass('public.student_badges') is not null then
    create or replace function push_badge() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push(jsonb_build_object('user', new.student_id), 'New Star Badge!', new.title || coalesce(' · ' || new.reason, ''));
      return new;
    end $fn$;
    drop trigger if exists trg_push_badge on student_badges;
    create trigger trg_push_badge after insert on student_badges for each row execute function push_badge();
  end if;

  -- 9. Gate Passes (New -> admins; Approved/Rejected/Picked Up -> parent)
  if to_regclass('public.gate_passes') is not null then
    create or replace function push_gate_pass() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      if TG_OP = 'INSERT' then
        perform notify_push('{"admins":true}'::jsonb, 'Early pickup request', coalesce(new.student_name, 'Student') || ' (' || coalesce(new.class_name, '') || ') at ' || new.pickup_time);
      elsif new.status is distinct from old.status and new.status in ('approved', 'rejected', 'picked_up') then
        perform notify_push(jsonb_build_object('user', new.student_id), 'Gate pass ' || replace(new.status, '_', ' '), coalesce('Code ' || new.pass_code || ' · ', '') || new.pickup_date || ' ' || new.pickup_time);
      end if;
      return new;
    end $fn$;
    drop trigger if exists trg_push_gate_pass on gate_passes;
    create trigger trg_push_gate_pass after insert or update on gate_passes for each row execute function push_gate_pass();
  end if;

  -- 10. Fee UTR Submitted Notification to Admins (extends core push_fees behavior)
  if to_regclass('public.fees') is not null then
    create or replace function push_fee_utr_admin() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    declare nm text;
    begin
      if new.utr_no is not null and new.utr_no is distinct from old.utr_no and not coalesce(new.paid, false) then
        select full_name into nm from profiles where id = new.student_id;
        perform notify_push('{"admins":true}'::jsonb, 'UPI Payment Proof Submitted', coalesce(nm, 'Parent') || ' submitted UTR ' || new.utr_no || ' (Rs ' || new.amount || ')');
      end if;
      return new;
    end $fn$;
    drop trigger if exists trg_push_fee_utr_admin on fees;
    create trigger trg_push_fee_utr_admin after update on fees for each row execute function push_fee_utr_admin();
  end if;

  -- 11. Teacher Leave Requests (New -> admins; Approved/Rejected -> teacher)
  if to_regclass('public.teacher_leaves') is not null then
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
    create trigger trg_push_teacher_leave after insert or update on teacher_leaves for each row execute function push_teacher_leave();
  end if;

  -- 12. Substitution / Proxy Assignments (Targets substitute teacher)
  if to_regclass('public.substitutions') is not null then
    create or replace function push_substitution() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      perform notify_push(jsonb_build_object('user', new.sub_teacher_id), 'Proxy Period Assigned', to_char(new.sub_date, 'DD Mon') || ' · Period ' || new.period || ' (' || new.class_name || ')');
      return new;
    end $fn$;
    drop trigger if exists trg_push_substitution on substitutions;
    create trigger trg_push_substitution after insert or update on substitutions for each row execute function push_substitution();
  end if;

  -- 13. Salary Slips (Targets employee)
  if to_regclass('public.salary_slips') is not null then
    create or replace function push_salary_slip() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      if TG_OP = 'UPDATE' and new.paid = old.paid and new.net_pay = old.net_pay then return new; end if;
      perform notify_push(jsonb_build_object('user', new.staff_id), case when new.paid then 'Salary Paid' else 'Salary Slip Ready' end, new.month_ym || ' · Rs ' || new.net_pay);
      return new;
    end $fn$;
    drop trigger if exists trg_push_salary_slip on salary_slips;
    create trigger trg_push_salary_slip after insert or update on salary_slips for each row execute function push_salary_slip();
  end if;

  -- 14. Maintenance Issues (New -> admins; Status update -> reporter)
  if to_regclass('public.maintenance_issues') is not null then
    create or replace function push_maintenance() returns trigger
    language plpgsql security definer set search_path = public as $fn$
    begin
      if TG_OP = 'INSERT' then
        perform notify_push('{"admins":true}'::jsonb, 'Maintenance Issue: ' || new.priority, new.title || ' · ' || new.location);
      elsif new.status is distinct from old.status and new.reported_by_id is not null then
        perform notify_push(jsonb_build_object('user', new.reported_by_id), 'Maintenance ' || replace(new.status, '_', ' '), new.title || coalesce(' — ' || new.admin_note, ''));
      end if;
      return new;
    end $fn$;
    drop trigger if exists trg_push_maintenance on maintenance_issues;
    create trigger trg_push_maintenance after insert or update on maintenance_issues for each row execute function push_maintenance();
  end if;
end $$;
