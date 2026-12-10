// Your Supabase project. The anon key is public by design. NEVER put the service_role key in any website file.
const SUPABASE_URL = "https://jlorpqrllqebohckhwju.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impsb3JwcXJsbHFlYm9oY2tod2p1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI1NDgxODUsImV4cCI6MjEwODEyNDE4NX0.61-6A_D7Llw9f_HVRNBrfZ-nguQz9SY7La83JQ8Pjdg";
// Public key for push notifications (see SETUP_GUIDE.md, "Push notifications"). Safe to be public; the private key never goes in the website.
const VAPID_PUBLIC_KEY = "BLQsSAumhhEHByRplDT2sK8_Nkf0EX6qEdeqndWY8yKujMwa2r959EvJ9LlriK_nr5ds7arAktT3EBhN3eHNG4Q";
// Demo mode (sample data, nothing saved online): automatic while the two values above are placeholders,
// or for one browser session when a page address ends in ?demo (add ?nodemo to leave it).
const DEMO_MODE = SUPABASE_URL.includes("YOUR-PROJECT-ID") || (() => { try {
  if (/[?&]demo\b/.test(location.search)) sessionStorage.setItem("vts-demo", "1");
  if (/[?&]nodemo\b/.test(location.search)) sessionStorage.removeItem("vts-demo");
  return sessionStorage.getItem("vts-demo") === "1"; } catch (e) { return false; } })();
const sb = DEMO_MODE ? demoClient() : window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
// Login IDs: people type an ID (for example "adm1234"); behind the scenes it becomes ID@login.vedictechno.school.
// No email is ever sent. Keep LOGIN_DOMAIN identical in supabase/functions/school-admin/index.ts.
const LOGIN_DOMAIN = "login.vedictechno.school";
const toEmail = id => { id = String(id || "").trim().toLowerCase(); return id.includes("@") ? id : id + "@" + LOGIN_DOMAIN; };
const CLASSES = ["Pre-Nursery","Nursery","LKG","UKG",...Array.from({length:10},(_,i)=>"Class "+(i+1))];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function getMe(){
  const {data:{user}} = await sb.auth.getUser(); if(!user) return null;
  const {data} = await sb.from("profiles").select("*").eq("id", user.id).single(); return data;
}
