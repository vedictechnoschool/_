# Setup & Go-Live Guide (Brief Checklist)

> Delete `SETUP.md`, `sql/`, and `supabase/` before your final push to GitHub Pages.

---

## 1. Supabase Database Upgrade (Required)
1. Open **Supabase Dashboard > SQL Editor > New query**.
2. Paste all of `sql/upgrade-features.sql` and click **Run** (expects *Success*).
   - Adds student ID card fields (`admission_no`, `blood_group`, `dob`, `parent_name`, `address`), `admin` role + RLS, `reviews` moderation, `gallery_photos` + `gallery` bucket, fee UPI/UTR verification, `enrolled` admission status, and `teacher_leaves`.

---

## 2. Supabase Edge Functions
1. **`school-admin` (v5 — Required):**
   - Go to **Edge Functions > `school-admin`** (create it if missing).
   - Paste all of `supabase/functions/school-admin/index.ts`, keep **Verify JWT** ON, and click **Deploy**.
2. **`send-push` (For Phone Push Notifications):**
   - Create/open Edge Function named `send-push`.
   - Paste all of `supabase/functions/send-push/index.ts`, turn **OFF** **Verify JWT**, and click **Deploy**.
3. **`send-alert` (For Automated WhatsApp / SMS / Voice Calls):**
   - Paste `supabase/functions/send-alert/index.ts` and click **Deploy**.

---

## 3. Push Notification System Setup
1. **VAPID Keys:**
   - `VAPID_PUBLIC_KEY` is already set in `supabase-client.js`.
   - If you do not have the matching Private Key, run `npx web-push generate-vapid-keys`, put the new Public Key in `supabase-client.js`, and keep the Private Key secret.
2. **Edge Function Secrets (`Supabase > Edge Functions > Secrets`):**
   - `VAPID_PUBLIC_KEY` — same key as in `supabase-client.js`
   - `VAPID_PRIVATE_KEY` — your private VAPID key
   - `VAPID_SUBJECT` — e.g. `mailto:vedictechnoschool@gmail.com`
   - `PUSH_SECRET` — any long random text (e.g. 32+ characters)
3. **Database Extensions & Triggers (`sql/push.sql`):**
   - Under **Supabase > Database > Extensions**, enable **`pg_net`** (and enable **`pg_cron`** if you want automatic 9:05 AM absent alerts and 1st/10th/20th monthly fee-due alerts).
   - Open `sql/push.sql`, replace `CHANGE-THIS-TO-A-LONG-RANDOM-TEXT` with your exact `PUSH_SECRET`, paste into **SQL Editor**, and click **Run**.
   - *(You can also send monthly fee due push notifications anytime with the button in **Fees**.)*

---

## 4. WhatsApp & Voice Calling Setup (Twilio)
> Direct 1-tap **Call** and **WhatsApp** buttons in **People**, **Fees**, **Admissions**, **Attendance**, and **Admin > Alerts** work immediately for free without Twilio. To send **automated bulk WhatsApp, SMS, or Voice Calls** from **Admin > Alerts**:

1. Create an account at **twilio.com** (upgrade from trial to remove trial restrictions and call/message unverified parent numbers).
2. **Get a Voice / SMS Phone Number:** Buy an active Twilio phone number with **Voice** (and **SMS** if needed) enabled.
3. **Set up WhatsApp Sender:**
   - *For quick testing:* Go to **Messaging > Try it out > Send a WhatsApp message** (Twilio WhatsApp Sandbox, e.g. `whatsapp:+14155238886`; each test parent joins by sending the join code).
   - *For real school launch:* Go to **Messaging > Senders > WhatsApp Senders**, connect your Meta Business Manager account, and register your school's WhatsApp Business number.
4. **Add Secrets in `Supabase > Edge Functions > Secrets`:**
   - `TWILIO_SID` — Account SID from Twilio Console
   - `TWILIO_TOKEN` — Auth Token from Twilio Console
   - `TWILIO_FROM` — Your Twilio phone number (e.g. `+1234567890`)
   - `TWILIO_WHATSAPP_FROM` — e.g. `whatsapp:+14155238886` (or your approved WhatsApp Business number)
   - `TWILIO_VOICE_FROM` — Your Twilio Voice-capable number (e.g. `+1234567890`)
5. **India SMS Note:** Bulk SMS in India requires **TRAI DLT registration**; WhatsApp Business + Voice Calls work without DLT.

---

## 5. How to Set Up AI Voice Calling (Not Implemented — Architecture Guide)
If you later want an **AI voice assistant** that calls parents, greets them by name, tells them their exact unpaid fee balance, and answers basic questions:
1. **Pick a Voice AI platform:** Create an account on **Vapi.ai** or **Retell AI** (or build directly with **Twilio Voice Media Streams + OpenAI Realtime API**), and connect your **Twilio Voice** number.
2. **Create a Read-Only Lookup Edge Function in Supabase:**
   - Deploy a Supabase Edge Function (protected by a secret header) that accepts `{ phone }` or `{ student_id }`, queries `profiles` and unpaid `fees`, and returns JSON like `{ student_name, class_name, total_due, next_due_date }`.
3. **Configure the AI Agent Prompt & Tool:**
   - In Vapi/Retell, give the agent a polite school receptionist system prompt (in English, Hindi, or Odia) and attach the Supabase Edge Function as a tool / dynamic context variable.
4. **Trigger Outbound Calls:**
   - Call the Vapi/Retell outbound call API from a Supabase Edge Function whenever fees are overdue or an urgent announcement is posted.

---

## 6. Auth Cleanup, Firebase & Final Checks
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
3. **Lock Sign-ups & Set Site URL:** **Authentication > Sign In / Providers** > turn **OFF** *"Allow new users to sign up"*. **Authentication > URL Configuration** > set **Site URL** to `https://vedictechnoschool.github.io/`.
4. **Firebase (`vedic-techno-school-fd82d`):** Set Firestore Rules so `reviews` only allows `read` and validated `create` (`update, delete: if false`), and restrict the Firebase API key in Google Cloud Console to `https://vedictechnoschool.github.io/*`.
5. **Upload Principal Signature & UPI ID:** Log in as Principal/Developer > **Documents** (upload Principal signature) and **Fees > UPI Payment QR Settings**.
6. **Final Repo Cleanup:** Delete `SETUP.md`, `sql/`, and `supabase/` before your final push to GitHub Pages.
