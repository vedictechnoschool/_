// Shared header for login, portal and admission pages
const LI=(()=>{try{return !!(sessionStorage.getItem("vts-user")||Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k)))}catch(e){return false}})();
document.body.insertAdjacentHTML("afterbegin",'<div class="top"><img src="logo.jpeg" alt=""><b>Vedic Techno School</b>'+(LI?'<a href="index.html?public" data-i18n="nav_site">Website</a>':'<a href="index.html" data-i18n="nav_site">Website</a><a href="admission.html" data-i18n="t_admissions">Admissions</a>')+'<span class="langHolder"></span><a href="login.html" class="pill" id="authLink" data-i18n="'+(LI?"logout":"login")+'">'+(LI?"Log out":"Login")+'</a></div>');
document.querySelectorAll(".langHolder").forEach(h=>h.innerHTML=langSwitcher());
if(typeof DEMO_MODE!=="undefined"&&DEMO_MODE&&(sessionStorage.getItem("vts-preview")||sessionStorage.getItem("vts-demo")))document.body.insertAdjacentHTML("afterbegin",'<div style="background:#fef3c7;color:#92400e;text-align:center;padding:4px;font-size:13px">Demo mode: sample data only. <a href="login.html?nodemo" style="color:#92400e;text-decoration:underline">Exit demo</a></div>');
if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
(async()=>{try{const{data:{session}}=await sb.auth.getSession(),a=document.getElementById("authLink");
 if(session){a.onclick=async e=>{e.preventDefault();await sb.auth.signOut();location.href="login.html"}}else if(LI){a.textContent="Login";a.dataset.i18n="login"}applyLang()}catch(e){}})();
applyLang();
