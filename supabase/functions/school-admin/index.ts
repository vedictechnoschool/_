// School helper (version 5): creates student/teacher accounts (single or bulk CSV), promotes classes,
// changes login details, and sends WhatsApp/SMS/Voice Call alerts. The service_role key stays here, never in the website.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "Content-Type": "application/json" } });
const LOGIN_DOMAIN = "login.vedictechno.school";
const CLASSES = ["Pre-Nursery", "Nursery", "LKG", "UKG", ...Array.from({ length: 10 }, (_, i) => `Class ${i + 1}`)];
const PROMOTE_TARGETS = [...CLASSES, "Graduated"];
const ID_CH = "abcdefghjkmnpqrstuvwxyz23456789";
const PW_CH = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
const rnd = (n: number, set: string) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (x) => set[x % set.length]).join("");
const xmlEsc = (s: string) => String(s || "").replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&apos;", '"': "&quot;" }[c] || c));
const normPhone = (p: string) => {
  const d = String(p || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.length === 10) return "+91" + d;
  return String(p).trim().startsWith("+") ? "+" + d : "+" + d;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const b = await req.json().catch(() => ({}));
  if (b.action === "ping") return json({ ok: true, version: 5 });

  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: { user } } = await db.auth.getUser((req.headers.get("Authorization") || "").replace("Bearer ", ""));
  if (!user) return json({ error: "Please log in again." }, 401);
  const { data: me } = await db.from("profiles").select("role").eq("id", user.id).single();
  const topAdmin = ["principal", "developer"].includes(me?.role);
  const manager = ["admin", "principal", "developer"].includes(me?.role);

  const ownsClass = async (c: string) => {
    const { data } = await db.from("teacher_assignments").select("id").eq("teacher_id", user.id).eq("class_name", c).eq("is_class_teacher", true).limit(1);
    return !!data?.length;
  };
  const freshId = async () => {
    for (let i = 0; i < 10; i++) {
      const id = "vts" + rnd(5, ID_CH);
      const { data } = await db.from("profiles").select("id").eq("login_id", id).maybeSingle();
      if (!data) return id;
    }
    throw new Error("Could not make a unique login ID, please try again");
  };
  const make = async (name: string, role: string, extra: Record<string, unknown>) => {
    const login_id = await freshId(), password = rnd(8, PW_CH);
    const { data, error } = await db.auth.admin.createUser({ email: `${login_id}@${LOGIN_DOMAIN}`, password, email_confirm: true, user_metadata: { full_name: name } });
    if (error) throw new Error(error.message);
    await db.from("profiles").update({ role, ...extra }).eq("id", data.user.id);
    return { id: data.user.id, login_id, password };
  };
  const stuExtras = (s: Record<string, unknown>) => ({
    admission_no: String(s.admission_no || "").trim() || null,
    blood_group: String(s.blood_group || "").trim() || null,
    dob: String(s.dob || "").trim() || null,
    parent_name: String(s.parent_name || "").trim() || null,
    address: String(s.address || "").trim() || null,
  });

  try {
    if (b.action === "add_student") {
      const c = String(b.class_name || ""), name = String(b.name || "").trim();
      if (!CLASSES.includes(c)) return json({ error: "Choose a class." });
      if (name.length < 2) return json({ error: "Enter the student's name." });
      if (!manager && !(await ownsClass(c))) return json({ error: "You can add students only to your own class." }, 403);
      const roll = b.roll ? Math.floor(Number(b.roll)) : null;
      if (b.roll && !(roll! >= 1 && roll! <= 9999)) return json({ error: "Roll number must be a number." });
      const extra = { class_name: c, roll_no: roll, phone: String(b.phone || "").trim() || null, ...stuExtras(b) };
      const r = await make(name, "student", extra);
      return json({ ...r, name, ...extra, roll });
    }
    if (b.action === "bulk_add_students") {
      if (!manager) return json({ error: "Only admin, principal or developer can bulk-import students." }, 403);
      const list = Array.isArray(b.students) ? b.students.slice(0, 150) : [];
      if (!list.length) return json({ error: "No students provided." });
      const created: unknown[] = [], failed: unknown[] = [];
      for (const s of list) {
        const name = String(s?.name || "").trim(), c = String(s?.class_name || "");
        const roll = s?.roll ? Math.floor(Number(s.roll)) : null;
        const phone = String(s?.phone || "").trim() || null;
        if (name.length < 2 || !CLASSES.includes(c)) {
          failed.push({ name: name || "(blank)", class_name: c, error: "Invalid name or class" });
          continue;
        }
        try {
          const extra = { class_name: c, roll_no: roll && roll >= 1 && roll <= 9999 ? roll : null, phone, ...stuExtras(s || {}) };
          const r = await make(name, "student", extra);
          created.push({ ...r, name, ...extra, roll });
        } catch (err) {
          failed.push({ name, class_name: c, error: (err as Error).message });
        }
      }
      return json({ created, failed });
    }
    if (b.action === "promote_class") {
      if (!topAdmin) return json({ error: "Only the principal or developer can promote classes." }, 403);
      const from = String(b.from_class || ""), to = String(b.to_class || "");
      if (!CLASSES.includes(from) || !PROMOTE_TARGETS.includes(to) || from === to) {
        return json({ error: "Choose valid source and target classes." });
      }
      const { data: rows, error: selErr } = await db.from("profiles").select("id").eq("role", "student").eq("class_name", from);
      if (selErr) return json({ error: selErr.message });
      if (!rows?.length) return json({ error: `No students found in ${from}.` });
      const { error: upErr } = await db.from("profiles").update({ class_name: to }).eq("role", "student").eq("class_name", from);
      if (upErr) return json({ error: upErr.message });
      return json({ promoted: rows.length, from_class: from, to_class: to });
    }
    if (b.action === "add_teacher") {
      if (!topAdmin) return json({ error: "Only the principal or developer can add teachers." }, 403);
      const name = String(b.name || "").trim();
      if (name.length < 2) return json({ error: "Enter the teacher's name." });
      const r = await make(name, "teacher", { phone: String(b.phone || "").trim() || null });
      if (CLASSES.includes(String(b.class_name || ""))) await db.from("teacher_assignments").insert({ teacher_id: r.id, class_name: b.class_name, is_class_teacher: true });
      return json({ ...r, name, class_name: b.class_name || null, phone: b.phone || null });
    }
    if (b.action === "reset_password" || b.action === "set_credentials") {
      const { data: t } = await db.from("profiles").select("id,role,class_name,login_id,full_name").eq("id", b.user_id).single();
      if (!t) return json({ error: "Person not found." });
      if (b.action === "reset_password" && !topAdmin) {
        if (manager) {
          if (t.role !== "student") return json({ error: "Admins can reset passwords only for students." }, 403);
        } else if (t.role !== "student" || !(await ownsClass(t.class_name))) {
          return json({ error: "You can reset passwords only for students of your own class." }, 403);
        }
      } else if (!topAdmin) return json({ error: "Only the principal or developer can change login details." }, 403);
      if (topAdmin && t.role === "developer" && me?.role !== "developer") return json({ error: "Only a developer can change a developer's login." }, 403);
      const patch: Record<string, string> = {};
      let login_id = t.login_id;
      if (b.action === "reset_password") patch.password = rnd(8, PW_CH);
      else {
        if (b.password) { if (String(b.password).length < 6) return json({ error: "The password must be at least 6 characters." }); patch.password = String(b.password); }
        if (b.login_id) {
          const id = String(b.login_id).trim().toLowerCase();
          if (!/^[a-z0-9._-]{3,30}$/.test(id)) return json({ error: "Login ID must be 3 to 30 letters, numbers, dots, dashes or underscores." });
          const { data: clash } = await db.from("profiles").select("id").eq("login_id", id).neq("id", t.id).maybeSingle();
          if (clash) return json({ error: "That login ID is already used by someone else." });
          patch.email = `${id}@${LOGIN_DOMAIN}`; login_id = id;
        }
      }
      if (!Object.keys(patch).length) return json({ error: "Nothing to change." });
      const { error } = await db.auth.admin.updateUserById(t.id, { ...patch, email_confirm: true });
      if (error) return json({ error: error.message });
      if (login_id !== t.login_id) await db.from("profiles").update({ login_id }).eq("id", t.id);
      return json({ login_id, password: patch.password || null, name: t.full_name });
    }
    if (b.action === "alert") {
      if (!topAdmin) return json({ error: "Only the principal or developer can send alerts." }, 403);
      const sid = Deno.env.get("TWILIO_SID"), tok = Deno.env.get("TWILIO_TOKEN");
      if (!sid || !tok) return json({ error: "Twilio secrets (TWILIO_SID / TWILIO_TOKEN) are not configured in Supabase yet. Use the Quick Call / WhatsApp list below or see SETUP.md." });

      let q = db.from("profiles").select("phone").eq("role", "student").not("phone", "is", null);
      if (b.audience !== "all") q = q.eq("class_name", b.audience);
      const { data } = await q;
      const list = (data || []).map((p: any) => normPhone(p.phone)).filter(Boolean);
      const msgText = String(b.message || "").trim();
      if (!msgText) return json({ error: "Enter a message." });

      if (b.channel === "call") {
        const fromVoice = (Deno.env.get("TWILIO_VOICE_FROM") || Deno.env.get("TWILIO_FROM") || "").replace(/^whatsapp:/, "");
        if (!fromVoice) return json({ error: "Set TWILIO_VOICE_FROM or TWILIO_FROM secret in Supabase." });
        const twiml = `<Response><Say voice="Polly.Aditi" language="en-IN">Namaste. Message from Vedic Techno School. ${xmlEsc(msgText)}</Say></Response>`;
        let sent = 0;
        for (const to of list) {
          const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Calls.json`, {
            method: "POST",
            headers: { Authorization: "Basic " + btoa(`${sid}:${tok}`), "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({ To: to, From: fromVoice, Twiml: twiml }),
          });
          if (res.ok) sent++;
        }
        return json({ sent, total: list.length });
      }

      const isWa = b.channel === "whatsapp";
      const rawFrom = (isWa ? (Deno.env.get("TWILIO_WHATSAPP_FROM") || Deno.env.get("TWILIO_FROM")) : Deno.env.get("TWILIO_FROM")) || "";
      const from = isWa ? (rawFrom.startsWith("whatsapp:") ? rawFrom : "whatsapp:" + rawFrom) : rawFrom.replace(/^whatsapp:/, "");
      if (!from) return json({ error: "Set TWILIO_FROM (or TWILIO_WHATSAPP_FROM) secret in Supabase." });
      let sent = 0;
      for (const to of list) {
        const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
          method: "POST",
          headers: { Authorization: "Basic " + btoa(`${sid}:${tok}`), "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ To: (isWa ? "whatsapp:" : "") + to, From: from, Body: msgText }),
        });
        if (res.ok) sent++;
      }
      return json({ sent, total: list.length });
    }
    return json({ error: "Unknown action" }, 400);
  } catch (e) {
    return json({ error: (e as Error).message });
  }
});
