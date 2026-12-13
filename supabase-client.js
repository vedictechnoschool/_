// Your Supabase project. The anon key is public by design. NEVER put the service_role key in any website file.
const SUPABASE_URL = "https://jlorpqrllqebohckhwju.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Impsb3JwcXJsbHFlYm9oY2tod2p1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTI1NDgxODUsImV4cCI6MjEwODEyNDE4NX0.61-6A_D7Llw9f_HVRNBrfZ-nguQz9SY7La83JQ8Pjdg";
// Public key for push notifications. Safe to be public; the private key never goes in the website.
const VAPID_PUBLIC_KEY = "BLQsSAumhhEHByRplDT2sK8_Nkf0EX6qEdeqndWY8yKujMwa2r959EvJ9LlriK_nr5ds7arAktT3EBhN3eHNG4Q";
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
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
window.checkVediansUpdate = async function(manual){
  try{
    const res = await fetch("version.json?t=" + Date.now(), { cache: "no-store" });
    if(!res.ok) return;
    const v = await res.json();
    document.querySelectorAll(".apk-ver").forEach(el => { el.textContent = "v" + v.versionName; });
    const ua = navigator.userAgent || "";
    const inApk = typeof window.VtsAndroid !== "undefined" || /(?:VTSAndroidApp|VediansAndroidApp)\//.test(ua);
    const showModal = (title, msg, primaryText, onPrimary, altHtml) => {
      let box = document.getElementById("vtsUpdModal");
      if(!box){
        box = document.createElement("div");
        box.id = "vtsUpdModal";
        box.style.cssText = "position:fixed;inset:0;background:rgba(15,23,42,.62);display:flex;align-items:center;justify-content:center;z-index:260;padding:16px";
        document.body.appendChild(box);
      }
      box.hidden = false;
      box.innerHTML = `<div style="background:#fff;color:#161844;border-radius:20px;padding:22px;width:100%;max-width:400px;box-shadow:0 20px 50px rgba(0,0,0,.28);text-align:left">
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px"><img src="logo.jpeg" alt="" style="width:40px;height:40px;border-radius:50%;object-fit:cover;border:1px solid #e2e8f0"><div><h3 style="margin:0;font-size:1.05rem">${esc(title)}</h3><small style="color:#5c6480">Vedians · Vedic Techno School</small></div></div>
        <p style="margin:8px 0 14px;font-size:.92rem;line-height:1.5;color:#334155">${esc(msg)}</p>
        ${altHtml||""}
        <div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button type="button" id="vtsUpdGo" class="btn small">${esc(primaryText)}</button><button type="button" id="vtsUpdNo" class="btn small ghost">Later</button></div>
      </div>`;
      box.querySelector("#vtsUpdNo").onclick = () => {
        box.hidden = true;
        try{ sessionStorage.setItem("vts-upd-skip-" + v.versionCode, "1"); }catch(e){}
      };
      box.querySelector("#vtsUpdGo").onclick = onPrimary;
    };
    if(inApk){
      let code = 0, name = "";
      if(window.VtsAndroid && typeof window.VtsAndroid.getAppVersionCode === "function"){
        try{ code = Number(window.VtsAndroid.getAppVersionCode()) || 0; name = String(window.VtsAndroid.getAppVersionName() || ""); }catch(e){}
      } else {
        const m = /(?:VTSAndroidApp|VediansAndroidApp)\/([\d.]+)/.exec(ua);
        if(m){ const ver = m[1]; name = ver; code = ver === "1.0" ? 1 : ver === "1.1" ? 3 : ver === "1.3" ? 8 : Math.round(parseFloat(ver) || 1); }
      }
      if(code > 0 && code < Number(v.versionCode || 0)){
        let skipped = false;
        try{ skipped = sessionStorage.getItem("vts-upd-skip-" + v.versionCode) === "1"; }catch(e){}
        if(!manual && skipped) return;
        const url = v.apkUrl || "vedic-techno-school.apk";
        showModal(
          "Update Available: Vedians v" + v.versionName,
          (name ? "Installed: v" + name + ". " : "") + (v.notes || "A newer version of Vedians is ready. Tap Update App Now to install."),
          "Update App Now",
          () => {
            if(window.VtsAndroid && typeof window.VtsAndroid.openUpdate === "function") window.VtsAndroid.openUpdate(url);
            else window.location.href = url;
          },
          `<p style="margin:0;font-size:.8rem;color:#5c6480">Your login and data stay safe — just tap <b>Update</b> when the download opens.</p>`
        );
      } else if(manual){
        alert("You are already using the latest Vedians app (v" + v.versionName + ").");
      }
      return;
    }
    const prevWeb = (() => { try{ return localStorage.getItem("vts-web-ver") || ""; }catch(e){ return ""; } })();
    const refreshSite = async () => {
      try{ localStorage.setItem("vts-web-ver", v.webVersion); }catch(e){}
      if("caches" in window){ try{ const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); }catch(e){} }
      if("serviceWorker" in navigator){ try{ const reg = await navigator.serviceWorker.getRegistration(); if(reg) await reg.update(); }catch(e){} }
      window.location.reload();
    };
    if((prevWeb && prevWeb !== v.webVersion) || manual){
      if(prevWeb && prevWeb !== v.webVersion){
        showModal(
          "New Update Ready (v" + v.versionName + ")",
          v.notes || "A newer version of the Vedians website & ERP is available.",
          "Update Website Now",
          refreshSite,
          `<p style="margin:0;font-size:.82rem"><a href="${esc(v.apkUrl || "vedic-techno-school.apk")}" download style="color:#4f46e5;font-weight:600">Download Latest Android APK (v${esc(v.versionName)})</a></p>`
        );
      } else if(manual){
        showModal(
          "Vedians is Up to Date (v" + v.versionName + ")",
          "You already have the latest website version loaded. You can refresh cached files or download the latest Android app (.apk) below.",
          "Refresh Website Cache",
          refreshSite,
          `<p style="margin:0;font-size:.82rem"><a href="${esc(v.apkUrl || "vedic-techno-school.apk")}" download style="color:#4f46e5;font-weight:600">Download Android APK (v${esc(v.versionName)})</a></p>`
        );
      }
    } else if(!prevWeb){
      try{ localStorage.setItem("vts-web-ver", v.webVersion); }catch(e){}
    }
  }catch(e){}
};
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(() => window.checkVediansUpdate(false), 1200));
else setTimeout(() => window.checkVediansUpdate(false), 1200);
