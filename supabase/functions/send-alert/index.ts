// Sends an urgent notice by SMS or WhatsApp through Twilio. Only principal/developer may call it.
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type" };
Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const url = Deno.env.get("SUPABASE_URL")!;
  const asUser = createClient(url, Deno.env.get("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: req.headers.get("Authorization")! } } });
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: { user } } = await asUser.auth.getUser();
  const { data: me } = user ? await admin.from("profiles").select("role").eq("id", user.id).single() : { data: null };
  if (!me || !["principal", "developer"].includes(me.role)) return new Response("Not allowed", { status: 403, headers: cors });
  const { title, body, audience } = await req.json();
  let q = admin.from("profiles").select("phone").eq("role", "student").not("phone", "is", null);
  if (audience !== "all") q = q.eq("class_name", audience);
  const { data: rows } = await q;
  const sid = Deno.env.get("TWILIO_SID")!, tok = Deno.env.get("TWILIO_TOKEN")!, from = Deno.env.get("TWILIO_FROM")!;
  const wa = from.startsWith("whatsapp:"); let sent = 0;
  for (const r of rows ?? []) {
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, { method: "POST",
      headers: { Authorization: "Basic " + btoa(`${sid}:${tok}`), "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ To: (wa ? "whatsapp:" : "") + r.phone, From: from, Body: `Vedic Techno School: ${title}\n${body}` }) });
    if (res.ok) sent++;
  }
  return new Response(JSON.stringify({ sent, total: rows?.length ?? 0 }), { headers: { ...cors, "Content-Type": "application/json" } });
});
