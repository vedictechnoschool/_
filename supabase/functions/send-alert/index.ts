// Sends an urgent notice by SMS, WhatsApp, or Voice Call through Twilio. Only principal/developer may call it.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
const xmlEsc = (s: string) => String(s || "").replace(/[&<>'"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&apos;", '"': "&quot;" }[c] || c));
const normPhone = (p: string) => { const d = String(p || "").replace(/\D/g, ""); return d.length === 10 ? "+91" + d : d ? "+" + d : ""; };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = Deno.env.get("SUPABASE_URL")!;
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization")! } } });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: { user } } = await asUser.auth.getUser();
  const { data: me } = user ? await admin.from("profiles").select("role").eq("id", user.id).single() : { data: null };
  if (!me || !["principal", "developer"].includes(me.role)) return new Response("Not allowed", { status: 403, headers: cors });
  const { title, body, audience, channel } = await req.json();
  let q = admin.from("profiles").select("phone").eq("role", "student").not("phone", "is", null);
  if (audience !== "all") q = q.eq("class_name", audience);
  const { data: rows } = await q;
  const list = (rows ?? []).map((r: any) => normPhone(r.phone)).filter(Boolean);
  const sid = Deno.env.get("TWILIO_SID")!, tok = Deno.env.get("TWILIO_TOKEN")!;
  let sent = 0;

  if (channel === "call") {
    const from = (Deno.env.get("TWILIO_VOICE_FROM") || Deno.env.get("TWILIO_FROM") || "").replace(/^whatsapp:/, "");
    const twiml = `<Response><Say voice="Polly.Aditi" language="en-IN">Namaste. Vedic Techno School. ${xmlEsc(title || "")}. ${xmlEsc(body || "")}</Say></Response>`;
    for (const to of list) {
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Calls.json`, {
        method: "POST",
        headers: { Authorization: "Basic " + btoa(`${sid}:${tok}`), "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ To: to, From: from, Twiml: twiml }),
      });
      if (res.ok) sent++;
    }
  } else {
    const wa = channel === "whatsapp" || (Deno.env.get("TWILIO_FROM") || "").startsWith("whatsapp:");
    const rawFrom = (wa ? (Deno.env.get("TWILIO_WHATSAPP_FROM") || Deno.env.get("TWILIO_FROM")) : Deno.env.get("TWILIO_FROM")) || "";
    const from = wa ? (rawFrom.startsWith("whatsapp:") ? rawFrom : "whatsapp:" + rawFrom) : rawFrom.replace(/^whatsapp:/, "");
    for (const to of list) {
      const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: "POST",
        headers: { Authorization: "Basic " + btoa(`${sid}:${tok}`), "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ To: (wa ? "whatsapp:" : "") + to, From: from, Body: `Vedic Techno School: ${title}\n${body}` }),
      });
      if (res.ok) sent++;
    }
  }
  return new Response(JSON.stringify({ sent, total: list.length }), { headers: { ...cors, "Content-Type": "application/json" } });
});
