-- EXAMPLE logins (login IDs: student, teacher, subject, principal, developer) for TESTING. Run once, AFTER setup.sql: Supabase > SQL Editor > New query > paste > Run.
--   student      Student@123     (parent / student, Class 5)
--   teacher       Teacher@123
--   subject       Subject@123     (subject teacher: English, Classes 5 and 6)
--   principal     Principal@123
--   developer     Developer@123
-- WARNING: these passwords are known to anyone who reads this file. Delete the accounts before real use (last lines).

do $$
declare r record; uid uuid;
begin
  for r in select * from (values
    ('student@login.vedictechno.school',   'Student@123',   'Aarav Sahoo',   'student',   'Class 5', 1,    '+919800000001'),
    ('teacher@login.vedictechno.school',   'Teacher@123',   'Mrs. Mishra',   'teacher',   null,      null, '+919800000002'),
    ('subject@login.vedictechno.school',   'Subject@123',   'Mr. Panda',     'teacher',   null,      null, '+919800000004'),
    ('principal@login.vedictechno.school', 'Principal@123', 'Principal',     'principal', null,      null, null),
    ('developer@login.vedictechno.school', 'Developer@123', 'Developer',     'developer', null,      null, null)
  ) as t(email, pw, full_name, user_role, class_name, roll_no, phone) loop
    select id into uid from auth.users where email = r.email;
    if uid is null then
      uid := gen_random_uuid();
      insert into auth.users(instance_id,id,aud,role,email,encrypted_password,email_confirmed_at,raw_app_meta_data,raw_user_meta_data,created_at,updated_at,confirmation_token,recovery_token,email_change_token_new,email_change)
      values('00000000-0000-0000-0000-000000000000',uid,'authenticated','authenticated',r.email,crypt(r.pw,gen_salt('bf')),now(),'{"provider":"email","providers":["email"]}',jsonb_build_object('full_name',r.full_name),now(),now(),'','','','');
      insert into auth.identities(id,user_id,provider_id,identity_data,provider,last_sign_in_at,created_at,updated_at)
      values(gen_random_uuid(),uid,uid::text,jsonb_build_object('sub',uid::text,'email',r.email),'email',now(),now(),now());
    end if;
    update public.profiles set full_name=r.full_name, role=r.user_role, class_name=r.class_name, roll_no=r.roll_no, phone=r.phone where id=uid;
  end loop;
end $$;

-- Teacher scope: Mrs. Mishra is class teacher of Class 5 and teaches Maths in Class 6; Mr. Panda teaches English in Classes 5 and 6.
insert into teacher_assignments(teacher_id,class_name,subject,is_class_teacher) select id,'Class 5',null,true from profiles where full_name='Mrs. Mishra' and role='teacher';
insert into teacher_assignments(teacher_id,class_name,subject,is_class_teacher) select id,'Class 6','Maths',false from profiles where full_name='Mrs. Mishra' and role='teacher';
insert into teacher_assignments(teacher_id,class_name,subject,is_class_teacher) select id,c,'English',false from profiles, (values ('Class 5'),('Class 6')) as k(c) where full_name='Mr. Panda' and role='teacher';

-- A little sample data so the portal is not empty (run once)
insert into notices(title,body,audience,author_name) values
  ('Welcome to the school portal','Notices, attendance, fees and results will appear here.','all','Principal'),
  ('Class 5 science project','Bring chart paper and markers on Thursday.','Class 5','Mrs. Mishra');
insert into events(title,event_date,details) values ('Annual Day', current_date+14, 'Cultural programme from 4 PM.');
insert into timetable(class_name,day,period,time,subject,teacher,teacher_id) select 'Class 5','Monday',1,'9:00-9:45','Maths',full_name,id from profiles where full_name='Mrs. Mishra' and role='teacher';
insert into timetable(class_name,day,period,time,subject,teacher,teacher_id) select 'Class 5','Monday',2,'9:45-10:30','English',full_name,id from profiles where full_name='Mr. Panda' and role='teacher';
insert into timetable(class_name,day,period,time,subject,teacher,teacher_id) select 'Class 6','Monday',1,'9:00-9:45','English',full_name,id from profiles where full_name='Mr. Panda' and role='teacher';
insert into timetable(class_name,day,period,time,subject,teacher,teacher_id) select 'Class 6','Monday',2,'9:45-10:30','Maths',full_name,id from profiles where full_name='Mrs. Mishra' and role='teacher';
insert into exam_schedule(class_name,exam,exam_date,subject,exam_time) values
  ('Class 5','Half Yearly Exam',current_date+21,'English','9:00-11:00'),('Class 5','Half Yearly Exam',current_date+22,'Maths','9:00-11:00'),
  ('Class 5','Half Yearly Exam',current_date+23,'Science','9:00-11:00'),('Class 5','Half Yearly Exam',current_date+24,'Hindi','9:00-11:00'),
  ('Class 5','Half Yearly Exam',current_date+25,'Social Science','9:00-11:00'),('Class 5','Half Yearly Exam',current_date+28,'Computer','9:00-10:30'),
  ('Class 5','Half Yearly Exam',current_date+29,'General Knowledge','9:00-10:30');
insert into fees(student_id,title,amount,due_date) select id,'Term 1',6500,current_date+10 from profiles where full_name='Aarav Sahoo' and role='student';
insert into results(student_id,exam,subject,marks,max_marks) select p.id,'Unit Test 1',s.subject,s.marks,100 from profiles p, (values ('Maths',88),('English',79),('Science',92)) as s(subject,marks) where p.full_name='Aarav Sahoo' and p.role='student';

insert into ptm_dates(class_name,ptm_date,ptm_time,note) values ('all', current_date+9, '10:00 AM', 'Classes 1 to 10');
insert into diary(student_id,note,kind,teacher_name) select id,'Aarav did very well in the class quiz today.','good','Mrs. Mishra' from profiles where full_name='Aarav Sahoo' and role='student';
insert into toppers(class_name,rank,student_id,student_name,exam,percentage) select 'Class 5',1,id,full_name,'Unit Test 1',94 from profiles where full_name='Aarav Sahoo' and role='student';

-- BEFORE REAL USE, remove the example accounts (profiles are removed automatically):
-- delete from auth.users where email in ('student@login.vedictechno.school','teacher@login.vedictechno.school','subject@login.vedictechno.school','principal@login.vedictechno.school','developer@login.vedictechno.school');
