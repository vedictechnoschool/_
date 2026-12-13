# Setup & Go-Live Guide (100% Free Stack)

> Delete `SETUP.md`, `sql/`, and `supabase/` before your final push to GitHub Pages.

---

## 1. Supabase Database Upgrade (Required)
1. Open **Supabase Dashboard > SQL Editor > New query**.
2. Paste all of `sql/upgrade-features.sql` and click **Run** (expects *Success*).
   - Adds student ID card fields (`admission_no`, `blood_group`, `dob`, `parent_name`, `address`), `admin` role + RLS, `reviews` moderation, `gallery_photos` + `gallery` bucket, fee UPI/UTR verification, `enrolled` admission status, and `teacher_leaves`.
3. Then open a New query, paste all of `sql/erp-phase2.sql`, and click **Run** (expects *Success*).
   - Adds `classwork`, `classwork_done`, `syllabus_topics`, `substitutions`, `gate_passes`, student `health` & `bus_route_id` / `fee_concession` profile fields, `erp_files` bucket, `staff_attendance` / `staff_salaries` / `salary_slips`, `school_holidays`, and `school_polls` / `poll_responses`.
4. Then open a New query, paste all of `sql/erp-phase3.sql`, and click **Run** (expects *Success*).
   - Adds `student_badges`, `todays_birthdays()`, `notice_reads`, `student_doubts`, `cocurricular_grades`, `exam_seating`, `maintenance_issues`, and `audit_logs`.

---

## 2. Supabase Edge Functions (Free)
1. **`school-admin` (v6 — Required):**
   - Go to **Edge Functions > `school-admin`** (create it if missing).
   - Paste all of `supabase/functions/school-admin/index.ts`, keep **Verify JWT** ON, and click **Deploy**.
2. **`send-push` (100% Free Phone Push Notifications):**
   - Create/open Edge Function named `send-push`.
   - Paste all of `supabase/functions/send-push/index.ts`, turn **OFF** **Verify JWT** (protected by `x-push-secret`), and click **Deploy**.
3. **Remove Paid Functions (if you deployed them earlier):**
   - In **Supabase > Edge Functions**, delete **`send-alert`** (no longer used).
   - In **Supabase > Edge Functions > Secrets**, delete any `TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM`, `TWILIO_WHATSAPP_FROM`, or `TWILIO_VOICE_FROM` secrets.

---

## 3. Free Push Notification System Setup
1. **VAPID Keys:**
   - `VAPID_PUBLIC_KEY` is already set in `supabase-client.js`.
   - If you do not have the matching Private Key, run `npx web-push generate-vapid-keys`, put the new Public Key in `supabase-client.js`, and keep the Private Key secret.
2. **Edge Function Secrets (`Supabase > Edge Functions > Secrets`):**
   - `VAPID_PUBLIC_KEY` — same key as in `supabase-client.js`
   - `VAPID_PRIVATE_KEY` — your private VAPID key
   - `VAPID_SUBJECT` — e.g. `mailto:vedictechnoschool@gmail.com`
   - `PUSH_SECRET` — any long random text (e.g. 32+ characters)
3. **Database Extensions & Triggers (`sql/push.sql`):**
   - Under **Supabase > Database > Extensions**, enable **`pg_net`** (and enable **`pg_cron`** if you want automatic 9:05 AM IST absent alerts and 1st/10th/20th monthly fee-due alerts).
   - Open `sql/push.sql`, replace `CHANGE-THIS-TO-A-LONG-RANDOM-TEXT` with your exact `PUSH_SECRET`, paste into **SQL Editor**, and click **Run**.
   - *(You can also send monthly fee due push notifications anytime with one tap inside **Fees**.)*

---

## 4. Free Call, WhatsApp & Free Alternatives
- **Already Built-In (100% Free):**
  - **1-Tap Call (`tel:`) & WhatsApp (`wa.me`)** buttons appear inside **Fees**, **People / Students**, **Admissions**, **Attendance**, and **Alerts > Direct Call & WhatsApp**, opening your phone's own Dialer or WhatsApp with the message pre-filled.
  - **Free Portal & Web Push Broadcasts** work inside **Notices** and **Alerts** via `send-push` (unlimited, zero cost).
- **Other 100% Free Alternatives (if you ever want automated chat/email):**
  - **Telegram Bot API:** 100% free unlimited automated alerts if parents subscribe to your school Telegram bot.
  - **Free Email APIs (e.g., Brevo 300/day free or Resend 3,000/month free)** for email fee receipts/alerts.

---

## 5. Auth Cleanup, Firebase & Final Checks
1. **Delete Example Users (`SQL Editor > New query`):**
   ```sql
   delete from auth.users
   where email in (
     'student@login.vedictechno.school',
     'teacher@login.vedictechno.school',
     'subject@login.vedictechno.school',
     'principal@login.vedictechno.school',
     'developer@login.vedictechno.school'
   );
   ```
2. **Clean Test Rows:** Delete sample/test rows in **Table Editor** (`notices`, `events`, `admissions`, `toppers`, `ptm_dates`).
3. **Lock Sign-ups & Set Site URL:** **Authentication > Sign In / Providers** > turn **OFF** *"Allow new users to sign up"*. **Authentication > URL Configuration** > set **Site URL** to `https://vedictechnoschool.co.in/` (and add `https://www.vedictechnoschool.co.in/**` to Redirect URLs).
4. **Firebase (`vedic-techno-school-fd82d`):** Set Firestore Rules so `reviews` only allows `read` and validated `create` (`update, delete: if false`), and restrict the Firebase API key in Google Cloud Console to `https://vedictechnoschool.co.in/*` and `https://www.vedictechnoschool.co.in/*`.
5. **Upload Principal Signature & UPI ID:** Log in as Principal/Developer > **Documents** (upload Principal signature) and **Fees > UPI Payment QR Settings**.
6. **Final Repo Cleanup:** Delete `SETUP.md`, `sql/`, and `supabase/` before your final push/deploy to `vedictechnoschool.co.in`.
