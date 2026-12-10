// Usage: npm install @supabase/supabase-js
//        SUPABASE_URL=https://xxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=... node tools/bulk-create-users.js students.csv
// Run on YOUR computer only. The service_role key must never go into the website files.
const fs = require("fs"); const { createClient } = require("@supabase/supabase-js");
const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const [head, ...rows] = fs.readFileSync(process.argv[2], "utf8").trim().split(/\r?\n/).map(l => l.split(",").map(x => x.trim()));
(async () => { const out = ["email,password,status"];
  for (const r of rows) { const o = Object.fromEntries(head.map((h, i) => [h, r[i]]));
    const password = o.password || Math.random().toString(36).slice(2, 10);
    const { data, error } = await sb.auth.admin.createUser({ email: o.email, password, email_confirm: true, user_metadata: { full_name: o.full_name } });
    if (error) { out.push(`${o.email},,FAILED: ${error.message}`); continue; }
    const { error: e2 } = await sb.from("profiles").update({ role: o.role || "student", class_name: o.class_name || null, phone: o.phone || null, admission_no: o.admission_no || null }).eq("id", data.user.id);
    out.push(`${o.email},${password},${e2 ? "PROFILE FAILED: " + e2.message : "OK"}`); }
  fs.writeFileSync("created-accounts.csv", out.join("\n")); console.log(out.join("\n")); })();
