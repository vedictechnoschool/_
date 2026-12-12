# Setup & Go-Live Guide (Brief Checklist)

> Delete `SETUP.md`, `sql/`, and `supabase/` before your final push to GitHub Pages.

---

## 1. Supabase Database Upgrade (Required for New Features + `admin` Role)
1. Open **Supabase Dashboard > SQL Editor > New query**.
2. Paste all of `sql/upgrade-features.sql` and click **Run** (expects *Success*).
   - Adds the `admin` role + RLS permissions, `reviews` moderation, `gallery_photos` + `gallery` bucket, fee UPI/UTR verification (`fees` + `school_settings`), `enrolled` admission status, and `teacher_leaves`.

---

## 2. Supabase Edge Functions
1. **`school-admin` (v4 — Required):**
   - Go to **Edge Functions > `school-admin`** (create it if missing).
   - Paste all of `supabase/functions/school-admin/index.ts` and click **Deploy**.
   - Keep **Verify JWT** ON.
2. **`send-push` (For Phone Push Notifications):**
   - Create/open Edge Function named `send-push`.
   - Paste all of `supabase/functions/send-push/index.ts`.
   - Turn **OFF** **Verify JWT** (protected by `x-push-secret`), then click **Deploy**.
3. **`send-alert` (Optional — Twilio SMS/WhatsApp):**
   - Only needed if using **Admin > Alerts**; paste `supabase/functions/send-alert/index.ts` and deploy.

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
3. **Database Extension & Triggers:**
   - Enable **`pg_net`** under **Supabase > Database > Extensions**.
   - Open `sql/push.sql`, replace `CHANGE-THIS-TO-A-LONG-RANDOM-TEXT` with your exact `PUSH_SECRET`, paste into **SQL Editor**, and click **Run**.
   - *(If you ran `push.sql` before `upgrade-features.sql`, re-run `sql/upgrade-features.sql` once at the end so the `teacher_leaves` push trigger attaches too.)*
4. **Twilio (Optional):**
   - Under **Edge Functions > Secrets**, add `TWILIO_SID`, `TWILIO_TOKEN`, and `TWILIO_FROM` (e.g. `whatsapp:+14155238886` or your approved sender).

---

## 4. Supabase Auth & Cleanup Before Launch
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
2. **Clean Test Rows:** Check **Table Editor** (`notices`, `events`, `admissions`, `toppers`, `ptm_dates`) and delete any sample/test records.
3. **Lock Sign-ups:** **Authentication > Sign In / Providers** > turn **OFF** *"Allow new users to sign up"*.
4. **Set Site URL:** **Authentication > URL Configuration** > set **Site URL** to `https://vedictechnoschool.github.io/` and add it to **Redirect URLs**.
5. **Creating an `admin` User:** In **Admin > People** (logged in as Principal or Developer), create a user or change an existing staff member's Role dropdown to **`admin`**.

---

## 5. Firebase Setup (Reviews: `vedic-techno-school-fd82d`)
1. **Firestore Rules (`Firebase Console > Firestore Database > Rules`):**
   - Allow `read` on `reviews` (or `where approved != false`) and `create` with validation; block public `update` and `delete`:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /reviews/{docId} {
         allow read: if true;
         allow create: if request.resource.data.name is string
           && request.resource.data.name.size() >= 1
           && request.resource.data.name.size() <= 80
           && request.resource.data.rating is int
           && request.resource.data.rating >= 1
           && request.resource.data.rating <= 5
           && request.resource.data.review is string
           && request.resource.data.review.size() >= 3
           && request.resource.data.review.size() <= 300;
         allow update, delete: if false;
       }
     }
   }
   ```
   *(New website reviews now save to Supabase `reviews` for Principal/Developer approval in **Admin > Reviews**, while existing Firebase reviews stay visible.)*
2. **Restrict API Key (`Google Cloud Console > APIs & Services > Credentials`):**
   - Edit the Firebase Browser API key > **Application restrictions > Websites** > allow `https://vedictechnoschool.github.io/*`.

---

## 6. Formspree & Final Checks
1. **Enquiry Form:** Submit one test enquiry on `#contact` and confirm it arrives in `vedictechnoschool@gmail.com`.
2. **UPI QR Setup:** Log in as Principal/Developer > **Fees > UPI Payment QR Settings** > enter your school UPI ID & payee name.
3. **Final Repo Cleanup:** Delete `SETUP.md`, `sql/`, and `supabase/` from your GitHub folder, commit, and push to `main`.
4. **Test on Phone:** Open the live site on mobile — test homepage news/events, gallery, reviews, admission form + tracking, login, attendance, UPI QR, printing ID/report cards, and push notifications (*iPhone requires Safari > Share > Add to Home Screen*).
