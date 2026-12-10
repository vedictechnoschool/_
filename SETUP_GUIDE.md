# START HERE: the Supabase setup that makes everything work

Your website is already connected to your Supabase project (the URL and public key are in `supabase-client.js`). What is missing is the **database itself**. Until you create it, the admission form, logins and every portal page show errors. This takes about 10 minutes.

1. Open **setup-check.html** on your site (or on your computer). It lists what is ready and what is missing, with the fix next to each item.
2. Supabase dashboard > **SQL Editor** > New query. Open `sql/setup.sql` from this folder, copy ALL of it, paste, click **Run**. You should see "Success". Run it once. (If it says "already exists", it was already run.)
3. Open `setup-check.html` again. The first red items should now be green.
4. Create your own login: Authentication > Users > Add user, email `yourid@login.vedictechno.school` and a strong password, tick Auto Confirm. Then SQL Editor: `update profiles set role='developer' where login_id='yourid';`
5. For testing only: run `sql/example-users.sql` to get the 5 example logins and sample data. Delete them before going live (see the last lines of that file).
6. Try the admission form on `admission.html`, then log in on `login.html`.

## The admission form shows an error?
Almost always it means step 2 above has not been done yet (the form needs functions that `setup.sql` creates). The page now shows the technical message in small grey text under the friendly one. "Could not find the function ... in the schema cache" = run `setup.sql`. "Failed to fetch" = no internet or the Supabase project is paused (Supabase dashboard > Restore project).

## Already ran an earlier setup.sql? Upgrade steps
Do these if you set up Supabase with an older copy of this folder. (A brand new project just uses `sql/setup.sql`.)
1. SQL Editor > paste all of **`sql/upgrade-latest.sql`** > Run. It adds everything that was added since your first setup and is safe to run more than once. It does not touch your people, marks or fees.
2. Edge Functions > `school-admin` > paste the newest `supabase/functions/school-admin/index.ts` > Deploy. (Version 3: class teachers add their own students; the principal and developer add teachers and set logins.)
3. If you use push notifications: run `sql/push.sql` again (it is safe to repeat and keeps your secret) and redeploy `send-push` with the newest file.
4. Upload the new website files, then open `setup-check.html`. Every line should be green except the optional push line.

## Entering your students and teachers (no spreadsheet needed)
Everyone gets a random Login ID (like `vts7k2m9`) and a random 8-character password. The site shows them once so you can copy them or send them on WhatsApp. Nothing is typed twice.
1. **Teachers (principal or developer):** open People. In "Add a teacher" type the name and the teacher's phone. If the teacher is a class teacher, choose the class. Press Add teacher. Copy the Login ID and password (or press Send on WhatsApp) and give them to the teacher. Teachers who teach subjects: Admin > Teachers > "Add many assignments at once".
2. **Students (class teachers):** a class teacher opens **My students**, types the student's name and roll number (and the parent's phone if you want to WhatsApp the login), and presses Add student. The login details appear: Copy details, or Send on WhatsApp to the parent. The roll number moves to the next number automatically so you can type a whole class quickly.
   - The class teacher can only add students to their own class. The principal and developer can add to any class from People.
   - Copy the details straight away: the password cannot be shown again later. If a parent loses it, the class teacher presses **New password** next to the student's name.
3. **Principal and developer control every login:** People > **Login & password** beside anyone: choose a new Login ID and/or a new password (or press Generate). The principal cannot change a developer's login.
4. **Photos:** Admin > Bulk photos. Name each picture with the person's Login ID (`vts7k2m9.jpg`), select them all, upload. Or tap Photo beside one person in People.
5. **Fees:** Fees > "Add a fee to a whole class": choose the class (or all classes), fee name, amount and due date.
6. Class teachers add their class timetable, exam schedule and toppers; the principal adds PTM dates (Admin > PTM schedule) and events (News section).
7. Test with two or three real families before announcing it to everyone.

## Launch checklist (everything before the site goes live)
1. `setup.sql` run, `setup-check.html` all green (except optional items).
2. Your own principal and developer logins created; example accounts deleted; `sql/example-users.sql` removed from the public repository.
3. Authentication: turn OFF "Allow new users to sign up"; set Site URL to your real website address.
4. Deploy the `school-admin` function (it creates the accounts and resets logins), then add the teachers and let each class teacher add their students.
5. Admin > Teachers: give every teacher a class (class teacher) and/or a class + subject (subject teacher). People: check each teacher's phone number (parents use it to call or WhatsApp), and upload photos (one by one, or Admin > Bulk photos with files named after Login IDs, like adm1001.jpg).
6. Add the timetable and exam schedule (class teachers), fees (principal), PTM dates (Admin > PTM schedule), events and toppers (News section).
7. Reviews (Firebase): in the Firebase console check the Firestore rules allow only reading and adding reviews, and restrict the API key to your website address.
8. Contact form (Formspree): submit a test enquiry and confirm it reaches the school's email.
9. Hosting: upload the folder to GitHub Pages (or your host). Open the live address on a phone and test login, the notification pop-up, and printing an ID card.
10. Push notifications (optional): follow "Push notifications" below. iPhones need the site added to the Home Screen first.
11. Privacy: tell parents what is stored (names, attendance, marks, photos). Collect consent for photos. Hand out Login IDs and passwords privately.
12. Free Supabase projects pause after about a week without activity. For a live school site, check supabase.com/pricing and consider a paid plan so it never pauses, and export important data now and then (Developer console > Export JSON).

# Detailed reference: Supabase, SQL and logins

Run ONLY `sql/setup.sql` (if you ran an older version before, tell me and I will write an upgrade script) and (for testing) `sql/example-users.sql`. Do NOT run `sql/erp.sql`: it is an older, conflicting draft and will fail.

## 1. Preview without any setup
Open `login.html?demo`, tap a role. Sample data lives only in your browser. Demo mode switches off by itself once you add real keys (step 3).

## 2. Create the Supabase project
1. Go to supabase.com, sign up, click New project.
2. Name it, choose a database password (save it), region: Mumbai (closest to Odisha). Click Create and wait about 2 minutes.

## 3. Your two keys (already filled in)
Your project's URL and public anon key are already in `supabase-client.js`:
- Project URL: `https://jlorpqrllqebohckhwju.supabase.co` (the project id is the part before `.supabase.co`; it is also inside the anon key). You can confirm it in Supabase > Project Settings > API > Project URL.
- The anon key is meant to be public. NEVER paste the `service_role` key into any website file.
Firebase (reviews) and Formspree (contact form) stay exactly as they were.
To preview with sample data while the database is not ready, add `?demo` to a page address (for example `login.html?demo`).

## 4. Create the tables and security rules
1. SQL Editor > New query.
2. Open `sql/setup.sql`, copy everything, paste, click Run. Expect "Success. No rows returned".
3. Run it only once. "already exists" means it ran before.

## 5. Create the 4 example logins
1. SQL Editor > New query, paste all of `sql/example-users.sql`, Run.
2. You now have:

| Role | Login ID | Password |
|---|---|---|
| Student / parent (Class 5) | student | Student@123 |
| Class teacher (Class 5, plus Maths in Class 6) | teacher | Teacher@123 |
| Subject teacher (English, Classes 5 and 6) | subject | Subject@123 |
| Principal | principal | Principal@123 |
| Developer | developer | Developer@123 |

On the login page people type only the Login ID and password. Behind the scenes the website turns `student` into `student@login.vedictechno.school`, so no real email is needed and no email is ever sent.

3. If the SQL errors, create them by hand instead: Authentication > Users > Add user > Create new user. For the email type the Login ID followed by `@login.vedictechno.school` (for example `student@login.vedictechno.school`), and tick Auto Confirm User. Then in Table Editor > profiles set `role` (student, teacher, principal, developer) and, for the student, `class_name` = `Class 5`.
4. Before real use, delete them with the `delete from auth.users where email in (...)` line at the bottom of `sql/example-users.sql`.

## 6. Lock down sign-ups
Authentication > Sign In / Providers (or Settings): turn OFF "Allow new users to sign up". Accounts are created only by you and the school.
Authentication > URL Configuration: set Site URL to your website address.

## 7. Test
After login you stay on the school homepage: the public parts (login button, admissions, About, Facilities, Director's message and the enquiry form) disappear and only News, Gallery and Reviews stay below and your own school area appears at the top. You stay logged in until you press Log out.
Open your site's `login.html`, log in as each example Login ID. If a page is empty, check that the person's row in `profiles` has the right `role` and `class_name`.

## 8. Logins for every student
Handled by the add-student and add-teacher buttons described above in "Entering your students and teachers". It needs the `school-admin` function deployed (Edge Functions > Deploy a new function named `school-admin`, paste `supabase/functions/school-admin/index.ts`).

## 9. WhatsApp / SMS alerts (optional)
Create a Twilio account. Supabase > Edge Functions > Secrets: add `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM`. India SMS needs DLT registration; start with WhatsApp.

## Push notifications (optional, one-time setup)
Parents get a notification on their phone when: a notice or event is posted, their child is marked present or absent, marks or a teacher's remark are added, a fee is added or paid, or a parent-teacher meeting is scheduled.
1. Install Node.js (nodejs.org), then in a terminal run `npx web-push generate-vapid-keys`. It prints a Public Key and a Private Key. Keep the private key secret.
2. Paste the Public Key into `supabase-client.js` (`VAPID_PUBLIC_KEY`).
3. Supabase > Edge Functions > Secrets: add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (for example `mailto:you@gmail.com`) and `PUSH_SECRET` (make up a long random text).
4. Edge Functions > Deploy a new function > Via Editor. Name it exactly `send-push`, paste `supabase/functions/send-push/index.ts`, turn OFF "Verify JWT", Deploy.
5. Open `sql/push.sql`, replace `CHANGE-THIS-TO-A-LONG-RANDOM-TEXT` with the same `PUSH_SECRET`, then run it in the SQL Editor. If it complains about `pg_net`, enable it first under Database > Extensions.
6. On a phone: log in, tap "Turn on notifications", press Allow. On iPhone first open the site in Safari > Share > Add to Home Screen, then open it from that icon (iOS 16.4 or newer).
7. Test: as a teacher post a notice for the parent's class; the phone should buzz within seconds.
Each person turns notifications on once per device. Parents who never tap it get no notifications. With demo mode on, the same button shows a local "(Preview)" notification when something is posted in that browser.

## 10. Going live
Upload the folder to GitHub Pages. Before launch: delete the example accounts (step 5.4) and remove `sql/example-users.sql` from the public repository, because it contains passwords.

## Teacher access: class teachers and subject teachers
By default a new teacher can do nothing until the principal assigns them. Log in as principal > Teachers tab > pick the teacher, the class, and the role:
- Class teacher: that whole class. Posts notices (any subject, or to one student), marks attendance, edits the class timetable and exam schedule, enters all marks (report cards), writes remarks and complaints, and adds the class toppers. If the same teacher also teaches a subject (in this class or another), the principal adds a second row for them under Admin > Teachers: Subject teacher + subject. That row is what puts them in the timetable's teacher list and in My schedule.
- Subject teacher: one row per class and subject. Posts notices for their subject in that class only and sees their own schedule (which class, which period). No marks, report cards, attendance or class timetable.
Neither can post to the whole school, see fees, or touch other classes. Teachers cannot change the PTM schedule; only the principal or developer can. Only the principal and developer post school-wide notices. These limits are enforced by the database, not just hidden buttons.

## Timetables, exams, marks and photos
- The principal opens Home > Students (or Classes > Students by class) to see how many students are in each class and tap a class to see their names.
- Admit cards always print an exam timetable table. It fills in from the Exam schedule; if you leave the exam name empty it uses the next upcoming exam of that class, and if no schedule exists the table prints empty for hand writing.
- Class teacher: Class timetable (add each period; pick the subject and teacher from the list of that class's teachers) and Exam schedule (type one line per paper: date, subject, time; dates like 15/03/2027 work). The exam schedule prints on every admit card.
- Every teacher has My schedule: which class they teach in which period (built from the class timetables).
- Only the class teacher (or principal) enters marks. Subject teachers have no marks or report card section.
- Report cards show the child's photo and a grade table. To change the grade ranges, edit the GRADES list at the top of `printdocs.js`.
- Admin > Bulk photos: select many pictures named with each Login ID (adm1001.jpg) and they attach automatically to the right student; they then appear on ID cards, admit cards and report cards.

## Complaints, principal remarks and layout
- Parents: Learning > Complaint to principal. They choose who it is about (their child, a named teacher, or something else), write it, and see the principal's reply and status. Only the principal and developer can read complaints; teachers cannot.
- Principal and developer: Admin > Complaints (reply, mark seen or resolved; the Home card counts new ones) and Admin > Teacher remarks (give a teacher a remark: did well, needs improvement, general or complaint). The teacher sees it under My classes > Remarks from the principal and as a banner on Home.
- Layout: one pill for every section, wrapping onto rows (`NAV_MODE="pills"` at the top of `portal.js`). Set it to `"tiles"` for coloured tiles or `"groups"` for a few big sections with sub-sections inside.
- Reviews on the public homepage: visitors tap the stars, tap what they liked, and the site writes a review that is different every time (they can edit it or press "write it differently"). Reviews still go to your Firebase as before.
- ID cards print portrait at the standard credit-card size (54 x 86 mm, CR80) with a front and a back.

## Photos, teacher list and remarks
- Everyone can tap their round photo at the top to add a picture; the principal can upload one for anyone under Admin > People > Photo. Pictures are private (only logged-in people can load them) and show on ID cards, the teacher list and the top bar.
- Parents see "My teachers" under Learning: each teacher's photo, name, subject and Call / WhatsApp buttons, taken from the teacher's phone number in People.
- Teachers write a Remark (did well / needs improvement / general) for a student. The parent sees it under Learning > Remarks, gets a banner on the home screen and, if push is set up, a notification.
- A teacher or principal can send a notice to one student: choose "A specific student" under Send to, then tap the student's first letter or type a name.
- PTM: the principal adds meeting dates under Admin > PTM schedule. Everyone just sees the next one on their home screen.

## Printable documents
ID cards, admit cards, report cards and fee receipts print on school letterhead (logo, colours, watermark) from `printdocs.js`. Students print their own ID card and admit card under School > Documents; teachers and the principal print a whole class at once. Report cards are under Results and receipts under Fees. Photos are not stored yet, so each card has a box to stick a photo. To change the school address, phone or email on the documents, edit the first line of `printdocs.js`.

## Language (English, Hindi, Odia)
The menu, hero, admission form, login and portal tabs use hand-written translations. Everything else (About, Director's message, notices, labels) is translated by Google Translate, so it needs an internet connection to translate, and wording is automatic. Switching back to English reloads the page.

## Roles
Student (the parent's login) sees only their own child. Teacher: only the classes and subjects assigned to them (see above). Principal also manages people, admissions, bulk accounts and alerts. Developer can do everything, including the Developer console.

## Troubleshooting
- "Wrong login ID or password": check the ID is lowercase with no spaces; the account must exist in Authentication > Users with the email `ID@login.vedictechno.school`.
- Logged in but everything is empty: the `profiles` row has no role or class.
- "Database error querying schema": re-run step 5 or create the user from the dashboard instead.
- "relation already exists": setup.sql was already run.
