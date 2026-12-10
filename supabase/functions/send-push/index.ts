// Sends web-push notifications. Called only by the database (sql/push.sql) with a shared secret.
// Deploy with "Verify JWT" turned OFF (the shared secret protects it instead).
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

Deno.serve(async (req) => {
  if (req.headers.get("x-push-secret") !== Deno.env.get("PUSH_SECRET")) return new Response("forbidden", { status: 403 });
  const { target, title, body } = await req.json();
  const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  webpush.setVapidDetails(Deno.env.get("VAPID_SUBJECT")!, Deno.env.get("VAPID_PUBLIC_KEY")!, Deno.env.get("VAPID_PRIVATE_KEY")!);

  let q = db.from("push_subscriptions").select("id,endpoint,p256dh,auth,profiles!inner(class_name,role)");
  if (target?.user) q = q.eq("user_id", target.user);
  else if (target?.admins) q = q.in("profiles.role", ["principal", "developer"]);
  else if (target?.class) q = q.eq("profiles.class_name", target.class).eq("profiles.role", "student");
  const { data } = await q;

  let sent = 0; const dead: number[] = [];
  await Promise.all((data || []).map(async (s: any) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify({ title, body, url: "index.html" }));
      sent++;
    } catch (e: any) { if (e.statusCode === 404 || e.statusCode === 410) dead.push(s.id); }
  }));
  if (dead.length) await db.from("push_subscriptions").delete().in("id", dead);
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
