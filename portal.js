// School ERP App (mounted inside #memberHome once logged in)
(function(){
let CUR=document,GR=[],curMod="home",REP={},CTL=[],UPI={id:"",name:"Vedic Techno School"},ATT_DATE="",CAL_Y=new Date().getFullYear(),CAL_M=new Date().getMonth(),FEE_FILT="late";
const isTeacherId=id=>(ALLP.find(p=>p.id===id)||{}).role==="teacher";
const $=id=>(CUR!==document&&CUR.querySelector("#"+id))||document.getElementById(id), ctx=el=>{CUR=el;if(el.dataset&&el.dataset.sec)tab=el.dataset.sec}, DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
const fmt=d=>d?new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"";
const aud=a=>a==="all"?"Whole school":esc(a), today=()=>{const d=new Date(),p=n=>String(n).padStart(2,"0");return d.getFullYear()+"-"+p(d.getMonth()+1)+"-"+p(d.getDate())};
const BLOODS=["","A+","A-","B+","B-","O+","O-","AB+","AB-"];
const cleanTel=p=>String(p||"").replace(/[^\d+]/g,"");
const waLink=(p,txt)=>{const d=String(p||"").replace(/\D/g,"");if(!d)return"";const num=d.length===10?"91"+d:d;return "https://wa.me/"+num+(txt?"?text="+encodeURIComponent(txt):"")};
const PHONE='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25c1.1.37 2.3.57 3.6.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.3.2 2.5.57 3.6a1 1 0 0 1-.25 1z"/></svg>';
const WA='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88M20.46 3.49A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.9c0 2.1.55 4.14 1.59 5.94L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45c6.56 0 11.89-5.34 11.9-11.9a11.8 11.8 0 0 0-3.48-8.41z"/></svg>';
const callWaBtns=(phone,name,msg="")=>{const tel=cleanTel(phone),wa=waLink(phone,msg);if(!tel)return"";return ` <a class="ic" href="tel:${esc(tel)}" title="Call ${esc(name||"")}" aria-label="Call ${esc(name||"")}">${PHONE}</a> <a class="ic wa" href="${esc(wa)}" target="_blank" rel="noopener" title="WhatsApp ${esc(name||"")}" aria-label="WhatsApp ${esc(name||"")}">${WA}</a>`};
const SHARE_SVG='<svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>';
const shareBtn=(t,b,u="")=>`<button type="button" class="btn small ghost" data-sharet="${esc(t)}" data-shareb="${esc(b)}" data-shareu="${esc(u)}">${SHARE_SVG} Share</button>`;
async function shareItem(title,text,url){
 const full=url?`${title}\n${text}\n${url}`:`${title}\n${text}`;
 if(navigator.share){try{await navigator.share({title,text:text||title,url:url||location.href});return}catch(e){if(e&&e.name==="AbortError")return}}
 if(/Android|iPhone|iPad/i.test(navigator.userAgent)){window.open("https://wa.me/?text="+encodeURIComponent(full),"_blank","noopener");return}
 copyText(full);
}
function cacheKey(k){return `vts-cache-${me?me.id:"anon"}-${k}`}
function cachePut(k,data){try{localStorage.setItem(cacheKey(k),JSON.stringify({t:Date.now(),data}))}catch(e){}}
function cacheGet(k){try{const r=localStorage.getItem(cacheKey(k));return r?JSON.parse(r):null}catch(e){return null}}
const offlineBar=ts=>`<div class="alertbar" style="background:#fef3c7;border-color:#fde68a;color:#78350f"><div><b>Offline mode</b><br><small>Showing saved copy from ${new Date(ts).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</small></div></div>`;
async function cachedFetch(key,fn){
 try{const res=await fn();if(res&&res.error)throw res.error;const val=res&&"data"in res?res.data:res;cachePut(key,val);return{data:val,offline:false,ts:null}}
 catch(e){const c=cacheGet(key);if(c)return{data:c.data,offline:true,ts:c.t};return{data:null,offline:true,ts:null,err:e}}
}
function logAudit(action,target,details=""){
 if(!me)return;
 try{sb.from("audit_logs").insert({actor_id:me.id,actor_name:me.full_name||me.login_id||"User",actor_role:me.role||"",action:String(action||"").slice(0,80),target:String(target||"").slice(0,120),details:String(details||"").slice(0,300)}).then(()=>{})}catch(e){}
}

const ICONS={
 home:'<path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>',
 notices:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9zm-4.27 13a2 2 0 0 1-3.46 0"/>',
 events:'<path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14v11z"/>',
 attendance:'<path d="M9 11l3 3L22 4l-1.4-1.4L12 11.2 10.4 9.6 9 11zm10 1v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h9V3H5a4 4 0 0 0-4 4v12a4 4 0 0 0 4 4h12a4 4 0 0 0 4-4v-7h-2z"/>',
 fees:'<path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-1H9v-2h2v-1H9v-2h2.59L9 8h2.5l2 2.5L15.5 8H18l-2.59 3H17v2h-2v1h2v2h-2v1h-2z"/>',
 results:'<path d="M3 17h2v-7H3v7zm5 0h2V7H8v10zm5 0h2v-4h-2v4zm5 0h2V4h-2v13z"/>',
 timetable:'<path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>',
 exams:'<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>',
 diary:'<path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>',
 teachers:'<path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>',
 transport:'<path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/>',
 toppers:'<path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94.63 1.5 1.98 2.63 3.61 2.96V19H7v2h10v-2h-4v-3.1c1.63-.33 2.98-1.46 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2z"/>',
 complaints:'<path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4-8 5-8-5V6l8 5 8-5v2z"/>',
 tleaves:'<path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm6 12H6v-1c0-2 4-3.1 6-3.1s6 1.1 6 3.1v1z"/>',
 admissions:'<path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm-6.8 9.2V16c0 2.21 3.04 4 6.8 4s6.8-1.79 6.8-4v-3.8L12 16l-6.8-3.8z"/>',
 docs:'<path d="M19 8H5c-1.66 0-3 1.34-3 3v6h4v4h12v-4h4v-6c0-1.66-1.34-3-3-3zm-3 11H8v-5h8v5zm3-7c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm-1-9H6v4h12V3z"/>',
 gallery:'<path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/>',
 reviews:'<path d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z"/>',
 users:'<path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>',
 data:'<path d="M12 3C7.58 3 4 4.79 4 7v10c0 2.21 3.58 4 8 4s8-1.79 8-4V7c0-2.21-3.58-4-8-4zm0 2c3.87 0 6 1.35 6 2s-2.13 2-6 2-6-1.35-6-2 2.13-2 6-2z"/>',
 classwork:'<path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a1 1 0 0 0 0-1.41l-2.34-2.34a1 1 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"/>',
 syllabus:'<path d="M18 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zM6 4h5v8l-2.5-1.5L6 12V4zm7 12H8v-2h5v2zm3-4h-3v-2h3v2z"/>',
 substitutions:'<path d="M16 17v2H2v-2s0-4 7-4 7 4 7 4zm-3.5-9.5A3.5 3.5 0 1 0 9 11a3.5 3.5 0 0 0 3.5-3.5zm3.44 5.5A5.32 5.32 0 0 1 18 17v2h4v-2s0-3.63-6.06-4zM15 4a3.39 3.39 0 0 0-1.93.59 5 5 0 0 1 0 5.82A3.39 3.39 0 0 0 15 11a3.5 3.5 0 0 0 0-7z"/>',
 gatepass:'<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-1 6h2v5h3l-4 4-4-4h3V7z"/>',
 health:'<path d="M19 3H5c-1.1 0-1.99.9-1.99 2L3 19c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-1 11h-4v4h-4v-4H6v-4h4V6h4v4h4v4z"/>',
 payroll:'<path d="M20 4H4c-1.11 0-1.99.89-1.99 2L2 18c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2z"/>',
 calendar:'<path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-2 .9-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14v11zM7 11h5v5H7z"/>',
 polls:'<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>',
 badges:'<path d="M12 2l2.4 7.4h7.6l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z"/>',
 doubts:'<path d="M11 18h2v-2h-2v2zm1-16C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm0-14c-2.21 0-4 1.79-4 4h2c0-1.1.9-2 2-2s2 .9 2 2c0 2-3 1.75-3 5h2c0-2.25 3-2.5 3-5 0-2.21-1.79-4-4-4z"/>',
 cocurricular:'<path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>',
 seating:'<path d="M4 18v3h3v-3h10v3h3v-6H4v3zm15-8h3v3h-3v-3zM2 10h3v3H2v-3zm15 3H7V5c0-1.1.9-2 2-2h6c1.1 0 2 .9 2 2v8z"/>',
 qrscan:'<path d="M3 11h8V3H3v8zm2-6h4v4H5V5zm-2 16h8v-8H3v8zm2-6h4v4H5v-4zm8-12v8h8V3h-8zm6 6h-4V5h4v4zm-6 4h2v2h-2v-2zm2 2h2v2h-2v-2zm-2 2h2v2h-2v-2zm4 0h2v2h-2v-2zm2-4h2v2h-2v-2zm0 4h2v4h-2v-4zm-2-2h2v2h-2v-2z"/>',
 maintenance:'<path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/>',
 audit:'<path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/>',
 digest:'<path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14H7v-2h7v2zm3-4H7v-2h10v2zm0-4H7V7h10v2z"/>',
 radar:'<path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/>',
 papers:'<path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 14h-3v3h-2v-3H8v-2h3v-3h2v3h3v2zm-3-7V3.5L18.5 9H13z"/>',
 timeline:'<path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm3.3 14.71L11 12.41V7h2v4.59l3.71 3.71-1.42 1.41z"/>',
 more:'<path d="M4 8h4V4H4v4zm6 12h4v-4h-4v4zm-6 0h4v-4H4v4zm0-6h4v-4H4v4zm6 0h4v-4h-4v4zm6-10v4h4V4h-4zm-6 4h4V4h-4v4zm6 6h4v-4h-4v4zm0 6h4v-4h-4v4z"/>'
};
const ico=k=>`<svg viewBox="0 0 24 24">${ICONS[k]||ICONS[{myschedule:"timetable",mystudents:"users",students:"users",roster:"users",myremarks:"diary",tremarks:"diary",ptm:"events",assign:"teachers",photos:"gallery",admin:"notices"}[k]||"notices"]}</svg>`;

let me,staff,admin,isOffice,mgr,dev,isT=false,asg=[],ctCls=[],subj=[],myCls=[],tab="home",rows=[],students=[],ALLP=[],PH={},ADM_CACHE=[];
const STAT={new:"Received",contacted:"The school has contacted the family",visit_scheduled:"School visit scheduled",offered:"Seat offered",waitlisted:"On the waiting list",declined:"Unable to offer a seat",enrolled:"Enrolled as student"};
const item=(t,s,b,x="")=>`<div class="item"><h3>${esc(t)}</h3><small>${s}</small><p>${esc(b)}</p>${x}</div>`;
const del=r=>mayDel(r)?`<button class="btn small danger" data-del="${r.id}">Delete</button>`:"";
const T={
notices:{l:"Notices",o:"created_at",f:[["title","Title"],["body","Message","t"],["audience","Send to","CS"]],
 r:n=>item(n.title,`${fmt(n.created_at)} · ${n.student_id?"Personal notice"+(staff?": "+esc((students.find(s=>s.id===n.student_id)||{}).full_name||""):""):aud(n.audience)}${n.subject?" · "+esc(n.subject):""} · ${esc(n.author_name)}`,n.body,shareBtn(n.title,n.body)+(admin?` <button class="btn small ghost" data-editn="${n.id}">Edit</button>`:"")+" "+del(n))},
events:{l:"Events",o:"event_date",asc:1,f:[["title","Event"],["event_date","Date","d"],["details","Details","t"]],
 view:rs=>rs.filter(e=>e.event_date>=today()).map(e=>item(e.title,fmt(e.event_date),e.details,shareBtn(e.title+" ("+fmt(e.event_date)+")",e.details||"")+(admin?` <button class="btn small ghost" data-edite="${e.id}">Edit</button>`:"")+" "+del(e))).join("")||'<p class="mini">No upcoming events.</p>'},
timetable:{l:"Timetable",o:"period",asc:1,f:[["class_name","Class","C"],["day","Day","D"],["period","Period no.","n"],["time","Time (e.g. 9:00-9:45)","o"],["tt","Subject and teacher","TT"]],
 view:rs=>{const by={};rs.forEach(r=>((by[r.class_name]??={})[r.day]??=[]).push(r));
  return Object.keys(by).sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b)).map(c=>`<h3>${esc(c)}</h3><div style="overflow-x:auto"><table><tr><th>Day</th><th>Periods</th></tr>${DAYS.filter(d=>by[c][d]).map(d=>`<tr><td>${d}</td><td>${by[c][d].sort((a,b)=>a.period-b.period).map(p=>`${esc(p.time||"P"+p.period)} <b>${esc(p.subject)}</b>${p.teacher?" ("+esc(p.teacher)+")":""}${del(p)}`).join("<br>")}</td></tr>`).join("")}</table></div>`).join("")||"<p class='mini'>No timetable yet.</p>"}},
myschedule:{l:"My schedule",tb:"timetable",o:"period",asc:1,
 view:rs=>{const mine=rs.filter(r=>r.teacher_id===me.id);if(!mine.length)return'<p class="mini">No periods are assigned to you yet. The class teacher adds your periods to the class timetable.</p>';
  return `<div style="overflow-x:auto"><table><tr><th>Day</th><th>Period</th><th>Class</th><th>Subject</th></tr>${DAYS.flatMap(d=>mine.filter(r=>r.day===d).sort((a,b)=>a.period-b.period).map(r=>`<tr><td>${d}</td><td>${esc(r.time||"Period "+r.period)}</td><td>${esc(r.class_name)}</td><td>${esc(r.subject)}</td></tr>`)).join("")}</table></div>`}},
exams:{l:"Exam schedule",tb:"exam_schedule",o:"exam_date",asc:1,f:[["class_name","Class","C"],["exam","Exam name"],["lines","One line for each paper: date, subject, time. Example: 2026-12-01, English, 9:00-11:00","t"]],
 view:rs=>{const by={};rs.forEach(r=>(by[r.class_name+"|"+r.exam]??=[]).push(r));
  return Object.entries(by).map(([k,a])=>{const[c,ex]=k.split("|");return `<h3>${esc(ex)} <span class="badge">${esc(c)}</span></h3><div style="overflow-x:auto"><table><tr><th>Date</th><th>Day</th><th>Subject</th><th>Time</th><th></th></tr>${a.map(r=>`<tr><td>${fmt(r.exam_date)}</td><td>${new Date(r.exam_date).toLocaleDateString("en-IN",{weekday:"long"})}</td><td>${esc(r.subject)}</td><td>${esc(r.exam_time||"")}</td><td>${del(r)}</td></tr>`).join("")}</table></div>`}).join("")||'<p class="mini">No exam schedule yet.</p>'}},
fees:{l:"Fees",o:"due_date",j:1,f:[["student_id","Student","S"],["title","Fee (e.g. Term 1)"],["amount","Amount (₹)","n"],["due_date","Due date","d"]],
 view:rs=>(admin?renderFeeAnalytics(rs):"")+renderFees(rs)},
results:{l:"Results",o:"exam",j:1,f:[["student_id","Student","S"],["exam","Exam"],["subject","Subject","SJ"],["marks","Marks","n"],["max_marks","Out of","n"]],
 view:rs=>{const g={};REP={};rs.forEach(r=>(g[r.student_id+"|"+r.exam]??=[]).push(r));
  const trend=renderTrendSection(rs);
  const cards=Object.entries(g).map(([k,a],i)=>{const m=a.reduce((s,r)=>s+r.marks,0),M=a.reduce((s,r)=>s+r.max_marks,0),p=M?m/M*100:0,gr=gradeOf(p);
   REP[i]={student:a[0].profiles||{},exam:a[0].exam,rows:a};return `<div class="card" id="rc${i}"><h3>${esc(a[0].exam)} report card</h3><p class="mini">${esc(a[0].profiles?.full_name)} · ${esc(a[0].profiles?.class_name||"")}</p><table><tr><th>Subject</th><th>Marks</th></tr>${a.map(r=>`<tr><td>${esc(r.subject)}</td><td>${r.marks} / ${r.max_marks}${mayDel(r)?` <button class="btn small danger" data-del="${r.id}">x</button>`:""}</td></tr>`).join("")}<tr><th>Total</th><th>${m} / ${M} · ${p.toFixed(1)}% · Grade ${gr}</th></tr></table>${admin?`<button class="btn small" data-rcard="${i}">Print report card</button>`:""}</div>`}).join("")||"<p class='mini'>No results yet.</p>";
  return trend+cards}},
diary:{l:"Remarks",o:"created_at",j:1,filter:r=>staff?(r.student_id!==me.id&&!isTeacherId(r.student_id)):true,f:[["student_id","Student","S"],["kind","This remark is","K"],["note","Remark for the parents","t"]],r:d=>item(staff?(d.profiles?.full_name||"Student"):"From "+(d.teacher_name||"the teacher"),`${fmt(d.created_at)}${staff&&d.teacher_name?" · "+esc(d.teacher_name):""} · <span class="badge ${d.kind==="good"?"g":d.kind==="improve"||d.kind==="complaint"?"r":""}">${({good:"Did well",improve:"Needs improvement",complaint:"Complaint"})[d.kind]||"General"}</span>`,d.note,del(d))},
myremarks:{l:"Remarks from the principal",tb:"diary",o:"created_at",filter:r=>r.student_id===me.id,r:d=>item("From "+(d.teacher_name||"the principal"),`${fmt(d.created_at)} · <span class="badge ${d.kind==="good"?"g":d.kind==="improve"||d.kind==="complaint"?"r":""}">${({good:"Did well",improve:"Needs improvement",complaint:"Complaint"})[d.kind]||"General"}</span>`,d.note)},
tremarks:{l:"Teacher remarks",tb:"diary",o:"created_at",j:1,filter:r=>isTeacherId(r.student_id),f:[["student_id","Teacher","TP"],["kind","This remark is","K"],["note","Remark for the teacher","t"]],r:d=>item(d.profiles?.full_name||"Teacher",`${fmt(d.created_at)} · <span class="badge ${d.kind==="good"?"g":d.kind==="improve"||d.kind==="complaint"?"r":""}">${({good:"Did well",improve:"Needs improvement",complaint:"Complaint"})[d.kind]||"General"}</span>`,d.note,del(d))},
complaints:{l:"Complaint to principal",tb:"complaints",o:"created_at",j:1,f:[["about","About","AB"],["title","Subject (a few words)","o"],["message","Write your complaint or message","t"]],
 r:c=>{const badge=`<span class="badge ${c.status==="resolved"?"g":c.status==="seen"?"":"r"}">${({new:staff?"New":"Sent",seen:staff?"Seen":"Seen by the principal",resolved:"Resolved"})[c.status]||c.status}</span>`;
  return staff?item((c.title||c.about)+" · "+(c.profiles?.full_name||"Parent"),`${fmt(c.created_at)} · ${esc(c.profiles?.class_name||"")} · About: ${esc(c.about)} · ${badge}`,c.message,`<textarea data-cr="${c.id}" rows="2" placeholder="Write a reply to the parent">${esc(c.reply||"")}</textarea><button class="btn small" data-crep="${c.id}">Send reply</button> <button class="btn small ghost" data-cst="seen:${c.id}">Mark seen</button> <button class="btn small ok" data-cst="resolved:${c.id}">Mark resolved</button> ${del(c)}`)
   :item(c.title||c.about,`${fmt(c.created_at)} · About: ${esc(c.about)} · ${badge}`,c.message,c.reply?`<div class="replybox"><b>Reply from the principal</b><br>${esc(c.reply)}</div>`:"")}},
transport:{l:"Transport",o:"route",f:[["route","Route"],["bus_no","Bus no."],["stops","Stops","t"],["monthly_fee","Monthly fee (₹)","n"]],r:t=>item(t.route+" · Bus "+t.bus_no,"₹"+t.monthly_fee+" per month",t.stops,del(t))},
toppers:{l:"Toppers",o:"rank",asc:1,f:[["class_name","Class","C"],["rank","Position","RK"],["student_id","Student","S"],["exam","Exam"],["percentage","Percentage","n"]],
 view:rs=>{const mine=mgr?rs:rs.filter(r=>staff?myCls.includes(r.class_name):r.class_name===me.class_name),by={};mine.forEach(r=>(by[r.class_name]??=[]).push(r));
  const ks=Object.keys(by).sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b));
  return ks.map(c=>(mgr||ks.length>1?`<h3 class="subc">${esc(c)}</h3>`:"")+by[c].sort((a,b)=>a.rank-b.rank).map(t=>`<div class="topper"><span class="medal">${["🥇","🥈","🥉"][t.rank-1]||""}</span><div><b>${esc(t.student_name)}</b><small>${t.percentage}% · ${esc(t.exam||"")}</small></div>${del(t)}</div>`).join("")).join("")||'<p class="mini">No toppers added yet.</p>'}},
ptm:{l:"PTM schedule",tb:"ptm_dates",o:"ptm_date",asc:1,f:[["class_name","For","CA"],["ptm_date","Date","d"],["ptm_time","Time (e.g. 10:00 AM)","o"],["note","Note (optional)","o"]],
 r:p=>item(fmt(p.ptm_date)+(p.ptm_time?" · "+p.ptm_time:""),p.class_name==="all"?"All classes":esc(p.class_name),p.note||"",del(p))},
assign:{l:"Teachers",tb:"teacher_assignments",o:"class_name",asc:1,j:1,f:[["teacher_id","Teacher","TP"],["class_name","Class","C"],["role","Role","R"],["subject","Subject (subject teachers only)","o"]],
 r:a=>item(`${a.profiles?.full_name||"Teacher"} · ${a.class_name}`,a.is_class_teacher?"Class teacher (all subjects, attendance, timetable, toppers)":"Subject teacher: "+esc(a.subject)+" (notices for this subject only)","",del(a))},
admissions:{l:"Admissions",o:"created_at",
 view:rs=>{ADM_CACHE=rs;return `<div id="enrollOut"></div>`+(rs.map(a=>item(`${a.child_name} · ${a.class_applying}`,`${esc(a.ref_code)} · Applied ${fmt(a.created_at)} · Parent: ${esc(a.parent_name)} · ${esc(a.phone)}${callWaBtns(a.phone,a.parent_name,`Hello ${a.parent_name}, regarding ${a.child_name}'s admission (${a.ref_code}) at Vedic Techno School.`)}${a.email?" · "+esc(a.email):""}`,[a.address,a.previous_school&&"Previous school: "+a.previous_school,a.message].filter(Boolean).join(" | "),`<select data-adm="${a.id}">${Object.entries(STAT).map(([k,v])=>`<option value="${k}" ${k===a.status?"selected":""}>${v}</option>`).join("")}</select> <button class="btn small" data-reply="${a.id}">Reply to family</button>${a.status!=="enrolled"?` <button class="btn small ok" data-enroll="${a.id}">Enroll as student</button>`:` <span class="badge g">Enrolled</span>`}${a.school_reply?`<br><small>Shown to the family: ${esc(a.school_reply)}</small>`:""}`)).join("")||'<p class="mini">Nothing here yet.</p>')}},
tleaves:{l:"Leave requests",tb:"teacher_leaves",o:"created_at",
 view:rs=>renderTeacherLeaves(rs)}
};

const LB={mystudents:"My students",students:"Students",myremarks:"Principal notes",tremarks:"Teacher remarks",roster:"Classes",photos:"Bulk photos",myschedule:"My schedule",exams:"Exams",docs:"Documents",teachers:"My teachers",diary:"Remarks",ptm:"PTM dates",attendance:"Attendance",users:"People",admin:"Alerts",data:"Developer",tleaves:"Leave",gallery:"Gallery",reviews:"Reviews",notices:"Notices",events:"Events",toppers:"Toppers",fees:"Fees",results:"Results",timetable:"Timetable",complaints:"Complaints",admissions:"Admissions",transport:"Transport",assign:"Teachers",classwork:"Classwork / HW",syllabus:"Syllabus",substitutions:"Proxy planner",gatepass:"Gate pass",health:"Health card",payroll:"Staff & salary",calendar:"Calendar",polls:"Consent & polls",badges:"Star badges",doubts:"Doubt box",cocurricular:"Co-curricular",seating:"Exam seating",qrscan:"QR scanner",maintenance:"Maintenance",audit:"Audit log",digest:"Monthly digest",radar:"Early warning",papers:"Exam papers",timeline:"Memory timeline"};

function buildGroups(){
 if(!staff)return[["Learning",["notices","classwork","syllabus","doubts","badges","digest","timeline","calendar","events","timetable","exams","attendance","results","diary","teachers","toppers"]],["Fees & Services",["fees","transport","gatepass","health","polls","complaints"]]];
 if(isT)return[["My Classes",["notices","classwork","syllabus","doubts","cocurricular","badges","timeline","papers","calendar","events",...(ctCls.length?["mystudents","timetable","seating","gatepass","health","polls"]:[]),"myschedule",...(ctCls.length?["exams","attendance","results"]:[]),"diary","toppers","myremarks","maintenance","payroll","tleaves"]]];
 if(isOffice)return[["Classes",["roster","classwork","syllabus","doubts","cocurricular","seating","papers","timeline","calendar","timetable","exams","attendance","results","diary","toppers"]],["Fees & Transport",["fees","transport"]],["Office",["radar","qrscan","gatepass","health","polls","maintenance","admissions","ptm","students"]]];
 return[["School & Classes",["notices","classwork","syllabus","doubts","cocurricular","badges","timeline","seating","papers","calendar","events","roster","timetable","exams","attendance","results","diary","toppers","docs"]],["Fees & Transport",["fees","transport"]],["Staff & Operations",["radar","qrscan","substitutions","payroll","tleaves","tremarks","gatepass","health","polls","maintenance","complaints","admissions","ptm","assign","users","gallery","reviews","admin","audit","photos"]],...(dev?[["Developer",["data"]]]:[])];
}
function allModules(){return GR.flatMap(g=>g[1])}
function dockModules(){
 if(!staff)return["home","classwork","attendance","fees"];
 if(isT)return["home","classwork",ctCls.length?"attendance":"myschedule","calendar"];
 if(isOffice)return["home","attendance","fees","students"];
 return["home","attendance","fees","notices"];
}

function renderNavShell(){
 const mods=allModules();
 // Desktop sidebar
 const sn=document.getElementById("sideNav");
 if(sn){
  sn.innerHTML=`<button type="button" class="snav-btn ${curMod==="home"?"on":""}" data-nav="home">${ico("home")}<span>Home</span></button>`
   +GR.map(([gname,secs])=>`<div class="snav-grp">${esc(gname)}</div>`+secs.map(k=>`<button type="button" class="snav-btn ${curMod===k?"on":""}" data-nav="${k}">${ico(k)}<span data-i18n="t_${k}">${esc(LB[k]||T[k]?.l||k)}</span></button>`).join("")).join("");
 }
 // Mobile bottom dock
 const dk=document.getElementById("erpDock");
 if(dk){
  const dms=dockModules();
  dk.innerHTML=dms.map(k=>`<button type="button" class="dock-btn ${curMod===k?"on":""}" data-nav="${k}">${ico(k)}<span data-i18n="t_${k}">${esc(k==="home"?"Home":(LB[k]||T[k]?.l||k))}</span></button>`).join("")
   +`<button type="button" class="dock-btn" id="dockMore">${ico("more")}<span>Apps</span></button>`;
 }
 // All Apps Drawer grid
 const dg=document.getElementById("drawerGrid");
 if(dg){
  dg.innerHTML=mods.map(k=>`<button type="button" class="app-tile" data-nav="${k}"><span class="app-ic">${ico(k)}</span><span data-i18n="t_${k}">${esc(LB[k]||T[k]?.l||k)}</span></button>`).join("");
 }
}

function bindShellEvents(){
 const navClick=e=>{
  const b=e.target.closest("[data-nav]");
  if(b){const dr=document.getElementById("appDrawer");if(dr)dr.hidden=true;openModule(b.dataset.nav);return}
  if(e.target.closest("#dockMore")){
   const dr=document.getElementById("appDrawer");
   if(dr){dr.hidden=false;try{history.pushState({mod:curMod,drawer:true},"","#/"+((curMod==="home"?"":curMod+"/"))+"apps/");window._vtsNavDepth=(window._vtsNavDepth||0)+1}catch(x){}}
   return;
  }
  if(e.target.closest("#drawerClose")||e.target.id==="appDrawer"){
   const dr=document.getElementById("appDrawer");
   if(dr&&!dr.hidden){dr.hidden=true;if(/\/apps\/$/.test(location.hash))try{history.back()}catch(x){}}
  }
 };
 ["sideNav","erpDock","appDrawer"].forEach(id=>{const x=document.getElementById(id);if(x)x.onclick=navClick});
 if(!window._vtsPopBound){
  window._vtsPopBound=true;
  window.addEventListener("popstate",()=>{
   const dr=document.getElementById("appDrawer");
   const p=parseHashRoute();
   if(p.drawer){if(dr)dr.hidden=false;return}
   if(dr)dr.hidden=true;
   if(p.mod!==curMod||JSON.stringify(p.sub)!==JSON.stringify(curSub))openModule(p.mod,p.sub,{fromPop:true});
  });
 }
}

let curSub=[];
function routeHash(mod,sub=[]){
 const segs=(mod==="home"?[]:[mod,...(sub||[]).map(x=>encodeURIComponent(String(x))).filter(Boolean)]);
 return segs.length?"#/"+segs.join("/")+"/":"#/";
}
function parseHashRoute(){
 const raw=String(location.hash||"").replace(/^#\/?|\/+$/g,"");
 if(!raw)return{mod:"home",sub:[],drawer:false};
 const parts=raw.split("/").map(x=>{try{return decodeURIComponent(x)}catch(e){return x}}).filter(Boolean);
 const drawer=parts[parts.length-1]==="apps";
 if(drawer)parts.pop();
 const mod=parts[0]&&allModules().includes(parts[0])?parts[0]:"home";
 return{mod,sub:mod==="home"?[]:parts.slice(1),drawer};
}
function pushSubRoute(...sub){
 curSub=sub.filter(x=>x!==undefined&&x!==null&&x!=="");
 const target=routeHash(curMod,curSub);
 if(location.hash!==target){
  try{history.pushState({mod:curMod,sub:curSub},"",target);window._vtsNavDepth=(window._vtsNavDepth||0)+1}catch(e){}
 }
}
window._vtsHandleBack=()=>{
 for(const id of ["vtsUpdModal","apkGuideModal","credAsk","idEditAsk","pushAsk"]){
  const m=document.getElementById(id);if(m&&!m.hidden){m.hidden=true;return true}
 }
 const navMob=document.getElementById("navLinksMobile");
 if(navMob&&navMob.classList.contains("open")){navMob.classList.remove("open");document.getElementById("menuBtn")?.classList.remove("open");return true}
 const dr=document.getElementById("appDrawer");
 if(dr&&!dr.hidden){dr.hidden=true;if(/\/apps\/$/.test(location.hash))try{history.back()}catch(e){}return true}
 const openAdd=document.querySelector("#main details.addbox[open]");
 if(openAdd){openAdd.open=false;return true}
 const openUpi=document.querySelector("#main .upi-box:not([hidden])");
 if(openUpi){openUpi.hidden=true;return true}
 if(document.documentElement.classList.contains("member")&&(curMod!=="home"||curSub.length>0)){
  if((window._vtsNavDepth||0)>0){window._vtsNavDepth--;try{history.back();return true}catch(e){}}
  openModule("home");return true;
 }
 return false;
};

function openModule(k,sub=[],opts={}){
 if(k!=="home"&&!allModules().includes(k))k="home";
 curMod=k;
 curSub=Array.isArray(sub)?sub.filter(x=>x!==undefined&&x!==null&&x!==""):[];
 const nextHash=routeHash(k,curSub);
 if(!opts.fromPop){
  try{
   if(opts.replace)history.replaceState({mod:k,sub:curSub},"",nextHash);
   else if(location.hash!==nextHash){history.pushState({mod:k,sub:curSub},"",nextHash);window._vtsNavDepth=(window._vtsNavDepth||0)+1}
  }catch(e){}
 }
 renderNavShell();
 const main=document.getElementById("main");
 if(k==="home"){
  main.innerHTML='<div data-sec="home"></div>';
  home(main.firstChild);
  applyLang();
  window.scrollTo({top:0,behavior:"instant"});
  return;
 }
 const title=LB[k]||T[k]?.l||k;
 main.innerHTML=`<div class="mod-bar"><button type="button" class="mod-back" data-gohome="1">← Home</button><h2 data-i18n="t_${k}">${esc(title)}</h2></div><div class="secbody" data-sec="${k}"></div>`;
 const secEl=main.querySelector(".secbody");
 applySubToEl(k,secEl,curSub);
 renderSec(secEl);
 applyLang();
 window.scrollTo({top:0,behavior:"instant"});
}
function applySubToEl(k,el,sub){
 if(!el||!sub||!sub.length)return;
 if(k==="health"||k==="timeline")el.dataset.sid=sub[0];
 if(k==="calendar"&&/^\d{4}-\d{2}$/.test(sub[0])){el.dataset.cy=+sub[0].slice(0,4);el.dataset.cm=+sub[0].slice(5,7)-1}
 if(k==="payroll"){if(sub[0])el.dataset.dt=sub[0];if(sub[1])el.dataset.ym=sub[1]}
 if(k==="substitutions"){if(sub[0])el.dataset.dt=sub[0];if(sub[1])el.dataset.tid=sub[1]}
 if(k==="timetable"){if(sub[0])el.dataset.cls=sub[0];if(sub[1])el.dataset.mode=sub[1]}
 if(k==="cocurricular"){if(sub[0])el.dataset.cl=sub[0];if(sub[1])el.dataset.ex=sub[1]}
 if(k==="fees"&&sub[0]){FEE_FILT=sub[0]}
}

function renderSec(el){const x=el.dataset.sec;const M={notices:noticesUI,attendance:attend,admin:adminUI,users:people,students:studentsAdminUI,data:devData,docs:docsUI,teachers:teachersUI,photos:photosUI,roster:rosterUI,mystudents:mystudentsUI,gallery:galleryUI,reviews:reviewsModUI,timetable:timetableUI,classwork:classworkUI,syllabus:syllabusUI,substitutions:substitutionsUI,gatepass:gatepassUI,health:healthUI,payroll:payrollUI,calendar:calendarUI,polls:pollsUI,transport:transportUI,badges:badgesUI,doubts:doubtsUI,cocurricular:cocurricularUI,seating:seatingUI,qrscan:qrscanUI,maintenance:maintenanceUI,audit:auditUI,digest:digestUI,radar:radarUI,papers:papersUI,timeline:timelineUI};M[x]?M[x](el):load(el)}
function goto(x){if(x==="home"||allModules().includes(x))openModule(x)}

window.mountPortal=async()=>{
 try{me=await getMe();if(me)localStorage.setItem("vts-cache-me",JSON.stringify(me))}catch(e){try{me=JSON.parse(localStorage.getItem("vts-cache-me")||"null")}catch(x){me=null}}
 if(!me)return false;
 staff=me.role!=="student";dev=me.role==="developer";admin=dev||me.role==="principal";isOffice=me.role==="admin";mgr=admin||isOffice;isT=me.role==="teacher";
 me.designation=({developer:"Developer",principal:"Principal",admin:"Administrator",teacher:"Teacher"})[me.role]||"";
 await loadSchoolSettings();
 if(isT){const r=await cachedFetch("asg",()=>sb.from("teacher_assignments").select("*"));asg=r.data||[];ctCls=[...new Set(asg.filter(a=>a.is_class_teacher).map(a=>a.class_name))];subj=asg.filter(a=>!a.is_class_teacher);myCls=[...new Set(asg.map(a=>a.class_name))]}
 if(staff){await refreshPeople()}
 $("hello").textContent=me.full_name||"Welcome";
 $("who").textContent=staff?(isT?(asg.map(a=>a.is_class_teacher?"Class teacher, "+a.class_name:a.subject+", "+a.class_name).join(" · ")||"Teacher"):me.designation):(me.class_name||"Class not set yet")+(me.roll_no?" · Roll "+me.roll_no:"");
 const av=$("avatar");av.textContent=(me.full_name||"?").trim()[0].toUpperCase();av.dataset.photo=me.photo_path||"";hydratePhotos(document);
 av.onclick=()=>pickPhoto(me.id,async p=>{await sb.rpc("set_my_photo",{p});me.photo_path=p;av.dataset.photo=p;hydratePhotos(document)});
 try{localStorage.setItem("vts-role",me.role)}catch(e){}document.documentElement.classList.toggle("staff",staff);
 LB.timetable=isT?"Class timetable":mgr?"Timetables":"Timetable";LB.complaints=staff?"Complaints":"Complaint";LB.tleaves=admin?"Teacher leaves":"Leave";
 GR=buildGroups();
 bindShellEvents();
 const initR=parseHashRoute();
 window._vtsNavDepth=initR.mod!=="home"?1:0;
 openModule(initR.mod,initR.sub,{replace:true});
 if(initR.drawer){const dr=document.getElementById("appDrawer");if(dr)dr.hidden=false}
 pushUI();
 return true;
};

async function loadSchoolSettings(){try{const{data}=await sb.from("school_settings").select("*");if(Array.isArray(data)){cachePut("settings",data);const m=Object.fromEntries(data.map(x=>[x.key,x.value]));if(m.upi_id!==undefined)UPI.id=m.upi_id||"";if(m.upi_name)UPI.name=m.upi_name;window.SCHOOL_SIG_URL=m.principal_sig_url||""}}catch(e){const c=cacheGet("settings");if(Array.isArray(c?.data)){const m=Object.fromEntries(c.data.map(x=>[x.key,x.value]));if(m.upi_id!==undefined)UPI.id=m.upi_id||"";if(m.upi_name)UPI.name=m.upi_name;window.SCHOOL_SIG_URL=m.principal_sig_url||""}}}

async function load(el){ctx(el);const k=tab,t=T[k];el.innerHTML='<p class="mini">Loading…</p>';
 if(k==="complaints"&&!staff){const cr=await cachedFetch("ctl",()=>sb.rpc("class_teachers"));CTL=cr.data||[]}
 if(k==="fees")await loadSchoolSettings();
 const selFields=t.j?"*,profiles(full_name,class_name,roll_no,login_id,photo_path,phone,admission_no,blood_group,dob,parent_name,address)":"*";
 const res=await cachedFetch("tab_"+k,()=>sb.from(t.tb||k).select(selFields).order(t.o,{ascending:!!t.asc}));ctx(el);
 if(res.err&&!res.data){el.innerHTML=`<div class="msg error">${esc(res.err.message||"Could not load data")}</div>`;return}
 el._rows=(res.data||[]).filter(t.filter||(()=>true));
 if(k==="results"){window._resRows=el._rows}
 const body=t.view?t.view(el._rows):(el._rows.map(t.r).join("")||'<p class="mini">Nothing here yet.</p>');
 const showAdd=!res.offline&&((k==="tleaves"&&isT)||canAdd(k));
 const addSum=k==="notices"?"Post a notice":k==="complaints"?"Write a complaint or message":k==="tleaves"?"Apply for leave":"Add new";
 el.innerHTML=(res.offline&&res.ts?offlineBar(res.ts):"")+(showAdd&&t.f?`<details class="addbox"><summary>+ ${addSum}</summary><div class="card">${t.f.map(([f,l,ty])=>`<label>${l}${fld(f,ty)}</label>`).join("")}<button class="btn" id="save">Save</button> <button class="btn ghost" type="button" data-cancel="1">Cancel</button><div class="msg" id="fm" role="alert"></div></div></details>`:"")+`<div class="list">${body}</div>`;
 const sv=el.querySelector("#save");if(sv)sv.onclick=()=>{ctx(el);add()};
 if(k==="assign"&&!res.offline)el.insertAdjacentHTML("beforeend",bulkAssignBox());
 if(k==="fees"&&mgr&&!res.offline)el.insertAdjacentHTML("beforeend",`<div class="card"><button type="button" class="btn small warn" data-feenotify="1">Send This Month's Fee Due Notifications</button><div class="msg" id="feenm"></div></div>`+bulkFeeBox()+(admin?upiSettingsBox():""));
 if(k==="timetable"&&sv)fillRoster(el);
 if(k==="tleaves"&&isT&&!res.offline)el.insertAdjacentHTML("afterbegin",teacherLeaveForm());
 if(k==="myschedule")renderMyProxies(el);
 if(k==="results")bindResultTrendPicker(el)}

/* ---------- Fee Payment Timeliness Graphs & Summary ---------- */
function classifyFees(rs){
 const td=today(),onTime=[],late=[],overdue=[],upcoming=[];
 (rs||[]).forEach(x=>{
  if(x.paid){if(!x.due_date||(x.paid_on||"")<=x.due_date)onTime.push(x);else late.push(x)}
  else{if(x.due_date&&x.due_date<td)overdue.push(x);else upcoming.push(x)}
 });
 return{onTime,late,overdue,upcoming};
}
function monthlyFeeStats(rs){
 const by={};
 (rs||[]).forEach(x=>{
  const dt=(x.due_date||x.paid_on||x.created_at||today()).slice(0,7);
  if(!/^\d{4}-\d{2}$/.test(dt))return;
  const cur=by[dt]||(by[dt]={m:dt,onTime:0,late:0,overdue:0,upcoming:0,total:0});
  cur.total++;
  if(x.paid){if(!x.due_date||(x.paid_on||"")<=x.due_date)cur.onTime++;else cur.late++}
  else if(x.due_date&&x.due_date<today())cur.overdue++;
  else cur.upcoming++;
 });
 const arr=Object.values(by).sort((a,b)=>a.m.localeCompare(b.m)).slice(-8);
 arr.forEach(c=>{const denom=c.onTime+c.late+c.overdue;c.pct=denom?Math.round((c.onTime/denom)*100):null});
 return arr;
}
function feeDaysDiff(a,b){if(!a||!b)return null;return Math.round((new Date(a)-new Date(b))/864e5)}
function renderFeeAnalytics(rs){
 if(!rs||!rs.length)return"";
 const {onTime,late,overdue,upcoming}=classifyFees(rs);
 const amt=a=>a.reduce((s,x)=>s+Number(x.amount||0),0);
 const denom=onTime.length+late.length+overdue.length;
 const onPct=denom?Math.round((onTime.length/denom)*100):0,latePct=denom?Math.round((late.length/denom)*100):0,ovPct=denom?Math.max(0,100-onPct-latePct):0;
 const months=monthlyFeeStats(rs),scored=months.filter(m=>m.pct!==null);
 const best=scored.length?scored.reduce((a,b)=>b.pct>a.pct?b:a):null,worst=scored.length?scored.reduce((a,b)=>b.pct<a.pct?b:a):null;
 const W=330,H=138,PL=24,PR=10,PT=18,PB=28,cw=W-PL-PR,ch=H-PT-PB;
 const maxT=Math.max(1,...months.map(m=>m.onTime+m.late+m.overdue)),bw=months.length?Math.min(28,Math.max(12,(cw/months.length)-8)):20;
 const bars=months.map((m,i)=>{
  const cx=PL+(i+0.5)*(cw/Math.max(1,months.length)),x=cx-bw/2;
  const hOn=(m.onTime/maxT)*ch,hLt=(m.late/maxT)*ch,hOv=(m.overdue/maxT)*ch;
  const yOv=PT+ch-hOv,yLt=yOv-hLt,yOn=yLt-hOn,mLbl=new Date(m.m+"-01").toLocaleDateString("en-IN",{month:"short"});
  return `<rect x="${x.toFixed(1)}" y="${yOv.toFixed(1)}" width="${bw.toFixed(1)}" height="${hOv.toFixed(1)}" fill="#e11d48" rx="2"/><rect x="${x.toFixed(1)}" y="${yLt.toFixed(1)}" width="${bw.toFixed(1)}" height="${hLt.toFixed(1)}" fill="#f59e0b" rx="2"/><rect x="${x.toFixed(1)}" y="${yOn.toFixed(1)}" width="${bw.toFixed(1)}" height="${hOn.toFixed(1)}" fill="#16a34a" rx="2"/>${m.pct!==null?`<text x="${cx.toFixed(1)}" y="${Math.max(10,yOn-4).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#181b38">${m.pct}%</text>`:""}<text x="${cx.toFixed(1)}" y="${H-6}" text-anchor="middle" font-size="8.5" fill="#5c6480">${mLbl}</text>`;
 }).join("");
 const listMap={late,overdue,ontime:onTime},curList=(listMap[FEE_FILT]||late).slice(0,25),td=today();
 const rowsHTML=curList.length?`<div style="overflow-x:auto"><table><tr><th>Student</th><th>Fee</th><th>Due</th><th>Status</th><th></th></tr>${curList.map(x=>{
  const d=x.paid?feeDaysDiff(x.paid_on,x.due_date):feeDaysDiff(td,x.due_date);
  const tag=x.paid?(d!==null&&d>0?`<span class="badge w">${d}d late (${fmt(x.paid_on)})</span>`:`<span class="badge g">${d!==null&&d<0?Math.abs(d)+"d early":"On time"}</span>`):`<span class="badge r">${d!==null?d+"d overdue":"Overdue"}</span>`;
  const wmsg=`Hello, fee reminder from Vedic Techno School for ${x.profiles?.full_name||"your child"} (${x.profiles?.class_name||""}): ₹${x.amount} for ${x.title} (due ${fmt(x.due_date)}).`;
  return `<tr><td><b>${esc(x.profiles?.full_name||"Student")}</b><br><small class="mini">${esc(x.profiles?.class_name||"")}</small></td><td>${esc(x.title)}<br><small>₹${x.amount}</small></td><td>${fmt(x.due_date)}</td><td>${tag}</td><td>${callWaBtns(x.profiles?.phone,x.profiles?.full_name,wmsg)}</td></tr>`;
 }).join("")}</table></div>`:'<p class="mini">No records in this category.</p>';
 return `<div class="card"><h2>Fee payment timeliness</h2>
  <div class="fee-kpis">
   <div class="fee-kpi"><b class="okc">${onTime.length}</b><small>Paid on time (₹${amt(onTime).toLocaleString("en-IN")})</small></div>
   <div class="fee-kpi"><b style="color:#d97706">${late.length}</b><small>Paid late (₹${amt(late).toLocaleString("en-IN")})</small></div>
   <div class="fee-kpi"><b class="errc">${overdue.length}</b><small>Overdue (₹${amt(overdue).toLocaleString("en-IN")})</small></div>
   <div class="fee-kpi"><b>${upcoming.length}</b><small>Upcoming due (₹${amt(upcoming).toLocaleString("en-IN")})</small></div>
  </div>
  <div class="fee-stack"><span style="width:${onPct}%;background:#16a34a"></span><span style="width:${latePct}%;background:#f59e0b"></span><span style="width:${ovPct}%;background:#e11d48"></span></div>
  <div class="fee-legend"><span><i class="cal-dot" style="background:#16a34a"></i>On time (${onPct}%)</span><span><i class="cal-dot" style="background:#f59e0b"></i>Paid late (${latePct}%)</span><span><i class="cal-dot" style="background:#e11d48"></i>Overdue (${ovPct}%)</span></div>
  ${months.length?`<div class="trend-box"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;margin-bottom:6px"><b>Monthly on-time fee performance</b>${best?`<small class="mini">Best: <b class="okc">${new Date(best.m+"-01").toLocaleDateString("en-IN",{month:"short",year:"numeric"})} (${best.pct}%)</b>${worst&&worst.m!==best.m?` · Lowest: <b class="errc">${new Date(worst.m+"-01").toLocaleDateString("en-IN",{month:"short",year:"numeric"})} (${worst.pct}%)</b>`:""}</small>`:""}</div><svg class="trend-svg" viewBox="0 0 ${W} ${H}">${bars}</svg></div>`:""}
  <div class="fee-pills"><button type="button" class="btn small ${FEE_FILT==="late"?"":"ghost"}" data-feefilt="late">Paid late (${late.length})</button><button type="button" class="btn small ${FEE_FILT==="overdue"?"":"ghost"}" data-feefilt="overdue">Overdue unpaid (${overdue.length})</button><button type="button" class="btn small ${FEE_FILT==="ontime"?"":"ghost"}" data-feefilt="ontime">Paid on time (${onTime.length})</button></div>
  ${rowsHTML}
 </div>`;
}

/* ---------- Results Improvement & Progress Trend Chart ---------- */
function renderTrendSection(rs){
 if(!rs||!rs.length)return"";
 let sid=null,stuSel="";
 if(staff){
  const seen=new Map();
  rs.forEach(r=>{if(r.student_id&&!seen.has(r.student_id))seen.set(r.student_id,(r.profiles?.full_name||"Student")+(r.profiles?.class_name?" ("+r.profiles.class_name+")":""))});
  const ids=[...seen.keys()];if(!ids.length)return"";
  sid=window._trendStu&&seen.has(window._trendStu)?window._trendStu:ids[0];
  stuSel=`<label style="margin-top:0">Student progress chart<select id="resTrendStu">${ids.map(id=>`<option value="${esc(id)}" ${id===sid?"selected":""}>${esc(seen.get(id))}</option>`).join("")}</select></label>`;
 }else{sid=me.id}
 const mine=rs.filter(r=>r.student_id===sid);if(!mine.length)return stuSel;
 const exMap=new Map();
 mine.forEach(r=>{const k=r.exam||"Exam";const cur=exMap.get(k)||{m:0,M:0,rows:[]};cur.m+=Number(r.marks)||0;cur.M+=Number(r.max_marks)||0;cur.rows.push(r);exMap.set(k,cur)});
 const pts=[...exMap.entries()].map(([exam,v])=>({exam,pct:v.M?+(v.m/v.M*100).toFixed(1):0,rows:v.rows}));
 const latest=pts[pts.length-1],prev=pts.length>1?pts[pts.length-2]:null,diff=prev?+(latest.pct-prev.pct).toFixed(1):null;
 let verdict="";
 if(diff===null)verdict=`<div class="alertbar" style="background:#eef2ff;border-color:#c7d2fe;color:#161844;margin-bottom:10px"><div><b>${esc(latest.exam)}: ${latest.pct}%</b><br><span class="mini">Improvement comparison will appear automatically once a second exam is added.</span></div></div>`;
 else if(diff>=1)verdict=`<div class="alertbar" style="background:#dcfce7;border-color:#86efac;color:#14532d;margin-bottom:10px"><div><b>Improved by +${diff}%!</b><br><span>${staff?"Student":"Your child"} went up from <b>${prev.pct}%</b> (${esc(prev.exam)}) to <b>${latest.pct}%</b> (${esc(latest.exam)}).</span></div><span class="badge g">+${diff}%</span></div>`;
 else if(diff<=-1)verdict=`<div class="alertbar" style="background:#fee2e2;border-color:#fca5a5;color:#881337;margin-bottom:10px"><div><b>Did not improve (${diff}%)</b><br><span>Score changed from <b>${prev.pct}%</b> (${esc(prev.exam)}) to <b>${latest.pct}%</b> (${esc(latest.exam)}). Needs attention.</span></div><span class="badge r">${diff}%</span></div>`;
 else verdict=`<div class="alertbar" style="background:#fef3c7;border-color:#fde68a;color:#78350f;margin-bottom:10px"><div><b>Steady performance (${latest.pct}%)</b><br><span>Similar score compared to ${esc(prev.exam)} (${prev.pct}%).</span></div><span class="badge w">${diff>=0?"+":""}${diff}%</span></div>`;
 const W=320,H=134,PL=28,PR=16,PT=18,PB=28,cw=W-PL-PR,ch=H-PT-PB;
 const coords=pts.map((p,i)=>({x:pts.length===1?PL+cw/2:PL+(i*(cw/(pts.length-1))),y:PT+ch-(Math.max(0,Math.min(100,p.pct))/100)*ch,...p}));
 const area=coords.length>1?`M${coords[0].x.toFixed(1)},${PT+ch} `+coords.map(c=>`L${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ")+` L${coords[coords.length-1].x.toFixed(1)},${PT+ch} Z`:"";
 const segs=coords.slice(1).map((c,i)=>{const p=coords[i],col=c.pct>=p.pct?"#16a34a":"#dc2626";return `<line x1="${p.x.toFixed(1)}" y1="${p.y.toFixed(1)}" x2="${c.x.toFixed(1)}" y2="${c.y.toFixed(1)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`}).join("");
 const grid=[0,50,100].map(v=>{const y=PT+ch-(v/100)*ch;return `<line x1="${PL}" y1="${y}" x2="${W-PR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3"/><text x="2" y="${y+3}" font-size="9" fill="#5c6480">${v}%</text>`}).join("");
 const dots=coords.map((c,i)=>{const prevP=i>0?coords[i-1]:null,col=!prevP?"#4f46e5":c.pct>=prevP.pct?"#16a34a":"#dc2626";return `<circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="5" fill="${col}" stroke="#fff" stroke-width="2"/><text x="${c.x.toFixed(1)}" y="${(c.y-9).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#161844">${c.pct}%</text><text x="${c.x.toFixed(1)}" y="${H-6}" text-anchor="middle" font-size="8.5" fill="#5c6480">${esc(c.exam.slice(0,11))}</text>`}).join("");
 const prevSubMap=prev?Object.fromEntries(prev.rows.map(r=>[String(r.subject||"").toLowerCase(),r.max_marks?Math.round((r.marks/r.max_marks)*100):0])):{};
 const subBars=latest.rows.map(r=>{const sp=r.max_marks?Math.round((r.marks/r.max_marks)*100):0,oldSp=prevSubMap[String(r.subject||"").toLowerCase()],sd=oldSp!==undefined?sp-oldSp:null;const badge=sd===null?`<b>${sp}%</b>`:`<b class="${sd>0?"okc":sd<0?"errc":""}">${sp}% <small>(${sd>=0?"+":""}${sd}%)</small></b>`;return `<div class="sub-bar-row"><span>${esc(r.subject)}</span><div class="sub-bar-track"><span style="width:${Math.min(100,sp)}%;${sd!==null&&sd<0?"background:#dc2626":""}"></span></div>${badge}</div>`}).join("");
 return `<div class="card">${stuSel}<h2>Performance &amp; improvement graph</h2>${verdict}<div class="trend-box"><svg class="trend-svg" viewBox="0 0 ${W} ${H}">${grid}${area?`<path d="${area}" fill="rgba(79,70,229,.1)"/>`:""}${segs}${dots}</svg></div><p class="mini" style="margin:0 0 6px"><b>${esc(latest.exam)}</b> — subject breakdown${prev?` (vs ${esc(prev.exam)})`:""}</p><div class="sub-bars">${subBars}</div></div>`;
}
function bindResultTrendPicker(el){const s=el.querySelector("#resTrendStu");if(s)s.onchange=()=>{window._trendStu=s.value;const list=el.querySelector(".list");if(list&&window._resRows){const g={};REP={};window._resRows.forEach(r=>(g[r.student_id+"|"+r.exam]??=[]).push(r));list.innerHTML=renderTrendSection(window._resRows)+Object.entries(g).map(([k,a],i)=>{const m=a.reduce((sm,r)=>sm+r.marks,0),M=a.reduce((sm,r)=>sm+r.max_marks,0),p=M?m/M*100:0,gr=gradeOf(p);REP[i]={student:a[0].profiles||{},exam:a[0].exam,rows:a};return `<div class="card" id="rc${i}"><h3>${esc(a[0].exam)} report card</h3><p class="mini">${esc(a[0].profiles?.full_name)} · ${esc(a[0].profiles?.class_name||"")}</p><table><tr><th>Subject</th><th>Marks</th></tr>${a.map(r=>`<tr><td>${esc(r.subject)}</td><td>${r.marks} / ${r.max_marks}${mayDel(r)?` <button class="btn small danger" data-del="${r.id}">x</button>`:""}</td></tr>`).join("")}<tr><th>Total</th><th>${m} / ${M} · ${p.toFixed(1)}% · Grade ${gr}</th></tr></table>${admin?`<button class="btn small" data-rcard="${i}">Print report card</button>`:""}</div>`}).join("");bindResultTrendPicker(el)}}}

/* ---------- Fees UPI QR & Verification + Call/WhatsApp ---------- */
function renderFees(rs){
 if(!rs.length)return'<p class="mini">No fees yet.</p>';
 return rs.map(x=>{
  const pendingUtr=!x.paid&&x.utr_no;
  const statusBadge=x.paid?`<span class="badge g">Paid ${fmt(x.paid_on)}</span>`:pendingUtr?`<span class="badge w">Verification Pending · UTR ${esc(x.utr_no)}</span>`:`<span class="badge r">Due</span>`;
  let acts="";
  if(x.paid)acts=`<button class="btn small" data-rc="${x.id}">Receipt</button>`;
  else if(mgr){
   const wmsg=`Hello, fee reminder from Vedic Techno School for ${x.profiles?.full_name||"your child"} (${x.profiles?.class_name||""}): ₹${x.amount} for ${x.title} is due on ${fmt(x.due_date)}.`;
   acts=(pendingUtr?`<button class="btn small ok" data-pay="${x.id}">Verify &amp; mark paid</button> <button class="btn small ghost" data-clrutr="${x.id}">Reject UTR</button>`:`<button class="btn small ok" data-pay="${x.id}">Mark paid</button>`)+callWaBtns(x.profiles?.phone,x.profiles?.full_name,wmsg);
  }else if(!staff){
   acts=`<button class="btn small" data-upishow="${x.id}">${pendingUtr?"Update Payment Proof":"Pay via UPI / Submit Proof"}</button><div class="upi-box" id="upi_${x.id}" hidden></div>`;
  }
  const disc=Number(x.discount_applied||0)>0?`<span class="badge g">Concession ₹${esc(x.discount_applied)}</span> `:"";
  const proofLnk=x.proof_url?`<br><a href="${esc(x.proof_url)}" target="_blank" rel="noopener" class="mini" style="color:var(--accent);font-weight:600">View payment screenshot ↗</a>`:"";
  const noteLine=(pendingUtr&&x.payment_note?`<br><small>Note: ${esc(x.payment_note)}</small>`:"")+proofLnk;
  return `<div class="item"><h3>${esc(x.title)} · ₹${x.amount}</h3><small>${staff?esc(x.profiles?.full_name)+" · ":""}Due ${fmt(x.due_date)} · ${disc}${statusBadge}${noteLine}</small><div style="margin-top:4px;display:flex;flex-wrap:wrap;align-items:center;gap:4px">${acts}${del(x)}</div></div>`;
 }).join("");
}
const upiSettingsBox=()=>`<details class="addbox"><summary>UPI Payment QR Settings</summary><div class="card"><p class="mini">Set your school UPI ID so parents see a scannable QR code and Pay button on unpaid fees.</p><label>School UPI ID<input id="supi" value="${esc(UPI.id)}" placeholder="e.g. vedictechno@sbi"></label><label>Payee name<input id="supin" value="${esc(UPI.name)}" placeholder="Vedic Techno School"></label><button class="btn" data-saveupi="1">Save UPI settings</button><div class="msg" id="upim"></div></div></details>`;
function showUpiPanel(sec,feeId){
 const box=sec.querySelector("#upi_"+feeId),fee=(sec._rows||[]).find(r=>String(r.id)===String(feeId));
 if(!box||!fee)return;if(!box.hidden){box.hidden=true;return}box.hidden=false;
 const upiId=(UPI.id||"").trim(),upiName=(UPI.name||"Vedic Techno School").trim();
 const upiUri=upiId?`upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(upiName)}&am=${encodeURIComponent(fee.amount)}&cu=INR&tn=${encodeURIComponent(fee.title)}`:"";
 const qrUrl=upiUri?`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(upiUri)}`:"";
 box.innerHTML=(upiId?`<div class="upi-qr"><img src="${qrUrl}" alt="UPI QR code"><div><b>Pay ₹${esc(fee.amount)} via UPI</b><p class="mini" style="margin:4px 0">UPI ID: <code>${esc(upiId)}</code></p><a class="btn small" href="${upiUri}">Open UPI App</a> <button type="button" class="btn small ghost" data-copy="${esc(upiId)}">Copy UPI ID</button></div></div>`:`<p class="mini">Pay at the school office or bank, then enter your UTR / receipt reference below for verification.</p>`)
 +`<label>UTR / Transaction Reference No.<input id="utr_in_${fee.id}" value="${esc(fee.utr_no||"")}" placeholder="12-digit UTR or reference no."></label><label>Payment Screenshot (optional)<input type="file" id="utr_img_${fee.id}" accept="image/*"></label><label>Note (optional)<input id="utr_nt_${fee.id}" value="${esc(fee.payment_note||"")}" placeholder="e.g. Paid via PhonePe"></label><button type="button" class="btn small ok" data-utrsubmit="${fee.id}">Submit for Verification</button><div class="msg" id="utr_m_${fee.id}"></div>`;
}

/* ---------- Teacher Leave Requests ---------- */
const teacherLeaveForm=()=>`<div class="card"><h2>Apply for leave</h2><p class="mini">Leave requests go directly to the Principal / Developer for approval.</p><div class="row2"><label>From date<input id="tl_from" type="date" value="${today()}"></label><label>To date<input id="tl_to" type="date" value="${today()}"></label></div><label>Leave type<select id="tl_type"><option>Casual</option><option>Sick</option><option>Emergency</option><option>Other</option></select></label><label>Reason<textarea id="tl_reason" rows="2" placeholder="Briefly explain the reason for leave"></textarea></label><button class="btn" data-tladd="1">Submit leave request</button><div class="msg" id="tlm"></div></div>`;
function renderTeacherLeaves(rs){
 if(!rs.length)return'<p class="mini">No leave requests yet.</p>';
 return rs.map(l=>{
  const bc=l.status==="approved"?"g":l.status==="rejected"?"r":"w",badge=`<span class="badge ${bc}">${esc(l.status.toUpperCase())}</span>`,who=admin?`${esc(l.teacher_name||"Teacher")} · `:"";
  const act=admin?`<textarea data-tlr="${l.id}" rows="2" placeholder="Reply / remark (optional)">${esc(l.admin_reply||"")}</textarea><button class="btn small ok" data-lvst="approved:${l.id}">Approve</button> <button class="btn small danger" data-lvst="rejected:${l.id}">Reject</button> <button class="btn small ghost" data-lvdel="${l.id}">Delete</button>`:(l.status==="pending"?`<button class="btn small danger" data-lvdel="${l.id}">Cancel request</button>`:"");
  return `<div class="item"><h3>${who}${esc(l.leave_type||"Leave")} (${fmt(l.from_date)} to ${fmt(l.to_date)})</h3><small>Submitted ${fmt(l.created_at)} · ${badge}</small><p>${esc(l.reason)}</p>${l.admin_reply&&!admin?`<div class="replybox"><b>Principal's note</b><br>${esc(l.admin_reply)}</div>`:""}${act}</div>`;
 }).join("");
}

/* ---------- Dynamic Gallery Manager & Review Moderation ---------- */
async function galleryUI(el){
 el.innerHTML=`<div class="card"><h2>School photo gallery</h2><p class="mini">Upload campus or event photos here. They appear automatically in the Gallery slider on the homepage.</p><label>Select photos (one or more)<input type="file" id="gfiles" accept="image/*" multiple></label><label>Caption (optional)<input id="gcap" maxlength="120" placeholder="e.g. Annual Sports Day 2026"></label><button class="btn" id="gup">Upload to gallery</button><div class="msg" id="gm"></div></div><div class="card"><h2>Uploaded gallery photos</h2><div id="glist"><p class="mini">Loading…</p></div></div>`;
 const draw=async()=>{const{data,error}=await sb.from("gallery_photos").select("*").order("sort_order",{ascending:true}).order("created_at",{ascending:false});const box=el.querySelector("#glist");
  if(error){box.innerHTML=`<div class="msg error">${esc(error.message)}</div>`;return}
  if(!data||!data.length){box.innerHTML='<p class="mini">No uploaded gallery photos yet.</p>';return}
  box.innerHTML=`<div class="gal-grid">${data.map(p=>`<div class="gal-card"><img src="${esc(p.image_url)}" alt="${esc(p.caption||"")}"><div class="gal-meta">${p.caption?`<span>${esc(p.caption)}</span>`:""}${shareBtn(p.caption||"Vedic Techno School Photo","",p.image_url)}<button class="btn small danger" data-gdel="${p.id}" data-gpath="${esc(p.storage_path||"")}">Delete</button></div></div>`).join("")}</div>`;
 };
 draw();
 el.querySelector("#gup").onclick=async()=>{
  const fs=[...el.querySelector("#gfiles").files],m=el.querySelector("#gm"),cap=el.querySelector("#gcap").value.trim()||null;
  if(!fs.length){m.className="msg error";m.textContent="Choose at least one photo.";return}
  m.className="msg";let ok=0,fail=0;
  for(let i=0;i<fs.length;i++){m.textContent=`Uploading ${i+1} of ${fs.length}…`;
   try{const blob=await shrink(fs[i],1200),path=`photo_${Date.now()}_${i}_${Math.random().toString(36).slice(2,6)}.jpg`,u=await sb.storage.from("gallery").upload(path,blob,{upsert:true,contentType:"image/jpeg"});if(u.error)throw u.error;const{data:pub}=sb.storage.from("gallery").getPublicUrl(path);const ins=await sb.from("gallery_photos").insert({storage_path:path,image_url:pub.publicUrl,caption:cap});if(ins.error)throw ins.error;ok++}catch(e){fail++}}
  el.querySelector("#gfiles").value="";el.querySelector("#gcap").value="";
  m.className="msg "+(fail?"error":"ok");m.textContent=`Uploaded ${ok} photo${ok===1?"":"s"}.`+(fail?` ${fail} failed.`:"");draw();
 };
}
async function reviewsModUI(el){
 el.innerHTML=`<div class="card"><h2>Review moderation</h2><p class="mini">New reviews submitted by parents wait here until you approve them.</p><div id="revmod"><p class="mini">Loading…</p></div></div>`;
 const draw=async()=>{const{data,error}=await sb.from("reviews").select("*").order("approved",{ascending:true}).order("created_at",{ascending:false});const box=el.querySelector("#revmod");
  if(error){box.innerHTML=`<div class="msg error">${esc(error.message)}</div>`;return}
  if(!data||!data.length){box.innerHTML='<p class="mini">No submitted reviews in the moderation queue yet.</p>';return}
  box.innerHTML=data.map(r=>`<div class="item"><h3>${esc(r.name)} · ${"★".repeat(r.rating||5)}</h3><small>${fmt(r.created_at)} · <span class="badge ${r.approved?"g":"w"}">${r.approved?"Published":"Pending approval"}</span></small><p>${esc(r.review)}</p><div>${r.approved?`<button class="btn small ghost" data-rvap="0:${r.id}">Hide</button>`:`<button class="btn small ok" data-rvap="1:${r.id}">Approve &amp; publish</button>`} <button class="btn small danger" data-rvdel="${r.id}">Delete</button></div></div>`).join("");
 };
 draw();el._redrawReviews=draw;
}

async function fillRoster(el){const c=el.querySelector("#f_class_name"),sel=el.querySelector("#f_tt");if(!c||!sel)return;const{data}=await sb.rpc("class_roster",{c:c.value});
 sel.innerHTML=(data||[]).filter(r=>r.subject).map(r=>`<option value="${esc(r.teacher_id)}|${esc(r.subject)}" data-n="${esc(r.full_name)}">${esc(r.subject)} · ${esc(r.full_name)}</option>`).join("")||'<option value="|">No subject teachers assigned yet</option>'}
const SPL=()=>students.slice().sort((a,b)=>a.full_name.localeCompare(b.full_name));
const spOpts=L=>L.map(x=>`<option value="${esc(x.id)}">${esc(x.full_name)} (${esc(x.class_name||"?")}${x.roll_no?", roll "+x.roll_no:""})</option>`).join("");
function spFill(sp,fn){const sel=sp.querySelector("select"),L=SPL().filter(fn);sel.innerHTML=spOpts(L);if(L.length)sel.selectedIndex=0}
function spick(id){const L=SPL(),ls=[...new Set(L.map(x=>x.full_name.trim()[0].toUpperCase()))].sort();
 return `<div class="sp"><div class="azbar"><button type="button" class="az" data-az="*">All</button>${ls.map(l=>`<button type="button" class="az" data-az="${l}">${l}</button>`).join("")}</div><input class="spf" placeholder="Type a name to search"><select ${id} size="6" class="splist">${spOpts(L)}</select></div>`}
function fld(k,ty){const id=`id="f_${k}"`,o=a=>a.map(x=>Array.isArray(x)?`<option value="${esc(x[0])}">${esc(x[1])}</option>`:`<option value="${esc(x)}">${esc(x)}</option>`).join("");
 return ty==="AB"?`<select ${id}>${o(["My child",...[...new Set(CTL.map(t=>"Teacher: "+t.full_name))],"Something else"])}</select>`:ty==="TT"?`<select ${id}><option value="|">Loading…</option></select><input id="f_${k}_o" placeholder="Or type a subject (no teacher)">`:ty==="K"?`<select ${id}><option value="good">Did well</option><option value="improve">Needs improvement</option><option value="note">General remark</option><option value="complaint">Complaint</option></select>`:ty==="RK"?`<select ${id}><option value="1">1st position</option><option value="2">2nd position</option><option value="3">3rd position</option></select>`:ty==="CA"?`<select ${id}>${o([["all","All classes"],...CLASSES])}</select>`:ty==="F"?`<input ${id} type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png">`:ty==="t"?`<textarea ${id} rows="3"></textarea>`:ty==="CS"?(()=>{const sc=scope();return `<select ${id} data-cs="${k}">${sc.map(x=>`<option value="${esc(x.c)}|${esc(x.s||"")}">${esc(x.l)}</option>`).join("")}</select><input id="f_${k}_s" placeholder="${tab==="notices"?"Subject (optional)":"Subject"}" ${sc[0]&&sc[0].s?"hidden":""}>`+(tab==="notices"?`<div id="f_${k}_p" hidden>${spick(`id="f_${k}_stu"`)}</div>`:"")})():ty==="SJ"?(isT&&!ctCls.length?`<select ${id}>${o([...new Set(subj.map(x=>x.subject))])}</select>`:`<input ${id}>`):ty==="TP"?`<select ${id}>${o(ALLP.filter(x=>x.role==="teacher").map(x=>[x.id,x.full_name]))}</select>`:ty==="R"?`<select ${id}><option>Class teacher</option><option>Subject teacher</option></select>`:ty==="C"?`<select ${id}>${o(clsOpts())}</select>`:ty==="D"?`<select ${id}>${o(DAYS)}</select>`:ty==="S"?spick(id):`<input ${id} type="${ty==="d"?"date":ty==="n"?"number":"text"}" value="${k==="teacher"&&isT?esc(me.full_name||""):""}">`}
async function add(){return addImpl(CUR,tab)}
async function addImpl(box,tab){const $=id=>box.querySelector("#"+id)||document.getElementById(id);const t=T[tab],v={};
 for(const[k,,ty]of t.f){
  if(ty==="TT"){const sel=$("f_"+k),typed=$("f_"+k+"_o").value.trim();
   if(typed){v.subject=typed;v.teacher=null;v.teacher_id=null}else{const[tid,sj]=sel.value.split("|");if(!sj){$("fm").className="msg error";$("fm").textContent="Choose a subject and teacher, or type a subject.";return}v.subject=sj;v.teacher_id=tid||null;v.teacher=(sel.selectedOptions[0]||{dataset:{}}).dataset.n||null}continue}
  if(ty==="CS"){const[c,s0]=$("f_"+k).value.split("|"),sub=s0||$("f_"+k+"_s").value.trim();if(c==="@student"){const sid=($("f_"+k+"_stu")||{}).value,st=students.find(x=>x.id===sid);if(!st){$("fm").className="msg error";$("fm").textContent="Choose a student.";return}v.student_id=sid;v[k]=st.class_name}else v[k]=c;
   if(sub&&c!=="all")v.subject=sub;continue}
  const x=$("f_"+k).value.trim();if(!x&&ty!=="o"){$("fm").className="msg error";$("fm").textContent="Please fill every field.";return}v[k]=ty==="n"?+x:(x||null)}
 if(tab==="assign"){const c=v.role==="Class teacher";v.is_class_teacher=c;v.subject=c?null:v.subject;delete v.role;if(!c&&!v.subject){$("fm").className="msg error";$("fm").textContent="Enter the subject for a subject teacher.";return}}
 if(tab==="notices")v.author_name=me.full_name||"School";
 if(tab==="diary"||tab==="tremarks")v.teacher_name=me.full_name||"Teacher";
 if(tab==="toppers"){const st=students.find(x=>x.id===v.student_id);if(!st||st.class_name!==v.class_name){$("fm").className="msg error";$("fm").textContent="Pick a student from the selected class.";return}v.student_name=st.full_name;v.rank=+v.rank}
 let payload=v;
 if(tab==="exams"){const rows=[];for(const ln of String(v.lines||"").split("\n").map(x=>x.trim()).filter(Boolean)){const[dt,sub,tm]=ln.split(",").map(x=>x.trim());let ds=dt;const m=/^(\d{1,2})[\/-](\d{1,2})[\/-](\d{4})$/.exec(dt||"");if(m)ds=`${m[3]}-${m[2].padStart(2,"0")}-${m[1].padStart(2,"0")}`;
   if(!/^\d{4}-\d{2}-\d{2}$/.test(ds||"")||!sub){$("fm").className="msg error";$("fm").textContent="Check this line: "+ln+" (use: date, subject, time)";return}rows.push({class_name:v.class_name,exam:v.exam,exam_date:ds,subject:sub,exam_time:tm||null})}
  if(!rows.length){$("fm").className="msg error";$("fm").textContent="Add at least one line.";return}payload=rows}
 const{error}=await sb.from(T[tab].tb||tab).insert(payload);$("fm").className=error?"msg error":"msg ok";$("fm").textContent=error?error.message:"Saved.";if(!error){toast(tab==="complaints"?"Sent to the principal":"Saved");if((tab==="notices"||tab==="events")&&window.refreshPublicNews)window.refreshPublicNews();setTimeout(()=>{ctx(box);load(box)},400)}}
const bulkAssignBox=()=>`<details class="addbox"><summary>+ Add many assignments</summary><div class="card"><p class="mini">One line for each: teacher Login ID, class, subject. Leave subject empty (or write "class teacher") for class teacher.</p><textarea id="bal" rows="5"></textarea><button class="btn" data-bassign="1">Save all</button> <button class="btn ghost" type="button" data-cancel="1">Cancel</button><div class="msg" id="bam"></div></div></details>`;
const bulkFeeBox=()=>`<details class="addbox"><summary>+ Generate bulk fee for a whole class</summary><div class="card"><label>Class<select id="bfc"><option value="*">All classes</option>${CLASSES.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><label>Fee name<input id="bft" placeholder="e.g. Monthly Tuition - Dec"></label><label>Base amount (Rs)<input id="bfa" type="number" min="1"></label><label>Due date<input id="bfd" type="date"></label><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="bf_conc" checked> Apply each student's saved fee concession (% or ₹)</label><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="bf_bus"> Also generate assigned Bus Route fee for linked students</label><button class="btn" data-bfee="1">Generate fees</button> <button class="btn ghost" type="button" data-cancel="1">Cancel</button><div class="msg" id="bfm"></div></div></details>`;
function toast(m){const t=document.createElement("div");t.className="toast";t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2400)}

function openIdEditor(p,after){
 let m=document.getElementById("idEditAsk");
 if(!m){m=document.createElement("div");m.id="idEditAsk";m.style.cssText="position:fixed;inset:0;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;z-index:210;padding:16px";document.body.appendChild(m)}
 m.hidden=false;
 m.innerHTML=`<div class="pa" style="text-align:left;width:100%;max-width:440px;max-height:90vh;overflow-y:auto"><h2>Student Details: ${esc(p.full_name||"")}</h2><div class="row2"><label>Admission ID<input id="ie_adm" value="${esc(p.admission_no||"")}" placeholder="e.g. VTS-2026-01"></label><label>Blood group<select id="ie_bg">${BLOODS.map(b=>`<option value="${b}" ${b===(p.blood_group||"")?"selected":""}>${b||"- Select -"}</option>`).join("")}</select></label></div><div class="row2"><label>Date of birth<input id="ie_dob" type="date" value="${esc(p.dob||"")}"></label><label>Phone<input id="ie_ph" type="tel" value="${esc(p.phone||"")}"></label></div><label>Parent / guardian name<input id="ie_par" value="${esc(p.parent_name||"")}"></label><label>Address<textarea id="ie_addr" rows="2">${esc(p.address||"")}</textarea></label>${mgr&&p.role==="student"?`<hr style="border:0;border-top:1px solid var(--line);margin:10px 0"><div class="row2"><label>Fee concession (%)<input id="ie_cpct" type="number" min="0" max="100" value="${esc(p.fee_concession_pct||0)}"></label><label>Fixed concession (₹)<input id="ie_camt" type="number" min="0" value="${esc(p.fee_concession_amt||0)}"></label></div><label>Concession reason (e.g. Sibling / Scholarship)<input id="ie_cnote" value="${esc(p.concession_note||"")}"></label>`:""}<div class="msg" id="ie_m"></div><p><button class="btn" id="ie_save" type="button">Save details</button> <button class="btn ghost" id="ie_close" type="button">Close</button></p></div>`;
 m.querySelector("#ie_close").onclick=()=>{m.hidden=true};
 m.querySelector("#ie_save").onclick=async()=>{
  const patch={admission_no:m.querySelector("#ie_adm").value.trim()||null,blood_group:m.querySelector("#ie_bg").value||null,dob:m.querySelector("#ie_dob").value||null,phone:m.querySelector("#ie_ph").value.trim()||null,parent_name:m.querySelector("#ie_par").value.trim()||null,address:m.querySelector("#ie_addr").value.trim()||null};
  if(mgr&&p.role==="student"&&m.querySelector("#ie_cpct")){patch.fee_concession_pct=Math.max(0,Math.min(100,+m.querySelector("#ie_cpct").value||0));patch.fee_concession_amt=Math.max(0,+m.querySelector("#ie_camt").value||0);patch.concession_note=m.querySelector("#ie_cnote").value.trim()||null}
  const{error}=await sb.from("profiles").update(patch).eq("id",p.id);
  const msg=m.querySelector("#ie_m");
  if(error){msg.className="msg error";msg.textContent=error.message;return}
  Object.assign(p,patch);toast("ID details saved");m.hidden=true;if(after)after();
 };
}

const onClick=async e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.sharet!==undefined){shareItem(d.sharet,d.shareb||"",d.shareu||"");return}
 if(d.gohome!==undefined){openModule("home");return}
 if(d.nav!==undefined){openModule(d.nav);return}
 if(d.cancel!==undefined){const det=b.closest("details");if(det){det.querySelectorAll("input:not([type=file]),textarea").forEach(i=>i.value="");const m=det.querySelector(".msg");if(m)m.textContent="";det.open=false}return}
 if(d.cls!==undefined){const l=b.nextElementSibling;l.hidden=!l.hidden;b.classList.toggle("on",!l.hidden);if(!l.hidden){const nm=b.querySelector("span")?.textContent;if(nm)pushSubRoute(nm)}return}
 if(d.az!==undefined){const sp=b.closest(".sp");spFill(sp,x=>d.az==="*"||x.full_name.trim()[0].toUpperCase()===d.az);return}
 if(d.ovcls!==undefined){const sec=b.closest("[data-sec]");if(sec&&sec.querySelector("#ac")){sec.querySelector("#ac").value=d.ovcls;if(sec.querySelector("#attOvDate")&&sec.querySelector("#ad"))sec.querySelector("#ad").value=sec.querySelector("#attOvDate").value;sec.querySelector("#ac").dispatchEvent(new Event("change"));sec.querySelector("#ac").scrollIntoView({behavior:"smooth",block:"center"})}return}
 const sec=e.target.closest("[data-sec]");if(!sec)return;ctx(sec);const tb=tab,TBL=T[tb]?(T[tb].tb||tb):tb,rl=()=>{ctx(sec);renderSec(sec)};

 if(d.idcard!==undefined){const p=ALLP.find(x=>x.id===d.idcard);if(p)openIdEditor(p,()=>{if(sec.querySelector("#plist"))renderPeople(sec);studentList(sec)});return}
 if(d.feenotify!==undefined){
  const fm=sec.querySelector("#feenm");b.disabled=true;
  const{data,error}=await sb.rpc("send_monthly_fee_due_reminders");b.disabled=false;
  if(fm){fm.className=error?"msg error":"msg ok";fm.textContent=error?error.message:`Sent fee due notifications to ${data||0} student(s).`}
  if(!error)toast("Fee reminders sent");return;
 }
 if(d.editn!==undefined){
  const r=(sec._rows||[]).find(x=>String(x.id)===String(d.editn));if(!r)return;
  const nt=prompt("Edit notice title:",r.title||"");if(nt===null||!nt.trim())return;
  const nb=prompt("Edit notice message:",r.body||"");if(nb===null||!nb.trim())return;
  const{error}=await sb.from("notices").update({title:nt.trim(),body:nb.trim()}).eq("id",r.id);
  if(error){alert(error.message);return}
  toast("Notice updated");if(window.refreshPublicNews)window.refreshPublicNews();rl();return;
 }
 if(d.edite!==undefined){
  const r=(sec._rows||[]).find(x=>String(x.id)===String(d.edite));if(!r)return;
  const et=prompt("Edit event title:",r.title||"");if(et===null||!et.trim())return;
  const ed=prompt("Edit event date (YYYY-MM-DD):",r.event_date||today());if(ed===null||!/^\d{4}-\d{2}-\d{2}$/.test(ed.trim()))return;
  const eb=prompt("Edit event details:",r.details||"");if(eb===null)return;
  const{error}=await sb.from("events").update({title:et.trim(),event_date:ed.trim(),details:eb.trim()||null}).eq("id",r.id);
  if(error){alert(error.message);return}
  toast("Event updated");if(window.refreshPublicNews)window.refreshPublicNews();rl();return;
 }
 if(d.feefilt!==undefined){FEE_FILT=d.feefilt;pushSubRoute(d.feefilt);rl();return}
 if(d.calnav!==undefined){CAL_M+=Number(d.calnav);if(CAL_M<0){CAL_M=11;CAL_Y--}if(CAL_M>11){CAL_M=0;CAL_Y++}renderStudentCal(sec);return}
 if(d.absnotify!==undefined){
  const list=window._lastAbsent||[],dt=d.absnotify;if(!list.length)return;b.disabled=true;
  const rows=list.map(s=>({title:"Attendance Update",body:`${s.full_name} was marked absent on ${fmt(dt)}. Please contact the school if unplanned.`,audience:s.class_name||"all",student_id:s.id,author_name:me.full_name||"School"}));
  const{error}=await sb.from("notices").insert(rows);b.disabled=false;
  const am=sec.querySelector("#absMsg");
  if(am){am.className=error?"msg error":"msg ok";am.textContent=error?error.message:`Sent attendance alert to ${rows.length} absent student account(s).`}
  if(!error)toast("Absent alerts sent");return;
 }
 if(d.upishow!==undefined){showUpiPanel(sec,d.upishow);pushSubRoute("upi",d.upishow);return}
 if(d.utrsubmit!==undefined){
  const fid=d.utrsubmit,utr=(sec.querySelector("#utr_in_"+fid)||{}).value.trim(),note=(sec.querySelector("#utr_nt_"+fid)||{}).value.trim()||null,fileIn=sec.querySelector("#utr_img_"+fid),m=sec.querySelector("#utr_m_"+fid);
  if(utr.length<4){m.className="msg error";m.textContent="Enter a valid UTR or transaction reference number.";return}
  b.disabled=true;m.className="msg";m.textContent="Submitting…";
  let proofUrl=undefined;
  if(fileIn&&fileIn.files&&fileIn.files[0]){
   try{const blob=await shrink(fileIn.files[0],900),path=`fee_proofs/${me.id}_${fid}_${Date.now()}.jpg`,up=await sb.storage.from("erp_files").upload(path,blob,{upsert:true,contentType:"image/jpeg"});if(up.error)throw up.error;proofUrl=sb.storage.from("erp_files").getPublicUrl(path).data.publicUrl}catch(err){b.disabled=false;m.className="msg error";m.textContent="Screenshot upload failed: "+(err.message||"Try again");return}
  }
  const patch={utr_no:utr,payment_note:note,payment_submitted_at:new Date().toISOString()};if(proofUrl!==undefined)patch.proof_url=proofUrl;
  const{error}=await sb.from("fees").update(patch).eq("id",fid);b.disabled=false;
  if(error){m.className="msg error";m.textContent=error.message;return}
  toast("Payment proof submitted");rl();return;
 }
 if(d.clrutr!==undefined){if(!confirm("Reject this payment proof and ask the parent to resubmit?"))return;await sb.from("fees").update({utr_no:null,payment_note:null,proof_url:null,payment_submitted_at:null}).eq("id",d.clrutr);toast("Payment proof cleared");rl();return}
 if(d.saveupi!==undefined){
  const id=sec.querySelector("#supi").value.trim(),nm=sec.querySelector("#supin").value.trim()||"Vedic Techno School",m=sec.querySelector("#upim");
  const{error}=await sb.from("school_settings").upsert([{key:"upi_id",value:id},{key:"upi_name",value:nm}]);
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"UPI settings saved.";
  if(!error){UPI={id,name:nm};toast("Saved")}return;
 }
 if(d.enroll!==undefined){
  const a=ADM_CACHE.find(x=>String(x.id)===String(d.enroll));if(!a)return;
  const cls=normClass(a.class_applying)||a.class_applying;
  if(!CLASSES.includes(cls)){alert(`Class "${a.class_applying}" is not recognised.`);return}
  const roll=prompt(`Enter roll number for ${a.child_name} in ${cls} (leave empty if none):`,"");if(roll===null)return;
  b.disabled=true;b.textContent="Enrolling…";
  const{data,error}=await sb.functions.invoke("school-admin",{body:{action:"add_student",name:a.child_name,class_name:cls,roll:roll.trim()||null,phone:a.phone||null,dob:a.dob||null,parent_name:a.parent_name||null,address:a.address||null,admission_no:a.ref_code||null}});
  if(error||!data||data.error){b.disabled=false;b.textContent="Enroll as student";alert(error?error.message:data?data.error:"Could not enroll student.");return}
  await sb.from("admissions").update({status:"enrolled"}).eq("id",a.id);await refreshPeople();toast("Student enrolled");
  const out=sec.querySelector("#enrollOut");if(out)out.insertAdjacentHTML("afterbegin",`<div class="card"><h3>Enrolled: ${esc(a.child_name)}</h3>${credCard(data)}</div>`);
  b.outerHTML='<span class="badge g">Enrolled</span>';return;
 }
 if(d.csvtpl!==undefined){
  const csv="name,class,roll,phone,admission_no,blood_group,dob,parent_name,address\nAarav Sahoo,Class 5,1,9876543210,ADM101,O+,2016-05-12,Mr. R. Sahoo,Pipili Puri\nMeera Das,Class 5,2,9876543211,ADM102,B+,2016-08-20,Mrs. S. Das,Pipili Puri\n";
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="students-template.csv";a.click();return;
 }
 if(d.bulkimp!==undefined){
  const raw=sec.querySelector("#bcsv_txt").value.trim(),m=sec.querySelector("#bcsv_m"),out=sec.querySelector("#bcsv_out");
  if(!raw){m.className="msg error";m.textContent="Upload a CSV file or paste student lines first.";return}
  const lines=raw.split(/\r?\n/).map(l=>l.trim()).filter(Boolean),list=[],errs=[];
  lines.forEach((ln,idx)=>{
   const cols=ln.split(",").map(x=>x.trim().replace(/^["']|["']$/g,""));
   if(idx===0&&/name/i.test(cols[0])&&/class/i.test(cols[1]||""))return;
   const nm=cols[0],cl=normClass(cols[1]||""),rl3=cols[2]||null,ph=cols[3]||null;
   if(!nm||nm.length<2){errs.push(`Line ${idx+1}: missing name`);return}
   if(!cl){errs.push(`Line ${idx+1}: class "${cols[1]||""}" not recognised`);return}
   list.push({name:nm,class_name:cl,roll:rl3,phone:ph,admission_no:cols[4]||null,blood_group:cols[5]||null,dob:cols[6]||null,parent_name:cols[7]||null,address:cols[8]||null});
  });
  if(errs.length||!list.length){m.className="msg error";m.textContent=errs.length?errs.slice(0,5).join(" | "):"No valid student rows found.";return}
  b.disabled=true;m.className="msg";m.textContent=`Creating ${list.length} student accounts…`;
  const{data,error}=await sb.functions.invoke("school-admin",{body:{action:"bulk_add_students",students:list}});b.disabled=false;
  if(error||!data||data.error){m.className="msg error";m.textContent=error?error.message:data?data.error:"Bulk import failed. Make sure school-admin v6 is deployed.";return}
  const ok=data.created||[],bad=data.failed||[];window._lastBulkCreds=ok;
  m.className="msg "+(bad.length?"error":"ok");m.textContent=`Created ${ok.length} accounts.`+(bad.length?` ${bad.length} failed.`:"");
  if(ok.length){out.innerHTML=`<p><button class="btn small" data-dlcreds="1">Download Login Credentials CSV</button></p>`+ok.slice(0,10).map(credCard).join("")+(ok.length>10?`<p class="mini">Showing first 10 cards above. Download the CSV for all ${ok.length} logins.</p>`:"");await refreshPeople();if(sec.querySelector("#plist"))renderPeople(sec);studentList(sec)}
  return;
 }
 if(d.dlcreds!==undefined){
  const ok=window._lastBulkCreds||[];if(!ok.length)return;
  const csv="name,class,roll,login_id,password,phone,admission_no\n"+ok.map(c=>[c.name,c.class_name,c.roll||"",c.login_id,c.password,c.phone||"",c.admission_no||""].map(v=>`"${String(v).replace(/"/g,'""')}"`).join(",")).join("\n");
  const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="created-student-logins.csv";a.click();return;
 }
 if(d.promote!==undefined){
  const from=sec.querySelector("#pr_from").value,to=sec.querySelector("#pr_to").value,m=sec.querySelector("#pr_m");
  if(from===to){m.className="msg error";m.textContent="Source and target classes must be different.";return}
  const cnt=students.filter(s=>s.class_name===from).length;
  if(!cnt){m.className="msg error";m.textContent=`No students in ${from}.`;return}
  if(!confirm(`Move all ${cnt} student(s) from ${from} to ${to}?`))return;
  b.disabled=true;m.className="msg";m.textContent="Promoting…";
  const{data,error}=await sb.functions.invoke("school-admin",{body:{action:"promote_class",from_class:from,to_class:to}});b.disabled=false;
  if(error||!data||data.error){m.className="msg error";m.textContent=error?error.message:data?data.error:"Promotion failed. Make sure school-admin v6 is deployed.";return}
  logAudit("promote_class",`${from} -> ${to}`,`${data.promoted} student(s)`);
  m.className="msg ok";m.textContent=`Promoted ${data.promoted} student(s) from ${from} to ${to}.`;toast("Class promoted");await refreshPeople();renderPeople(sec);return;
 }
 if(d.tladd!==undefined){
  const fd=sec.querySelector("#tl_from").value,td=sec.querySelector("#tl_to").value,lt=sec.querySelector("#tl_type").value,rs=sec.querySelector("#tl_reason").value.trim(),m=sec.querySelector("#tlm");
  if(!fd||!td||rs.length<3){m.className="msg error";m.textContent="Enter dates and reason.";return}
  if(td<fd){m.className="msg error";m.textContent="To date cannot be before From date.";return}
  b.disabled=true;const{error}=await sb.from("teacher_leaves").insert({teacher_name:me.full_name||"Teacher",from_date:fd,to_date:td,leave_type:lt,reason:rs});b.disabled=false;
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Leave request sent to the Principal.";if(!error){toast("Leave request sent");setTimeout(()=>load(sec),400)}return;
 }
 if(d.lvst!==undefined){
  const[st,id]=d.lvst.split(":"),ta=sec.querySelector(`textarea[data-tlr="${id}"]`),rep=ta?ta.value.trim()||null:null;
  await sb.from("teacher_leaves").update({status:st,admin_reply:rep,reviewed_at:new Date().toISOString()}).eq("id",id);toast("Leave "+st);rl();return;
 }
 if(d.lvdel!==undefined){if(!confirm("Delete this leave request?"))return;await sb.from("teacher_leaves").delete().eq("id",d.lvdel);rl();return}
 if(d.gdel!==undefined){if(!confirm("Remove this photo from the gallery?"))return;if(d.gpath)await sb.storage.from("gallery").remove([d.gpath]);await sb.from("gallery_photos").delete().eq("id",d.gdel);toast("Deleted");galleryUI(sec);return}
 if(d.rvap!==undefined){const[ap,id]=d.rvap.split(":");await sb.from("reviews").update({approved:ap==="1"}).eq("id",id);toast(ap==="1"?"Review published":"Review hidden");if(sec._redrawReviews)sec._redrawReviews();return}
 if(d.rvdel!==undefined){if(!confirm("Delete this review permanently?"))return;await sb.from("reviews").delete().eq("id",d.rvdel);toast("Deleted");if(sec._redrawReviews)sec._redrawReviews();return}
 if(d.cst!==undefined){const[st,id]=d.cst.split(":");await sb.from("complaints").update({status:st}).eq("id",id);rl();return}
 if(d.crep!==undefined){const ta=sec.querySelector(`textarea[data-cr="${d.crep}"]`),txt=ta?ta.value.trim():"";if(!txt){alert("Write the reply first.");return}await sb.from("complaints").update({reply:txt,status:"seen",replied_at:new Date().toISOString()}).eq("id",d.crep);toast("Reply sent");rl();return}
 if(d.addst!==undefined){const m=sec.querySelector("#asm"),c=sec.querySelector("#ascl").value,nm=sec.querySelector("#asnm").value.trim(),rl2=sec.querySelector("#asrl").value.trim(),ph=sec.querySelector("#asph").value.trim();
  const admNo=(sec.querySelector("#asadmn")||{}).value?.trim()||null,bg=(sec.querySelector("#asbg")||{}).value||null,dob=(sec.querySelector("#asdob")||{}).value||null,par=(sec.querySelector("#aspar")||{}).value?.trim()||null,addr=(sec.querySelector("#asaddr")||{}).value?.trim()||null;
  m.className="msg";if(nm.length<2){m.className="msg error";m.textContent="Type the student's name.";return}
  if(rl2&&students.some(x=>x.class_name===c&&String(x.roll_no)===rl2)&&!confirm(`Roll number ${rl2} is already used in ${c}. Add anyway?`))return;
  b.disabled=true;m.textContent="Creating the account…";
  const{data,error}=await sb.functions.invoke("school-admin",{body:{action:"add_student",name:nm,roll:rl2||null,class_name:c,phone:ph||null,admission_no:admNo,blood_group:bg,dob,parent_name:par,address:addr}});
  b.disabled=false;if(error||!data||data.error){m.className="msg error";m.textContent=error?error.message:data?data.error:"No answer from the server.";return}
  m.className="msg ok";m.textContent="Student added. Copy the login details now: the password cannot be shown again later.";sec.querySelector("#asr").insertAdjacentHTML("afterbegin",credCard(data));
  ["#asnm","#asph","#asadmn","#asdob","#aspar","#asaddr"].forEach(s=>{const el2=sec.querySelector(s);if(el2)el2.value=""});
  if(sec.querySelector("#asbg"))sec.querySelector("#asbg").value="";
  sec.querySelector("#asrl").value=rl2?String(+rl2+1):"";sec.querySelector("#asnm").focus();
  await refreshPeople();studentList(sec);if(sec.querySelector("#plist"))renderPeople(sec);return}
 if(d.addt!==undefined){const m=sec.querySelector("#atm"),nm=sec.querySelector("#atnm").value.trim(),ph=sec.querySelector("#atph").value.trim(),c=sec.querySelector("#atcl").value;m.className="msg";
  if(nm.length<2){m.className="msg error";m.textContent="Type the teacher's name.";return}
  b.disabled=true;m.textContent="Creating the account…";const{data,error}=await sb.functions.invoke("school-admin",{body:{action:"add_teacher",name:nm,phone:ph||null,class_name:c||null}});b.disabled=false;
  if(error||!data||data.error){m.className="msg error";m.textContent=error?error.message:data?data.error:"No answer from the server.";return}
  m.className="msg ok";m.textContent="Teacher added. Copy the login details now: the password cannot be shown again later.";sec.querySelector("#atr").insertAdjacentHTML("afterbegin",credCard(data));sec.querySelector("#atnm").value="";sec.querySelector("#atph").value="";
  await refreshPeople();renderPeople(sec);return}
 if(d.rst!==undefined){if(!confirm("Make a new password for this student? The old password will stop working."))return;const{data,error}=await sb.functions.invoke("school-admin",{body:{action:"reset_password",user_id:d.rst}});
  if(error||!data||data.error){alert(error?error.message:data?data.error:"No answer from the server.");return}const p=students.find(x=>x.id===d.rst)||{},r=sec.querySelector("#asr");
  r.insertAdjacentHTML("afterbegin",credCard({name:p.full_name||data.name||"",class_name:p.class_name,roll:p.roll_no,phone:p.phone,login_id:data.login_id,password:data.password}));r.scrollIntoView({behavior:"smooth",block:"center"});return}
 if(d.cred!==undefined){const p=ALLP.find(x=>x.id===d.cred);if(p)openCred(p,()=>renderPeople(sec));return}
 if(d.bassign!==undefined){const m=sec.querySelector("#bam"),T2=Object.fromEntries(ALLP.filter(x=>x.role==="teacher").map(x=>[(x.login_id||"").toLowerCase(),x])),rows=[],errs=[];
  sec.querySelector("#bal").value.split("\n").map(x=>x.trim()).filter(Boolean).forEach((l,i)=>{const[tid,cl,sj]=l.split(",").map(x=>x.trim()),t=T2[(tid||"").toLowerCase()],c=normClass(cl);
   if(!t){errs.push(`Line ${i+1}: no teacher with Login ID "${tid}"`);return}if(!c){errs.push(`Line ${i+1}: class "${cl}" not recognised`);return}
   const ct=!sj||/^class\s*teacher$/i.test(sj);rows.push({teacher_id:t.id,class_name:c,subject:ct?null:sj,is_class_teacher:ct})});
  if(errs.length||!rows.length){m.className="msg error";m.textContent=errs.length?errs.slice(0,6).join(" | "):"Add at least one line.";return}
  const{error}=await sb.from("teacher_assignments").insert(rows);m.className=error?"msg error":"msg ok";m.textContent=error?error.message:`Saved ${rows.length} assignments.`;if(!error){toast("Saved");setTimeout(rl,500)}return}
 if(d.bfee!==undefined){const m=sec.querySelector("#bfm"),c=sec.querySelector("#bfc").value,t=sec.querySelector("#bft").value.trim(),a=+sec.querySelector("#bfa").value,du=sec.querySelector("#bfd").value,useConc=sec.querySelector("#bf_conc")?.checked,addBus=sec.querySelector("#bf_bus")?.checked,list=students.filter(x=>c==="*"||x.class_name===c);
  if(!t||!(a>0)||!du){m.className="msg error";m.textContent="Fill the fee name, amount and due date.";return}if(!list.length){m.className="msg error";m.textContent="No students in that class.";return}
  if(!confirm(`Generate "${t}" (Rs ${a}) for ${list.length} students?`))return;
  const rows=list.map(x=>{let disc=0;if(useConc){disc=Math.round((a*(Number(x.fee_concession_pct)||0))/100+(Number(x.fee_concession_amt)||0));disc=Math.max(0,Math.min(a,disc))}return{student_id:x.id,title:disc>0&&x.concession_note?`${t} (${x.concession_note})`:t,amount:Math.max(0,a-disc),discount_applied:disc,due_date:du}});
  if(addBus){const{data:routes}=await sb.from("transport").select("*");const rMap=Object.fromEntries((routes||[]).map(r=>[String(r.id),r]));list.forEach(x=>{const r=x.bus_route_id?rMap[String(x.bus_route_id)]:null;if(r&&Number(r.monthly_fee)>0)rows.push({student_id:x.id,title:`Transport - ${r.route}`,amount:Number(r.monthly_fee),discount_applied:0,due_date:du})})}
  const{error}=await sb.from("fees").insert(rows);m.className=error?"msg error":"msg ok";m.textContent=error?error.message:`Generated ${rows.length} fee invoice(s) for ${list.length} students.`;if(!error){toast("Fees generated");setTimeout(rl,500)}return}
 if(d.go){if(d.go==="diary"||d.go==="myremarks")try{localStorage.setItem("vts-remark-seen",new Date().toISOString())}catch(x){}goto(d.go);return}
 if(d.seen){try{localStorage.setItem("vts-remark-seen",new Date().toISOString())}catch(x){}home(sec);return}
 if(d.ph){pickPhoto(d.ph,async p=>{await sb.from("profiles").update({photo_path:p}).eq("id",d.ph);rl()});return}
 if(d.del&&confirm("Delete this?")){await sb.from(TBL).delete().eq("id",d.del);logAudit("delete_row",`${TBL}#${d.del}`);if((tb==="notices"||tb==="events")&&window.refreshPublicNews)window.refreshPublicNews();rl()}
 if(d.pay){await sb.from("fees").update({paid:true,paid_on:today(),receipt_no:"R"+Date.now().toString().slice(-8)}).eq("id",d.pay);logAudit("mark_fee_paid",`fee#${d.pay}`);toast("Marked paid");rl()}
 if(d.rc){const x=(sec._rows||[]).find(r=>r.id==d.rc);if(x)printDoc("receipt",{student:x.profiles||me||{},fee:x,sigUrl:window.SCHOOL_SIG_URL})}
 if(d.rcard&&REP[d.rcard]){const r=REP[d.rcard],[[st],ccR,atR]=await Promise.all([withPhotos([r.student]),sb.from("cocurricular_grades").select("*").eq("student_id",r.student.id).eq("exam",r.exam),sb.from("attendance").select("present").eq("student_id",r.student.id).limit(120)]);const defRem=generateStudentRemark(r.student,r.exam,r.rows,window._resRows||[],atR.data||[],ccR.data||[]);const custom=prompt("Teacher's remark for this Progress Report (auto-written — edit if you wish):",defRem);if(custom===null)return;printDoc("report",{...r,student:st,cocurricular:ccR.data||[],autoRemark:custom.trim(),sigUrl:window.SCHOOL_SIG_URL})}
 if(d.reply){const t=prompt("Message the family will see when they track the application:");if(t!==null){await sb.from("admissions").update({school_reply:t}).eq("id",d.reply);rl()}}
 if(d.xdel&&confirm("Delete this row permanently?")){const tbl=sec.querySelector("#dt").value;await sb.from(tbl).delete().eq("id",d.xdel);logAudit("dev_delete",`${tbl}#${d.xdel}`);ctx(sec);devDraw()}
 if(d.print)prn($(d.print).innerHTML)};

document.addEventListener("click",e=>{const sm=e.target.closest&&e.target.closest(".addbox>summary");if(!sm)return;document.querySelectorAll(".addbox[open]").forEach(x=>{if(x!==sm.parentNode)x.open=false})});
const onInput=e=>{const f=e.target.closest(".spf");if(f){const q=f.value.trim().toLowerCase();spFill(f.closest(".sp"),x=>x.full_name.toLowerCase().includes(q))}};
const onChange=async e=>{
 if(e.target.id==="f_class_name"){const tsec=e.target.closest("[data-sec]");if(tsec&&tsec.dataset.sec==="timetable"){fillRoster(tsec);return}}
 if(e.target.id==="bcsv_file"){const f=e.target.files[0];if(f){const sec=e.target.closest("[data-sec]");const txt=await f.text();if(sec&&sec.querySelector("#bcsv_txt"))sec.querySelector("#bcsv_txt").value=txt}return}
 if(e.target.id==="pr_from"){const sec=e.target.closest("[data-sec]");if(sec){const idx=CLASSES.indexOf(e.target.value),to=sec.querySelector("#pr_to");if(to)to.value=idx>=0&&idx+1<CLASSES.length?CLASSES[idx+1]:"Graduated"}return}
 const cs=e.target.closest("[data-cs]"),sc=e.target.closest("[data-sec]");if(cs&&sc){sc.querySelector("#f_"+cs.dataset.cs+"_s").hidden=!!cs.value.split("|")[1];const pw=sc.querySelector("#f_"+cs.dataset.cs+"_p");if(pw)pw.hidden=cs.value.split("|")[0]!=="@student";return}
 const a=e.target.closest("[data-adm]");if(a){await sb.from("admissions").update({status:a.value}).eq("id",a.dataset.adm);return}
 const s=e.target.closest("[data-u]");if(s){const{error}=await sb.from("profiles").update({[s.dataset.k]:s.value||null}).eq("id",s.dataset.u);if(error)alert(error.message);else logAudit("update_profile",s.dataset.u,`${s.dataset.k}=${s.value||""}`)}
};
document.getElementById("main").onclick=onClick;
document.getElementById("main").onchange=onChange;
document.getElementById("main").oninput=onInput;

function can(c,s){return asg.some(a=>a.class_name===c&&(a.is_class_teacher||String(a.subject||"").toLowerCase()===String(s||"").toLowerCase()))}
function mayDel(r){
 if(admin)return true;
 if(isOffice)return !["notices","events","assign","tremarks","complaints","tleaves"].includes(tab);
 if(!isT)return false;
 if(tab==="notices")return r.author_id===me.id;
 if(tab==="timetable"||tab==="toppers"||tab==="exams")return ctCls.includes(r.class_name);
 const c=r.profiles?.class_name;return tab==="results"?ctCls.includes(c):tab==="diary"?myCls.includes(c):false}
function scope(){const base=admin?[...(tab==="notices"?[{l:"Whole school",c:"all",s:null}]:[]),...CLASSES.map(c=>({l:c,c,s:null}))]:[...ctCls.map(c=>({l:c+" · any subject (class teacher)",c,s:null})),...subj.map(x=>({l:x.class_name+" · "+x.subject,c:x.class_name,s:x.subject}))];
 return tab==="notices"&&base.length?[...base,{l:"A specific student…",c:"@student",s:null}]:base}
function clsOpts(){return mgr?CLASSES:(tab==="timetable"||tab==="toppers"||tab==="exams"?ctCls:myCls)}
function canAdd(k){const t=T[k];if(k==="complaints")return !staff;if(admin)return !!t.f;if(isOffice)return ["timetable","exams","fees","results","diary","transport","toppers","ptm"].includes(k);if(!isT)return false;
 return({notices:scope().length>0,timetable:ctCls.length>0,diary:myCls.length>0,results:ctCls.length>0,exams:ctCls.length>0,toppers:ctCls.length>0})[k]||false}

/* ---------- Class-wise Attendance Percentage Helper ---------- */
function buildClassAttStats(attRows){
 const map=new Map((attRows||[]).map(r=>[r.student_id,r.present]));
 const clsList=CLASSES.filter(c=>students.some(s=>s.class_name===c));
 let totStu=0,totMarked=0,totPres=0;
 const rows=clsList.map(c=>{
  const list=students.filter(s=>s.class_name===c),marked=list.filter(s=>map.has(s.id)),pres=marked.filter(s=>map.get(s.id)===true).length;
  totStu+=list.length;totMarked+=marked.length;totPres+=pres;
  const pct=marked.length?Math.round((pres/marked.length)*100):null;
  return{cls:c,total:list.length,marked:marked.length,present:pres,absent:marked.length-pres,pct};
 });
 return{rows,totStu,totMarked,totPres,overallPct:totMarked?Math.round((totPres/totMarked)*100):null};
}
function renderClassAttHTML(stats,clickable){
 if(!stats.rows.length)return'<p class="mini">No students added yet.</p>';
 const sum=`<div class="att-summary"><div><b>Overall school</b><br><small class="mini">${stats.totPres} present of ${stats.totMarked} marked (${stats.totStu} total)</small></div><div class="big ${stats.overallPct===null?"mutec":stats.overallPct>=75?"okc":"errc"}">${stats.overallPct===null?"—":stats.overallPct+"%"}</div></div>`;
 const list=`<div class="att-class-list">${stats.rows.map(r=>{
  const clsColor=r.pct===null?"":r.pct<60?"low":r.pct<85?"mid":"high";
  const right=r.pct===null?`<span class="badge">Not marked</span>`:`<b>${r.pct}%</b> <small class="mini">(${r.present}/${r.marked})</small>`;
  const inner=`<div class="att-row-top"><b>${esc(r.cls)}</b><span>${right}</span></div><div class="att-bar ${clsColor}"><span style="width:${r.pct??0}%"></span></div>`;
  return clickable?`<button type="button" class="att-row" style="width:100%;text-align:left;cursor:pointer" data-ovcls="${esc(r.cls)}">${inner}</button>`:`<div class="att-row">${inner}</div>`;
 }).join("")}</div>`;
 return sum+list;
}

async function home(el){
 let anyOffline=false,offTs=null;
 const g=async(t,o,asc,n)=>{const r=await cachedFetch(`home_${t}_${o||""}`,async()=>{let q=sb.from(t).select("*");if(o)q=q.order(o,{ascending:!!asc});if(n)q=q.limit(n);return await q});if(r.offline){anyOffline=true;offTs=offTs||r.ts}return r.data||[]};
 const bannerFor=(rm,go)=>{const seen=(()=>{try{return localStorage.getItem("vts-remark-seen")||""}catch(e){return""}})(),fresh=rm.filter(r=>r.created_at>seen);return fresh.length?`<div class="alertbar"><div><b>New remark from ${esc(fresh[0].teacher_name||"the teacher")}</b><br><span>${esc(fresh[0].note)}</span></div><div><button class="btn small" data-go="${go}">Read</button> <button class="btn small ghost" data-seen="1">Dismiss</button></div></div>`:""};
 const card=(h,b,go,cls="")=>`<div class="card ${cls}"><h2>${h}</h2>${b}${go?`<p><button class="btn small" data-go="${go}">Open</button></p>`:""}</div>`,list=(a,f)=>a.length?a.map(f).join(""):'<p class="mini">Nothing yet.</p>';
 const quickApps=`<div class="app-grid">${allModules().slice(0,8).map(k=>`<button type="button" class="app-tile" data-nav="${k}"><span class="app-ic">${ico(k)}</span><span data-i18n="t_${k}">${esc(LB[k]||T[k]?.l||k)}</span></button>`).join("")}</div>`;
 const pt=(await g("ptm_dates","ptm_date",1)).filter(x=>x.ptm_date>=today())[0],
  ptmCard=card("Next PTM",pt?`<p><b>${fmt(pt.ptm_date)}${pt.ptm_time?", "+esc(pt.ptm_time):""}</b><br><small>${pt.class_name==="all"?"All classes":esc(pt.class_name)}${pt.note?" · "+esc(pt.note):""}</small></p>`:'<p class="mini">No meeting scheduled yet.</p>',mgr?"ptm":"");
 let bdays=[];
 try{const br=await sb.rpc("todays_birthdays");if(!br.error&&Array.isArray(br.data))bdays=br.data;else if(staff){const md=today().slice(5);bdays=ALLP.filter(u=>u.dob&&String(u.dob).slice(5)===md).map(u=>({full_name:u.full_name,role:u.role,class_name:u.class_name}))}}catch(e){}
 const myBday=me.dob&&String(me.dob).slice(5)===today().slice(5);
 const bdayBanner=myBday?`<div class="alertbar" style="background:#fdf2f8;border-color:#fbcfe8;color:#831843"><div><b>Happy Birthday, ${esc(me.full_name)}!</b><br><span>Wishing you a wonderful year ahead from Vedic Techno School!</span></div></div>`:"";
 const bdayCard=bdays.length?card("Today's birthdays",list(bdays,b=>`<p><b>${esc(b.full_name)}</b> <small class="mini">(${esc(b.role==="student"?(b.class_name||"Student"):b.role)})</small></p>`)):"";
 let c="",top=bdayBanner;
 if(!staff){const[at,fe,tt,rm,nt,cw,pl]=await Promise.all([g("attendance","on_date",0,120),g("fees","due_date",1),g("timetable","period",1),g("diary","created_at",0,5),g("notices","created_at",0,3),g("classwork","created_at",0,4),g("school_polls","created_at",0,4)]);
  const p=at.filter(x=>x.present).length,due=fe.filter(x=>!x.paid),dn=DAYS[(new Date().getDay()+6)%7],td=tt.filter(x=>x.day===dn),row=at.find(x=>x.on_date===today());
  top=bannerFor(rm,"diary");
  c=card("Today",row?`<div class="big ${row.present?"okc":"errc"}">${row.present?"Present":"Absent"}</div><p class="mini">${new Date().toLocaleDateString("en-IN",{weekday:"long",day:"numeric",month:"long"})}</p>`:`<div class="big mutec">Not marked yet</div><p class="mini">Attendance for today has not been marked.</p>`,"attendance","today")
   +card("Classwork / HW",list(cw.slice(0,3),x=>`<p><b>${esc(x.subject)}:</b> ${esc(x.title)} <small class="mini">(${esc(x.work_type)})</small></p>`),"classwork")
   +card("Attendance",`<div class="big">${at.length?Math.round(p/at.length*100):0}%</div><p class="mini">${at.length-p} absent days recently</p>`,"attendance")
   +card("Latest notices",list(nt,x=>`<p><b>${esc(x.title)}</b><br><small class="mini">${fmt(x.created_at)}</small></p>`),"notices")
   +card("Timetable, "+(dn||"Sunday"),list(td,x=>`<p>${esc(x.time||"P"+x.period)} <b>${esc(x.subject)}</b></p>`),"timetable")
   +card("Fees",due.length?`<div class="big">₹${due.reduce((s,x)=>s+x.amount,0)}</div><p class="mini">${due.length} due, next: ${esc(due[0].title)} on ${fmt(due[0].due_date)}</p>`:'<div class="big okc">All paid</div><p class="mini">No dues</p>',"fees")
   +(pl.length?card("Consent & polls",list(pl.slice(0,2),x=>`<p><b>${esc(x.title)}</b> <span class="badge">${esc(x.kind)}</span></p>`),"polls"):"")
   +card("Monthly summary","<p>View your attendance, homework &amp; achievement summary card.</p>","digest")
   +bdayCard+ptmCard}
 else if(isT){
  const[rm,nt,px]=await Promise.all([g("diary","created_at",0,5),g("notices","created_at",0,3),cachedFetch("home_proxies",()=>sb.from("substitutions").select("*").eq("sub_date",today()).eq("sub_teacher_id",me.id)).then(r=>r.data||[])]);
  top=bdayBanner+bannerFor(rm.filter(r=>r.student_id===me.id),"myremarks");
  c=card("Your classes",list(asg,a=>`<p><b>${esc(a.class_name)}</b><br><small>${a.is_class_teacher?"Class teacher (all subjects)":"Subject teacher: "+esc(a.subject)}</small></p>`)+(asg.length?"":'<p class="mini">Ask the principal to assign your classes.</p>'))
   +(px.length?card("Today's proxy periods",list(px,x=>`<p><b>Period ${x.period} · ${esc(x.class_name)}</b>${x.subject?" ("+esc(x.subject)+")":""}<br><small class="mini">For ${esc(x.absent_teacher_name||"Teacher")}</small></p>`),"myschedule"):"")
   +(ctCls.length?card("Attendance","<p>Mark today's attendance for your class.</p>","attendance"):"")+card("Latest notices",list(nt,x=>`<p><b>${esc(x.title)}</b><br><small class="mini">${fmt(x.created_at)}</small></p>`),"notices")+card("Classwork / Syllabus","<p>Post daily homework or update syllabus progress.</p>","classwork")+card("Leave & Salary","<p>Apply for leave or view salary slips.</p>","payroll")+bdayCard+ptmCard}
 else{
  const[ad,fe,attToday,cm,tlv,gps]=await Promise.all([
   g("admissions"),g("fees"),
   cachedFetch("home_att_"+today(),()=>sb.from("attendance").select("student_id,present").eq("on_date",today())).then(r=>r.data||[]),
   admin?g("complaints"):Promise.resolve([]),
   admin?cachedFetch("home_tlv",()=>sb.from("teacher_leaves").select("id,status").eq("status","pending")).then(r=>r.data||[]):Promise.resolve([]),
   cachedFetch("home_gps",()=>sb.from("gate_passes").select("id,status").eq("status","pending")).then(r=>r.data||[])
  ]);
  const stats=buildClassAttStats(attToday),unpaid=fe.filter(x=>!x.paid),unpaidAmt=unpaid.reduce((s,x)=>s+Number(x.amount||0),0),unpaidStu=new Set(unpaid.map(x=>x.student_id)).size,utrWait=unpaid.filter(x=>x.utr_no).length;
  const{onTime,late,overdue}=classifyFees(fe),denom=onTime.length+late.length+overdue.length,onPct=denom?Math.round((onTime.length/denom)*100):0,months=monthlyFeeStats(fe).filter(m=>m.pct!==null),best=months.length?months.reduce((a,b)=>b.pct>a.pct?b:a):null;
  c=card("Today's attendance",renderClassAttHTML(stats,false),"attendance")
   +card("Fees unpaid",`<div class="big ${unpaid.length?"errc":"okc"}">₹${unpaidAmt.toLocaleString("en-IN")}</div><p class="mini"><b>${unpaid.length}</b> unpaid fee${unpaid.length===1?"":"s"} · <b>${unpaidStu}</b> student${unpaidStu===1?"":"s"}</p>${utrWait?`<p class="mini"><b>${utrWait}</b> UTR waiting verification</p>`:""}`,"fees")
   +(admin?card("Fee timeliness",`<div class="big ${onPct>=75?"okc":"errc"}">${denom?onPct+"%":"—"}</div><p class="mini">paid on time (${onTime.length} on time, ${late.length} late, ${overdue.length} overdue)</p>${best?`<p class="mini">Best month: <b>${new Date(best.m+"-01").toLocaleDateString("en-IN",{month:"short",year:"numeric"})} (${best.pct}%)</b></p>`:""}`,"fees"):"")
   +card("Gate passes",`<div class="big">${gps.length}</div><p class="mini">pending early pickup${gps.length===1?"":"s"}</p>`,"gatepass")
   +card("Early-Warning Radar","<p>Scan absent streaks, score drops &amp; overdue fees.</p>","radar")
   +card("Students",`<div class="big">${students.length}</div><p class="mini">in ${new Set(students.filter(x=>x.class_name&&x.class_name!=="Graduated").map(x=>x.class_name)).size} classes</p>`,"roster")
   +(admin?card("Teacher leaves",`<div class="big">${tlv.length}</div><p class="mini">pending approval</p>`,"tleaves"):"")
   +card("New applications",`<div class="big">${ad.filter(x=>x.status==="new").length}</div>`,"admissions")
   +(admin?card("New complaints",`<div class="big">${cm.filter(x=>x.status==="new").length}</div>`,"complaints"):"")
   +bdayCard+ptmCard}
 el.innerHTML=(anyOffline&&offTs?offlineBar(offTs):"")+top+quickApps+`<div class="dash">${c}</div>`}

// ---- Push notifications (100% Free Web Push + Android APK Native Bridge) ----
function b64(s){const r=atob((s+"=".repeat((4-s.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/"));return Uint8Array.from([...r].map(c=>c.charCodeAt(0)))}
const BELL='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 22a2.5 2.5 0 0 0 2.45-2h-4.9A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5-6.7V3a2 2 0 1 0-4 0v1.3A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"/></svg>';
const hasApk=()=>typeof window.VtsAndroid!=="undefined";
const pushReal=()=>typeof VAPID_PUBLIC_KEY!=="undefined"&&!VAPID_PUBLIC_KEY.includes("YOUR-")&&"serviceWorker" in navigator&&"PushManager" in window;
const pushOK=()=>hasApk()||("Notification" in window&&pushReal());
async function pushOn(){
 if(hasApk()){try{return !!window.VtsAndroid.hasNotifPerm()}catch(e){return false}}
 if(Notification.permission!=="granted")return false;
 try{return !!(await(await navigator.serviceWorker.ready).pushManager.getSubscription())}catch(e){return false}
}
function startApkNotifPoller(){
 if(!hasApk()||window._apkPoller)return;
 const KEY="vts-apk-state-"+(me?me.id:"");
 const q=p=>Promise.resolve(p).then(r=>r.data||[]).catch(()=>[]);
 const poll=async()=>{
  try{
   if(!window.VtsAndroid.hasNotifPerm())return;
   let st=null;try{st=JSON.parse(localStorage.getItem(KEY)||"null")}catch(e){}
   const first=!st||!st.init,since=(st&&st.since)||new Date().toISOString(),seen=(st&&st.seen)||{};
   const nowIso=new Date().toISOString();
   const[ns,ev,rm,cw,db,gp,pl,bd,sy,cc,hl,pt,tp,ex,at,rs,fe,tl,px,sl,cm,mn]=await Promise.all([
    q(sb.from("notices").select("id,title,body,created_at").gt("created_at",since).limit(5)),
    q(sb.from("events").select("id,title,event_date,details,created_at").gt("created_at",since).limit(5)),
    q(sb.from("diary").select("id,teacher_name,note,created_at").gt("created_at",since).limit(5)),
    q(sb.from("classwork").select("id,work_type,subject,title,created_at").gt("created_at",since).limit(5)),
    !staff?q(sb.from("student_doubts").select("id,subject,reply,replied_at").eq("status","answered").gt("replied_at",since).limit(5)):q(sb.from("student_doubts").select("id,student_name,subject,question,created_at").eq("status","open").gt("created_at",since).limit(5)),
    q(sb.from("gate_passes").select("id,student_name,status,pass_code,pickup_time").order("created_at",{ascending:false}).limit(20)),
    q(sb.from("school_polls").select("id,kind,title,created_at").gt("created_at",since).limit(5)),
    !staff?q(sb.from("student_badges").select("id,title,reason,created_at").gt("created_at",since).limit(5)):Promise.resolve([]),
    !staff?q(sb.from("syllabus_topics").select("id,subject,chapter,status,progress_pct,updated_at").gt("updated_at",since).limit(5)):Promise.resolve([]),
    !staff?q(sb.from("cocurricular_grades").select("id,exam,skill,grade,updated_at").gt("updated_at",since).limit(5)):Promise.resolve([]),
    q(sb.from("school_holidays").select("id,h_date,title,kind").order("h_date",{ascending:false}).limit(30)),
    q(sb.from("ptm_dates").select("id,ptm_date,ptm_time,class_name").order("ptm_date",{ascending:false}).limit(10)),
    q(sb.from("toppers").select("id,class_name,rank,student_name,percentage").limit(20)),
    q(sb.from("exam_schedule").select("id,exam,subject,exam_date,class_name").order("exam_date",{ascending:false}).limit(25)),
    !staff?q(sb.from("attendance").select("on_date,present").order("on_date",{ascending:false}).limit(15)):Promise.resolve([]),
    !staff?q(sb.from("results").select("id,exam,subject,marks,max_marks").order("id",{ascending:false}).limit(40)):Promise.resolve([]),
    q(sb.from("fees").select("id,title,amount,paid,utr_no,due_date").order("id",{ascending:false}).limit(40)),
    staff?q(sb.from("teacher_leaves").select("id,teacher_name,status,from_date").limit(20)):Promise.resolve([]),
    isT?q(sb.from("substitutions").select("id,sub_date,period,class_name,created_at").eq("sub_teacher_id",me.id).gt("created_at",since).limit(5)):Promise.resolve([]),
    staff&&!admin?q(sb.from("salary_slips").select("id,month_ym,net_pay,paid").eq("staff_id",me.id).limit(12)):Promise.resolve([]),
    q(sb.from("complaints").select("id,title,about,status,reply").limit(20)),
    staff?q(sb.from("maintenance_issues").select("id,title,location,status,updated_at").gt("updated_at",since).limit(5)):Promise.resolve([])
   ]);
   const alerts=[];let maxTs=since;
   const trackTs=(arr,fn)=>arr.forEach(x=>{const ts=x.replied_at||x.updated_at||x.created_at;if(ts&&ts>maxTs)maxTs=ts;if(!first)alerts.push(fn(x))});
   const trackSt=(arr,keyFn,fn)=>arr.forEach(x=>{const k=keyFn(x);if(!seen[k]){seen[k]=1;if(!first){const msg=fn(x);if(msg)alerts.push(msg)}}});
   trackTs(ns,n=>({t:"Notice: "+n.title,b:n.body}));
   trackTs(ev,e=>({t:"New Event: "+e.title,b:`${fmt(e.event_date)} ${e.details||""}`}));
   trackTs(rm,r=>({t:"Remark from "+(r.teacher_name||"Teacher"),b:r.note}));
   trackTs(cw,x=>({t:`${x.work_type}: ${x.subject}`,b:x.title}));
   trackTs(pl,x=>({t:x.kind==="consent"?"New Consent Form":"New School Poll",b:x.title}));
   trackTs(db,x=>!staff?{t:"Doubt answered: "+x.subject,b:x.reply}:{t:`New doubt (${x.subject})`,b:`${x.student_name}: ${x.question}`});
   trackTs(bd,x=>({t:"New Star Badge!",b:x.title+(x.reason?" · "+x.reason:"")}));
   trackTs(sy,x=>({t:"Syllabus: "+x.subject,b:`${x.chapter} · ${x.status} (${x.progress_pct}%)`}));
   trackTs(cc,x=>({t:"Co-curricular: "+x.skill,b:`${x.exam} — Grade ${x.grade}`}));
   trackTs(px,x=>({t:"Proxy Period Assigned",b:`${fmt(x.sub_date)} · Period ${x.period} (${x.class_name})`}));
   trackTs(mn,x=>({t:"Maintenance "+x.status.replace("_"," "),b:`${x.title} · ${x.location}`}));
   trackSt(hl,x=>`hl:${x.id}:${x.h_date}:${x.title}`,x=>({t:"Holiday: "+x.title,b:fmt(x.h_date)}));
   trackSt(pt,x=>`pt:${x.id}:${x.ptm_date}`,x=>({t:"Parent-Teacher Meeting",b:`${fmt(x.ptm_date)} ${x.ptm_time||""}`}));
   trackSt(tp,x=>`tp:${x.id}:${x.rank}`,x=>({t:"Topper Announced",b:`#${x.rank} ${x.student_name} (${x.class_name}) — ${x.percentage}%`}));
   trackSt(ex,x=>`ex:${x.id}:${x.exam}:${x.exam_date}`,x=>({t:"Exam: "+x.exam,b:`${x.subject} on ${fmt(x.exam_date)}`}));
   trackSt(at,x=>`at:${x.on_date}:${x.present}`,x=>({t:"Attendance Update",b:`${x.present?"Present":"Absent"} on ${fmt(x.on_date)}`}));
   trackSt(rs,x=>`rs:${x.id}:${x.marks}`,x=>({t:"Marks Updated: "+x.subject,b:`${x.exam}: ${x.marks}/${x.max_marks}`}));
   trackSt(fe,x=>`fe:${x.id}:${!!x.paid}:${x.utr_no||""}`,x=>{
    if(!staff)return x.paid?{t:"Fee Payment Verified",b:x.title}:{t:"Fee Due: "+x.title,b:`₹${x.amount} · Due ${fmt(x.due_date)}`};
    return !x.paid&&x.utr_no?{t:"UPI Proof Submitted",b:`${x.title} · UTR ${x.utr_no}`}:null;
   });
   trackSt(gp,x=>`gp:${x.id}:${x.status}`,x=>(!staff&&x.status!=="pending")||(staff&&x.status==="pending")?{t:"Gate pass "+x.status.replace("_"," "),b:`${x.student_name||""}${x.pass_code?" · Code "+x.pass_code:""}`}:null);
   trackSt(tl,x=>`tl:${x.id}:${x.status}`,x=>(admin&&x.status==="pending")||(isT&&x.status!=="pending")?{t:"Leave "+x.status,b:`${x.teacher_name||""} (${fmt(x.from_date)})`}:null);
   trackSt(sl,x=>`sl:${x.id}:${!!x.paid}`,x=>({t:x.paid?"Salary Paid":"Salary Slip Ready",b:`${x.month_ym} · ₹${x.net_pay}`}));
   trackSt(cm,x=>`cm:${x.id}:${x.status}:${x.reply||""}`,x=>!staff&&x.reply?{t:"Reply from Principal",b:x.reply}:admin&&x.status==="new"?{t:"New Complaint",b:x.title||x.about}:null);
   const keys=Object.keys(seen);if(keys.length>600)keys.slice(0,keys.length-500).forEach(k=>delete seen[k]);
   if(!first&&alerts.length)alerts.slice(0,8).forEach(a=>window.VtsAndroid.notify(a.t,String(a.b||"").slice(0,140)));
   localStorage.setItem(KEY,JSON.stringify({init:true,since:maxTs>since?maxTs:nowIso,seen}));
  }catch(e){}
 };
 poll();
 window._apkPoller=setInterval(poll,30000);
}
async function enablePush(){
 if(hasApk()){
  return await new Promise(res=>{
   window._onAndroidNotifResult=ok=>{if(ok)startApkNotifPoller();res(!!ok)};
   try{window.VtsAndroid.requestNotifPerm()}catch(e){res(false)}
  });
 }
 if(!pushReal())return false;
 const r=await Notification.requestPermission();if(r!=="granted")return false;
 const reg=await navigator.serviceWorker.ready,sub=(await reg.pushManager.getSubscription())||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(VAPID_PUBLIC_KEY)}),j=sub.toJSON();
 const{error}=await sb.from("push_subscriptions").upsert({endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},{onConflict:"endpoint"});
 if(error){alert(error.message);return false}
 return true;
}
async function pushUI(){
 const b=document.getElementById("pushBtn");if(!b||!pushOK())return;b.hidden=false;b.innerHTML=BELL;
 const set=on=>{b.classList.toggle("on",!!on);b.title=on?"Notifications are on":"Turn on notifications"};
 const onNow=await pushOn();set(onNow);
 if(hasApk()&&onNow)startApkNotifPoller();
 b.onclick=async()=>{
  if(b.classList.contains("on")){
   if(hasApk()){toast("Notifications are managed in Android App Settings");return}
   if(pushReal()){const s=await(await navigator.serviceWorker.ready).pushManager.getSubscription();if(s){await sb.from("push_subscriptions").delete().eq("endpoint",s.endpoint);await s.unsubscribe()}}
   set(false);return;
  }
  if(!hasApk()&&Notification.permission==="denied"){alert("Notifications are blocked for this site. Please allow notifications in your browser site settings, then try again.");return}
  set(await enablePush());
 };
 if(!hasApk()&&pushReal()&&Notification.permission==="granted"&&!onNow)await enablePush();
 setTimeout(pushPrompt,450);
}
async function pushPrompt(){
 if(!pushOK())return;
 if(await pushOn())return;
 const m=document.getElementById("pushAsk");if(!m)return;
 const pTxt=m.querySelector("p"),yesBtn=document.getElementById("pushYes");
 if(!hasApk()&&Notification.permission==="denied"){
  if(pTxt)pTxt.textContent="Notifications are currently blocked in your browser. Tap Settings / Lock icon in the address bar and allow Notifications to receive attendance, fee, and remark alerts.";
  if(yesBtn)yesBtn.textContent="I've enabled it — Retry";
 }else{
  if(pTxt)pTxt.textContent="Allow notifications so you receive every attendance update, fee reminder, remark, mark, and school notice immediately.";
  if(yesBtn)yesBtn.textContent="Allow notifications";
 }
 m.hidden=false;
 document.getElementById("pushYes").onclick=async()=>{
  const ok=await enablePush(),b=document.getElementById("pushBtn");
  if(b)b.classList.toggle("on",ok);
  if(ok){m.hidden=true;toast("Notifications enabled!")}
  else if(!hasApk()&&Notification.permission==="denied"){alert("Please enable Notifications in your browser's site settings (tap the lock/info icon near the URL).")}
 };
 document.getElementById("pushNo").onclick=()=>{m.hidden=true};
}

// ---- Profile & gallery photos ----
async function photoUrl(p){if(!p)return"";const c=PH[p];if(c&&Date.now()-c.t<3e6)return c.u;const{data}=await sb.storage.from("avatars").createSignedUrl(p,3600);const u=data?.signedUrl||"";PH[p]={u,t:Date.now()};return u}
async function hydratePhotos(root){(root.querySelectorAll?root:document).querySelectorAll("[data-photo]").forEach(async e=>{const p=e.dataset.photo;if(!p){e.style.backgroundImage="";e.classList.remove("has");return}const u=await photoUrl(p);if(u){e.style.backgroundImage=`url("${u}")`;e.classList.add("has")}})}
async function shrink(f,maxDim=480,png=false){const bm=await createImageBitmap(f),k=Math.min(1,maxDim/Math.max(bm.width,bm.height)),c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);return await new Promise(r=>c.toBlob(r,png?"image/png":"image/jpeg",.86))}
function pickPhoto(id,done){const i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=async()=>{const f=i.files[0];if(!f)return;
 try{const blob=await shrink(f,480),path=`${id}/photo.jpg`,u=await sb.storage.from("avatars").upload(path,blob,{upsert:true,contentType:"image/jpeg"});if(u.error){alert("Upload failed: "+u.error.message);return}delete PH[path];await done(path)}catch(e){alert("Could not use that picture.")}};i.click()}
async function withPhotos(list){return Promise.all(list.map(async p=>({...p,photoUrl:await photoUrl(p.photo_path)})))}

async function teachersUI(el){el.innerHTML='<p class="mini">Loading…</p>';const{data}=await sb.rpc("class_teachers"),L=data||[];
 el.innerHTML=L.length?`<div class="tlist">${L.map(t=>{const ph=cleanTel(t.phone),wa=waLink(t.phone);return `<div class="trow"><span class="av sm" data-photo="${esc(t.photo_path||"")}">${esc((t.full_name||"?").trim()[0])}</span><div class="tinfo"><b>${esc(t.full_name)}</b><small>${t.is_class_teacher?"Class teacher":esc(t.subject)}</small></div>${ph?`<a class="ic" href="tel:${esc(ph)}" title="Call" aria-label="Call ${esc(t.full_name)}">${PHONE}</a><a class="ic wa" href="${esc(wa)}" target="_blank" rel="noopener" title="WhatsApp" aria-label="WhatsApp ${esc(t.full_name)}">${WA}</a>`:""}</div>`}).join("")}</div>`:'<p class="mini">Teachers have not been assigned to your class yet.</p>';hydratePhotos(el)}
function prn(h){const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="font-family:sans-serif;padding:24px;max-width:680px"><h1>Vedic Techno School</h1><p>Pipili, Puri, Odisha</p><hr>${h}</body></html>`;if(hasApk()&&typeof window.VtsAndroid.printHtml==="function"){window.VtsAndroid.printHtml("Vedic Techno School Print",html);return}const w=open("","_blank");if(!w){alert("Please allow pop-ups to print.");return}w.document.write(html);w.document.close();w.print()}

/* ---------- Attendance: Calendar (Parents) + Overview & Absentee Alerts (Staff) ---------- */
function renderStudentCal(sec){
 const box=sec.querySelector("#stCal");if(!box)return;
 const attMap=window._stuAttMap||{};
 const monthName=new Date(CAL_Y,CAL_M,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"});
 const firstDow=(new Date(CAL_Y,CAL_M,1).getDay()+6)%7,daysInM=new Date(CAL_Y,CAL_M+1,0).getDate();
 const ym=`${CAL_Y}-${String(CAL_M+1).padStart(2,"0")}`,td=today();let mp=0,ma=0,cells="";
 for(let i=0;i<firstDow;i++)cells+=`<div></div>`;
 for(let d=1;d<=daysInM;d++){const ds=`${ym}-${String(d).padStart(2,"0")}`,val=attMap[ds];if(val===true)mp++;else if(val===false)ma++;cells+=`<div class="cal-day ${val===true?"p":val===false?"a":""}${ds===td?" today":""}">${d}</div>`}
 const mpct=(mp+ma)?Math.round((mp/(mp+ma))*100):0;
 box.innerHTML=`<div class="cal-head"><button type="button" class="btn small ghost" data-calnav="-1">❮ Prev</button><b>${monthName} · ${mpct}%</b><button type="button" class="btn small ghost" data-calnav="1">Next ❯</button></div><div class="cal-grid">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(w=>`<div class="cal-dow">${w}</div>`).join("")}${cells}</div><div class="cal-legend"><span><i class="cal-dot" style="background:#dcfce7;border:1px solid #86efac"></i>Present (${mp})</span><span><i class="cal-dot" style="background:#fee2e2;border:1px solid #fca5a5"></i>Absent (${ma})</span><span><i class="cal-dot" style="background:#f8fafc;border:1px solid #cbd5e1"></i>Not marked</span></div>`;
}

async function attend(el){const $=id=>el.querySelector("#"+id)||document.getElementById(id);
 if(!staff){const res=await cachedFetch("att_self",()=>sb.from("attendance").select("*").order("on_date",{ascending:false}).limit(365));const a=res.data||[],p=a.filter(x=>x.present).length;
  window._stuAttMap=Object.fromEntries(a.map(x=>[x.on_date,x.present]));
  el.innerHTML=(res.offline&&res.ts?offlineBar(res.ts):"")+`<div class="card"><h2>My attendance</h2><div class="stat"><b>${a.length?Math.round(p/a.length*100):0}%</b>present</div><div class="stat"><b>${a.length-p}</b>absent days</div><div id="stCal"></div></div><div class="card"><h3>Recent history</h3><table><tr><th>Date</th><th>Status</th></tr>${a.slice(0,30).map(x=>`<tr><td>${fmt(x.on_date)}</td><td><span class="badge ${x.present?"g":"r"}">${x.present?"Present":"Absent"}</span></td></tr>`).join("")}</table></div>`;
  renderStudentCal(el);return}

 const ovHTML=mgr?`<div class="card"><h2>Daily attendance by class</h2><p class="mini">Tap a class to jump directly to marking its attendance.</p><label>Date<input id="attOvDate" type="date" value="${ATT_DATE||today()}"></label><div id="attOv"><p class="mini">Loading…</p></div></div>`:"";
 el.innerHTML=ovHTML+`<div class="card"><h2>Mark attendance</h2><label>Class<select id="ac">${(mgr?CLASSES:ctCls).map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><label>Date<input id="ad" type="date" value="${ATT_DATE||today()}"></label><div id="al"></div><button class="btn" id="as">Save attendance</button><div class="msg" id="am"></div><div id="absBox"></div></div>`;
 const drawOverview=async()=>{if(!mgr||!$("attOv"))return;const dt=$("attOvDate").value||today();ATT_DATE=dt;const{data}=await sb.from("attendance").select("student_id,present").eq("on_date",dt);$("attOv").innerHTML=renderClassAttHTML(buildClassAttStats(data||[]),true)};
 const draw=async()=>{const l=students.filter(s=>s.class_name===$("ac").value).sort((a,b)=>(a.roll_no||9999)-(b.roll_no||9999));const{data}=await sb.from("attendance").select("*").eq("on_date",$("ad").value);const m=Object.fromEntries((data||[]).map(x=>[x.student_id,x.present]));
  $("al").innerHTML=l.length?`<table><tr><th>Roll</th><th>Student</th><th>Present</th></tr>${l.map(s=>`<tr><td>${s.roll_no||""}</td><td>${esc(s.full_name)}</td><td><input type="checkbox" data-s="${s.id}" ${m[s.id]===false?"":"checked"}></td></tr>`).join("")}</table>`:"<p class='mini'>No students in this class yet.</p>";$("absBox").innerHTML=""};
 if(mgr&&$("attOvDate")){$("attOvDate").onchange=drawOverview;drawOverview()}
 $("ac").onchange=$("ad").onchange=draw;draw();
 $("as").onclick=async()=>{const dt=$("ad").value,checks=[...el.querySelectorAll("[data-s]")];if(!checks.length)return;
  const r=checks.map(c=>({student_id:c.dataset.s,on_date:dt,present:c.checked}));const{error}=await sb.from("attendance").upsert(r);
  $("am").className=error?"msg error":"msg ok";$("am").textContent=error?error.message:"Attendance saved.";if(error)return;toast("Attendance saved");
  if(mgr&&$("attOvDate")&&$("attOvDate").value===dt)drawOverview();
  const absIds=checks.filter(c=>!c.checked).map(c=>c.dataset.s),absList=students.filter(s=>absIds.includes(s.id));window._lastAbsent=absList;
  if(absList.length)$("absBox").innerHTML=`<div class="absent-box"><b>${absList.length} absent student${absList.length===1?"":"s"} on ${fmt(dt)}</b><div>${absList.map(s=>`<div class="absent-row"><span>${esc(s.full_name)}</span><span>${callWaBtns(s.phone,s.full_name,`Vedic Techno School: ${s.full_name} was marked absent today (${fmt(dt)}). Please contact the school if unplanned.`)||'<small class="mini">No phone</small>'}</span></div>`).join("")}</div><button type="button" class="btn small warn" data-absnotify="${esc(dt)}">Send Portal &amp; Push Alert to All Absent Parents</button><div class="msg" id="absMsg"></div></div>`;
  else $("absBox").innerHTML=""};
}

/* ---------- Alerts: 100% Free Push Notice + Direct Call & WhatsApp ---------- */
function adminUI(el){const $=id=>el.querySelector("#"+id)||document.getElementById(id);
 el.innerHTML=`<div class="card"><h2>Free Push &amp; Portal Broadcast</h2><p class="mini">Posts an instant notice to parents' portals and triggers free Web Push phone notifications.</p><label>To<select id="aa"><option value="all">Whole school</option>${CLASSES.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><label>Title<input id="atitle" maxlength="100" placeholder="e.g. Holiday Notice"></label><label>Message<textarea id="amsg" rows="3" maxlength="300" placeholder="Type the announcement for parents"></textarea></label><button class="btn" id="sa">Send free push alert</button><div class="msg" id="sm"></div></div>
 <div class="card"><h2>Direct Call &amp; WhatsApp (100% Free)</h2><p class="mini">Tap Call or WhatsApp beside any parent to dial or send a pre-filled WhatsApp message directly from your phone.</p><label>Filter class<select id="qa_cls"><option value="all">All classes</option>${CLASSES.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><label>WhatsApp message template<textarea id="qa_msg" rows="2">Namaste from Vedic Techno School. Please check the school portal for an important update.</textarea></label><div id="qa_list" style="margin-top:10px"></div></div>`;
 const drawQuick=()=>{const c=$("qa_cls").value,msg=$("qa_msg").value.trim(),L=students.filter(s=>(c==="all"||s.class_name===c)&&cleanTel(s.phone));
  $("qa_list").innerHTML=L.length?`<div class="tlist">${L.map(s=>`<div class="trow"><div class="tinfo"><b>${esc(s.full_name)}</b><small>${esc(s.class_name||"")} · ${esc(s.phone||"")}</small></div>${callWaBtns(s.phone,s.full_name,msg)}</div>`).join("")}</div>`:'<p class="mini">No students with phone numbers in this selection.</p>'};
 $("qa_cls").onchange=drawQuick;$("qa_msg").oninput=drawQuick;drawQuick();
 $("sa").onclick=async()=>{const tt=$("atitle").value.trim()||"School Alert",bd=$("amsg").value.trim();if(!bd)return;
  const{error}=await sb.from("notices").insert({title:tt,body:bd,audience:$("aa").value,author_name:me.full_name||"School"});
  $("sm").className="msg "+(error?"error":"ok");$("sm").textContent=error?error.message:"Alert sent to portal & push notifications!";
  if(!error){$("atitle").value="";$("amsg").value="";toast("Alert sent");if(window.refreshPublicNews)window.refreshPublicNews()}};
}

/* ---------- Documents & Principal Signature (Principal / Developer ONLY) ---------- */
async function docsUI(el){const $=id=>el.querySelector("#"+id)||document.getElementById(id);
 await loadSchoolSettings();
 const ex=(await sb.from("exam_schedule").select("*").order("exam_date")).data||[],dl=`<datalist id="exl">${[...new Set(ex.map(x=>x.exam))].map(n=>`<option value="${esc(n)}">`).join("")}</datalist>`;
 const sigCard=`<div class="card"><h2>Principal Signature (for all documents)</h2><p class="mini">Upload a transparent or white-background signature image. It appears on every ID card, admit card, progress report, and fee receipt.</p>${window.SCHOOL_SIG_URL?`<p><img src="${esc(window.SCHOOL_SIG_URL)}" alt="Principal Signature" style="max-height:54px;background:#fff;padding:6px 12px;border:1px solid var(--line);border-radius:10px"></p>`:""}<input type="file" id="sigfile" accept="image/*"><button class="btn small" id="sigup">Upload signature</button>${window.SCHOOL_SIG_URL?` <button class="btn small ghost" id="sigrm">Remove signature</button>`:""}<div class="msg" id="sigm"></div></div>`;
 el.innerHTML=sigCard+`<div class="card"><h2>My ID card</h2><button class="btn small" id="pme">Print my ID card</button></div><div class="card"><h2>Print for a whole class</h2><label>Class<select id="pcl">${CLASSES.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><label>Exam (for admit cards)<input id="pex" list="exl" placeholder="Leave empty to use the next exam">${dl}</label><button class="btn small" id="pid">Print ID cards</button> <button class="btn small" id="pad">Print admit cards</button><div class="msg" id="pm"></div></div><div class="card"><h2>1-Click Official Certificates</h2><p class="mini">Generate printable school certificates with the Principal's signature.</p><label>Student<select id="ct_stu">${students.slice().sort((a,b)=>a.full_name.localeCompare(b.full_name)).map(s=>`<option value="${esc(s.id)}">${esc(s.full_name)} (${esc(s.class_name||"?")})</option>`).join("")}</select></label><label>Certificate type<select id="ct_tp"><option value="bonafide">Bonafide Student Certificate</option><option value="character">Character Certificate</option><option value="tc">Transfer Certificate (TC Draft)</option><option value="feecert">Annual Fee Paid Statement</option></select></label><label>Purpose / Conduct note (optional)<input id="ct_nt" placeholder="e.g. Scholarship / Passport / Good and Satisfactory"></label><button class="btn small" id="pct">Generate &amp; Print Certificate</button></div>`;
 $("sigup").onclick=async()=>{const f=$("sigfile").files[0],m=$("sigm");if(!f){m.className="msg error";m.textContent="Choose a signature image.";return}
  try{m.className="msg";m.textContent="Uploading…";const blob=await shrink(f,500,true),path="principal_signature.png",u=await sb.storage.from("gallery").upload(path,blob,{upsert:true,contentType:"image/png"});
   if(u.error)throw u.error;const{data:pub}=sb.storage.from("gallery").getPublicUrl(path),url=pub.publicUrl+"?v="+Date.now();
   const{error}=await sb.from("school_settings").upsert({key:"principal_sig_url",value:url});if(error)throw error;
   window.SCHOOL_SIG_URL=url;toast("Signature saved");docsUI(el);
  }catch(e){m.className="msg error";m.textContent=e.message||"Upload failed"}};
 if($("sigrm"))$("sigrm").onclick=async()=>{await sb.from("school_settings").upsert({key:"principal_sig_url",value:""});window.SCHOOL_SIG_URL="";toast("Signature removed");docsUI(el)};
 $("pme").onclick=async()=>printDoc("id",{list:await withPhotos([me]),sigUrl:window.SCHOOL_SIG_URL});
 const pick=()=>students.filter(x=>x.class_name===$("pcl").value),go=async k=>{const l=pick();if(!l.length){$("pm").className="msg error";$("pm").textContent="No students in this class yet.";return}$("pm").textContent="";const w=await withPhotos(l);k==="id"?printDoc("id",{list:w,sigUrl:window.SCHOOL_SIG_URL}):printDoc("admit",{students:w,exam:$("pex").value.trim(),schedule:ex,sigUrl:window.SCHOOL_SIG_URL})};
 $("pid").onclick=()=>go("id");$("pad").onclick=()=>go("admit");
 if($("pct"))$("pct").onclick=async()=>{const sid=$("ct_stu").value,st=students.find(x=>x.id===sid),ct=$("ct_tp").value,nt=$("ct_nt").value.trim();if(!st)return;let paidFees=[];if(ct==="feecert"){const{data}=await sb.from("fees").select("*").eq("student_id",st.id).eq("paid",true).order("paid_on",{ascending:false});paidFees=data||[]}logAudit("print_certificate",st.full_name,ct);printDoc("cert",{student:st,certType:ct,note:nt,paidFees,sigUrl:window.SCHOOL_SIG_URL})};
}

async function refreshPeople(){const r=await cachedFetch("all_people",()=>sb.from("profiles").select("id,full_name,class_name,roll_no,role,login_id,phone,photo_path,admission_no,blood_group,dob,parent_name,address,bus_route_id,bus_stop,fee_concession_pct,fee_concession_amt,concession_note,allergies,medical_notes,emergency_contact,doctor_info,height_cm,weight_kg,health_updated_at").order("class_name").order("roll_no"));ALLP=r.data||[];students=ALLP.filter(x=>x.role==="student")}
function normClass(x){const t=String(x||"").trim().toLowerCase().replace(/[._]/g," ").replace(/\s+/g," ");if(!t)return"";
 if(/^pre[- ]?nursery$/.test(t))return"Pre-Nursery";if(t==="nursery")return"Nursery";if(t==="lkg")return"LKG";if(t==="ukg")return"UKG";
 const m=/^(?:class|std|standard)?\s*(\d{1,2})(?:st|nd|rd|th)?$/.exec(t);return m&&+m[1]>=1&&+m[1]<=10?"Class "+(+m[1]):""}
const PWC="abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
function genPw(){const a=new Uint8Array(8);crypto.getRandomValues(a);return[...a].map(n=>PWC[n%PWC.length]).join("")}
const SITE=()=>location.origin+location.pathname.replace(/[^/]*$/,"");
const credText=c=>`Vedic Techno School - login details\nName: ${c.name}\nLogin ID: ${c.login_id}\nPassword: ${c.password}\nWebsite: ${SITE()}\nPlease keep these details private.`;
const credCard=c=>{const t=credText(c),wa=waLink(c.phone,t);
 return `<div class="credcard"><b>${esc(c.name)}</b>${c.class_name?" · "+esc(c.class_name)+(c.roll?", roll "+c.roll:""):""}<div class="credrow"><span>Login ID</span><code>${esc(c.login_id)}</code></div><div class="credrow"><span>Password</span><code>${esc(c.password)}</code></div><button class="btn small" data-copy="${esc(t)}">Copy details</button> ${wa?`<a class="btn small ghost" href="${esc(wa)}" target="_blank" rel="noopener">Send on WhatsApp</a>`:""}</div>`};
async function copyText(t){try{await navigator.clipboard.writeText(t);toast("Copied")}catch(e){const a=document.createElement("textarea");a.value=t;document.body.appendChild(a);a.select();try{document.execCommand("copy");toast("Copied")}catch(x){prompt("Copy this text:",t)}a.remove()}}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-copy]");if(b)copyText(b.dataset.copy)});

const addStudentCard=cl=>`<div class="card"><h2>Add a student</h2><p class="mini">Type the name and roll number. The site makes the Login ID and password; copy them and send them to the parent.</p><div class="row2"><label>Class<select id="ascl">${cl.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><label>Roll number<input id="asrl" type="number" min="1" inputmode="numeric"></label></div><label>Student's name<input id="asnm" autocomplete="off"></label><div class="row2"><label>Parent's phone (for Call &amp; WhatsApp)<input id="asph" type="tel" placeholder="9876543210"></label><label>Admission ID (optional)<input id="asadmn" placeholder="e.g. VTS-101"></label></div><div class="row2"><label>Blood group (for ID card)<select id="asbg">${BLOODS.map(b=>`<option value="${b}">${b||"- Select -"}</option>`).join("")}</select></label><label>Date of birth<input id="asdob" type="date"></label></div><div class="row2"><label>Parent / guardian name<input id="aspar" autocomplete="off"></label><label>Address<input id="asaddr" autocomplete="off"></label></div><button class="btn" data-addst="1">Add student</button><div class="msg" id="asm"></div><div id="asr"></div></div>`;
const addTeacherCard=()=>`<div class="card"><h2>Add a teacher</h2><p class="mini">Type the name and, if this teacher is a class teacher, choose the class. The site makes the Login ID and password. Add subjects later under Teachers.</p><label>Teacher's name<input id="atnm" autocomplete="off"></label><div class="row2"><label>Phone (parents will call or WhatsApp this number)<input id="atph" type="tel"></label><label>Class teacher of<select id="atcl"><option value="">Not a class teacher</option>${CLASSES.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label></div><button class="btn" data-addt="1">Add teacher</button><div class="msg" id="atm"></div><div id="atr"></div></div>`;
const bulkImportCard=()=>`<details class="addbox"><summary>+ Bulk CSV student import</summary><div class="card"><p class="mini">Upload a CSV file or paste one student per line: <code>Name, Class, Roll, Phone, Admission ID, Blood Group, DOB, Parent Name, Address</code>.</p><p><button type="button" class="btn small ghost" data-csvtpl="1">Download sample CSV</button></p><label>Choose CSV file (optional)<input type="file" id="bcsv_file" accept=".csv,text/csv,text/plain"></label><label>Or paste student list<textarea id="bcsv_txt" rows="5" placeholder="Aarav Sahoo, Class 5, 1, 9876543210, ADM101, O+, 2016-05-12, Mr. Sahoo, Pipili"></textarea></label><button type="button" class="btn" data-bulkimp="1">Import students</button><div class="msg" id="bcsv_m"></div><div id="bcsv_out"></div></div></details>`;
const promoteClassCard=()=>`<details class="addbox"><summary>+ End-of-year class promotion</summary><div class="card"><p class="mini">Move every student from one class to the next class while keeping their Login IDs and passwords.</p><div class="row2"><label>From class<select id="pr_from">${CLASSES.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><label>Promote to<select id="pr_to">${CLASSES.map((c,i)=>`<option ${i===1?"selected":""}>${esc(c)}</option>`).join("")}<option value="Graduated">Graduated (Alumni)</option></select></label></div><button type="button" class="btn warn" data-promote="1">Promote class</button><div class="msg" id="pr_m"></div></div></details>`;

function studentList(sec){const box=sec.querySelector("#stl");if(!box)return;const cl=mgr?CLASSES:ctCls,L=students.filter(x=>cl.includes(x.class_name)).sort((a,b)=>CLASSES.indexOf(a.class_name)-CLASSES.indexOf(b.class_name)||(a.roll_no||9999)-(b.roll_no||9999)||a.full_name.localeCompare(b.full_name));
 box.innerHTML=L.length?`<div style="overflow-x:auto"><table><tr><th>Roll</th><th>Name</th><th>Class</th><th>Adm. ID / Blood</th><th>Login ID</th><th></th></tr>${L.map(x=>`<tr><td>${x.roll_no||""}</td><td><span class="av sm" data-photo="${esc(x.photo_path||"")}">${esc((x.full_name||"?").trim()[0])}</span> ${esc(x.full_name)}</td><td>${esc(x.class_name||"")}</td><td>${esc(x.admission_no||"-")}${x.blood_group?` <span class="badge r">${esc(x.blood_group)}</span>`:""}</td><td>${esc(x.login_id||"")}</td><td style="white-space:nowrap"><button class="btn small ghost" data-idcard="${x.id}">ID details</button> <button class="btn small" data-rst="${x.id}">New password</button>${callWaBtns(x.phone,x.full_name)}</td></tr>`).join("")}</table></div>`:'<p class="mini">No students added yet. Use the box above to add the first one.</p>';hydratePhotos(box)}
function mystudentsUI(el){el.innerHTML=addStudentCard(ctCls)+'<div class="card"><h2>My students</h2><div id="stl"></div></div>';studentList(el)}
async function studentsAdminUI(el){await refreshPeople();el.innerHTML=addStudentCard(CLASSES)+bulkImportCard()+'<div class="card"><h2>All students</h2><div id="stl"></div></div>';studentList(el)}

function openCred(p,after){const g=id=>document.getElementById(id),m=g("credAsk"),msg=(t,ok)=>{g("credMsg").className="msg "+(ok?"ok":"error");g("credMsg").textContent=t};
 m.hidden=false;g("credT").textContent="Login details: "+(p.full_name||"");g("credId").value=p.login_id||"";g("credPw").value="";g("credMsg").textContent="";g("credOut").innerHTML="";
 g("credGen").onclick=()=>{g("credPw").value=genPw()};g("credClose").onclick=()=>{m.hidden=true;if(after)after()};
 g("credSave").onclick=async()=>{const body={action:"set_credentials",user_id:p.id},nid=g("credId").value.trim().toLowerCase(),np=g("credPw").value;if(nid&&nid!==(p.login_id||""))body.login_id=nid;if(np)body.password=np;
  if(!body.login_id&&!body.password){msg("Nothing to change.");return}
  const{data,error}=await sb.functions.invoke("school-admin",{body});if(error||!data||data.error){msg(error?error.message:data?data.error:"No answer from the server.");return}
  p.login_id=data.login_id;g("credId").value=data.login_id;g("credPw").value="";msg("Saved.",true);g("credOut").innerHTML=data.password?credCard({name:p.full_name,login_id:data.login_id,password:data.password,phone:p.phone,class_name:p.class_name,roll:p.roll_no}):""}}
function rosterUI(el){const by={};students.forEach(x=>(by[x.class_name||"No class yet"]??=[]).push(x));
 const ks=Object.keys(by).sort((a,b)=>{const ia=CLASSES.indexOf(a),ib=CLASSES.indexOf(b);return(ia<0?99:ia)-(ib<0?99:ib)});
 el.innerHTML=`<div class="card"><h2>${students.length} student${students.length===1?"":"s"} in ${ks.length} class${ks.length===1?"":"es"}</h2><p class="mini">Tap a class to see its students.</p>${ks.map(k=>`<div class="rcls"><button class="rrow" data-cls="1"><span>${esc(k)}</span><b>${by[k].length}</b></button><div class="rlist" hidden>${by[k].sort((a,b)=>(a.roll_no||999)-(b.roll_no||999)||a.full_name.localeCompare(b.full_name)).map(x=>`<div class="rs"><span class="av sm" data-photo="${esc(x.photo_path||"")}">${esc((x.full_name||"?").trim()[0])}</span><div style="flex:1"><b>${esc(x.full_name)}</b><small>${x.roll_no?"Roll "+x.roll_no+" · ":""}${esc(x.admission_no||x.login_id||"")}${x.blood_group?" · "+esc(x.blood_group):""}</small></div>${callWaBtns(x.phone,x.full_name)}</div>`).join("")}</div></div>`).join("")}</div>`;hydratePhotos(el)}
function photosUI(el){const $=id=>el.querySelector("#"+id)||document.getElementById(id);
 el.innerHTML='<div class="card"><h2>Upload many photos at once</h2><p class="mini">Name each picture file with the student\'s Login ID, for example adm1001.jpg, then select all the pictures together. Teachers and the principal can also be matched by their Login ID.</p><input type="file" id="bph" accept="image/*" multiple><button class="btn" id="bgo">Upload photos</button><div class="msg" id="bpm"></div></div>';
 $("bgo").onclick=async()=>{const fs=[...$("bph").files];if(!fs.length)return;const by=Object.fromEntries(ALLP.filter(p=>p.login_id).map(p=>[p.login_id.toLowerCase(),p])),miss=[];let ok=0;const m=$("bpm");m.className="msg";
  for(const f of fs){m.textContent=`Uploading ${ok+miss.length+1} of ${fs.length}…`;const id=f.name.replace(/\.[^.]+$/,"").trim().toLowerCase(),p=by[id];if(!p){miss.push(f.name);continue}
   try{const blob=await shrink(f,480),path=`${p.id}/photo.jpg`,u=await sb.storage.from("avatars").upload(path,blob,{upsert:true,contentType:"image/jpeg"});if(u.error)throw u.error;const r=await sb.from("profiles").update({photo_path:path}).eq("id",p.id);if(r.error)throw r.error;delete PH[path];p.photo_path=path;ok++}catch(e){miss.push(f.name+" (failed)")}}
  m.className="msg "+(miss.length?"error":"ok");m.textContent=`Uploaded ${ok} of ${fs.length}.`+(miss.length?" No match or failed: "+miss.join(", "):"")}}
async function people(el){await refreshPeople();el.innerHTML=addStudentCard(CLASSES)+addTeacherCard()+bulkImportCard()+promoteClassCard()+'<div class="card" id="plist"></div>';renderPeople(el)}
function renderPeople(el){const R=dev?["student","teacher","admin","principal","developer"]:["student","teacher","admin","principal"],box=el.querySelector("#plist");if(!box)return;
 box.innerHTML=`<h2>People (${ALLP.length})</h2><p class="mini">Change a role or class, add a photo, edit ID card info, or set Login ID and password.</p><div style="overflow-x:auto"><table><tr><th>Name</th><th>Login ID</th><th>Role</th><th>Class</th><th>Phone</th><th></th></tr>${ALLP.map(u=>`<tr><td><span class="av sm" data-photo="${esc(u.photo_path||"")}">${esc((u.full_name||"?").trim()[0])}</span> ${esc(u.full_name)}</td><td>${esc(u.login_id||"")}</td><td><select data-u="${u.id}" data-k="role">${R.concat(R.includes(u.role)?[]:[u.role]).map(r=>`<option ${r===u.role?"selected":""}>${r}</option>`).join("")}</select></td><td><select data-u="${u.id}" data-k="class_name"><option value="">-</option>${CLASSES.map(c=>`<option ${c===u.class_name?"selected":""}>${esc(c)}</option>`).join("")}<option value="Graduated" ${u.class_name==="Graduated"?"selected":""}>Graduated</option></select></td><td style="white-space:nowrap">${esc(u.phone||"")}${callWaBtns(u.phone,u.full_name)}</td><td style="white-space:nowrap"><button class="btn small ghost" data-idcard="${u.id}">ID details</button> <button class="btn small" data-ph="${u.id}">Photo</button> ${u.role==="developer"&&!dev?"":`<button class="btn small" data-cred="${u.id}">Login &amp; password</button>`}</td></tr>`).join("")}</table></div>`;hydratePhotos(box)}
const TB=["teacher_assignments","profiles","admissions","ptm_dates","notices","events","timetable","attendance","diary","fees","results","transport","toppers","teacher_leaves","gallery_photos","reviews","school_settings","classwork","classwork_done","syllabus_topics","substitutions","gate_passes","staff_attendance","staff_salaries","salary_slips","school_holidays","school_polls","poll_responses","student_badges","notice_reads","student_doubts","cocurricular_grades","exam_seating","maintenance_issues","audit_logs","exam_papers"];
function devData(el){const $=id=>el.querySelector("#"+id)||document.getElementById(id);el.innerHTML=`<div class="card"><h2>Developer console</h2><p>Raw view of every table. Deleting here is permanent.</p><select id="dt">${TB.map(t=>`<option>${t}</option>`).join("")}</select><button class="btn small" id="dx">Export JSON</button><div id="dr"></div></div>`;$("dt").onchange=()=>{CUR=el;devDraw()};
 $("dx").onclick=async()=>{const{data}=await sb.from($("dt").value).select("*");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,1)],{type:"application/json"}));a.download=$("dt").value+".json";a.click()};CUR=el;devDraw()}
async function devDraw(){const box=CUR,$=id=>box.querySelector("#"+id);const{data}=await sb.from($("dt").value).select("*").limit(200),ks=data&&data[0]?Object.keys(data[0]):[];$("dr").innerHTML=data&&data.length?`<table><tr>${ks.map(k=>`<th>${esc(k)}</th>`).join("")}<th></th></tr>${data.map(r=>`<tr>${ks.map(k=>`<td>${esc(String(r[k]??"").slice(0,40))}</td>`).join("")}<td>${r.id&&$("dt").value!=="profiles"?`<button class="btn small danger" data-xdel="${r.id}">Delete</button>`:""}</td></tr>`).join("")}</table>`:"<p>This table is empty.</p>"}

/* ---------- Helper: Assigned Proxy Periods inside My Schedule ---------- */
async function renderMyProxies(el){
 const r=await cachedFetch("my_proxies",()=>sb.from("substitutions").select("*").eq("sub_teacher_id",me.id).gte("sub_date",today()).order("sub_date"));
 const list=r.data||[];if(!list.length)return;
 el.insertAdjacentHTML("beforeend",`<div class="card" style="margin-top:14px"><h3>Assigned proxy / substitution periods</h3>${list.map(x=>`<div class="item"><h3>${fmt(x.sub_date)} · Period ${x.period} · ${esc(x.class_name)}</h3><small>${x.subject?esc(x.subject)+" · ":""}Substituting for ${esc(x.absent_teacher_name||"Teacher")}</small>${x.note?`<p>${esc(x.note)}</p>`:""}</div>`).join("")}</div>`);
}

/* ---------- 1. Classwork & Daily Homework Diary ---------- */
async function classworkUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const canPost=mgr||(isT&&myCls.length>0),clsAllowed=mgr?CLASSES:myCls;
 const[cwR,doneR]=await Promise.all([
  cachedFetch("classwork",()=>sb.from("classwork").select("*").order("created_at",{ascending:false}).limit(100)),
  cachedFetch("cw_done",()=>sb.from("classwork_done").select("*"))
 ]);
 if(cwR.err&&!cwR.data){el.innerHTML=`<div class="msg error">${esc(cwR.err.message)}</div>`;return}
 const rows=cwR.data||[],doneRows=doneR.data||[],myDone=new Set(doneRows.filter(d=>d.student_id===me.id).map(d=>d.classwork_id));
 const doneCnt={};doneRows.forEach(d=>{doneCnt[d.classwork_id]=(doneCnt[d.classwork_id]||0)+1});
 const form=!canPost||cwR.offline?"":`<details class="addbox"><summary>+ Post classwork or homework</summary><div class="card"><div class="row2"><label>Type<select id="cw_tp"><option value="Homework">Homework</option><option value="Classwork">Classwork</option></select></label><label>Class<select id="cw_cl">${clsAllowed.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label></div><div class="row2"><label>Subject<input id="cw_sj" placeholder="e.g. Mathematics"></label><label>Due date (optional)<input id="cw_du" type="date"></label></div><label>Title<input id="cw_ti" placeholder="e.g. Exercise 4.2 Questions 1-5"></label><label>Details / instructions<textarea id="cw_de" rows="3"></textarea></label><label>Photo or PDF attachment (optional)<input type="file" id="cw_fl" accept="image/*,.pdf"></label><button type="button" class="btn" id="cw_sv">Save</button> <button type="button" class="btn ghost" data-cancel="1">Cancel</button><div class="msg" id="cw_m"></div></div></details>`;
 const cards=rows.map(r=>{
  const isDone=myDone.has(r.id),att=r.attachment_url?(/\.pdf(\?|$)/i.test(r.attachment_url)?`<p><a class="btn small ghost" href="${esc(r.attachment_url)}" target="_blank" rel="noopener">Open PDF attachment ↗</a></p>`:`<p><a href="${esc(r.attachment_url)}" target="_blank" rel="noopener"><img src="${esc(r.attachment_url)}" alt="" style="max-width:220px;border-radius:10px;border:1px solid var(--line)"></a></p>`):"";
  const act=!staff?`<button type="button" class="btn small ${isDone?"ok":"ghost"}" data-cwdone="${r.id}" data-val="${isDone?"0":"1"}">${isDone?"✓ Done":"Mark as Done"}</button> `:"";
  const delB=(mgr||(isT&&r.teacher_id===me.id))?`<button type="button" class="btn small danger" data-cwdel="${r.id}">Delete</button>`:"";
  return item(`${r.subject} · ${r.title}`,`<span class="badge ${r.work_type==="Homework"?"w":""}">${esc(r.work_type)}</span> ${staff?`· <b>${esc(r.class_name)}</b> `:""}· Posted ${fmt(r.created_at)}${r.due_date?" · Due "+fmt(r.due_date):""}${r.teacher_name?" · "+esc(r.teacher_name):""}${staff&&doneCnt[r.id]?` · <span class="badge g">${doneCnt[r.id]} done</span>`:""}`,r.details,att+act+shareBtn(`${r.work_type}: ${r.subject} - ${r.title}`,r.details,r.attachment_url||"")+" "+delB);
 }).join("")||'<p class="mini">No classwork or homework posted yet.</p>';
 el.innerHTML=(cwR.offline&&cwR.ts?offlineBar(cwR.ts):"")+form+`<div class="list">${cards}</div>`;
 if(el.querySelector("#cw_sv"))el.querySelector("#cw_sv").onclick=async()=>{
  const m=el.querySelector("#cw_m"),sj=el.querySelector("#cw_sj").value.trim(),ti=el.querySelector("#cw_ti").value.trim(),de=el.querySelector("#cw_de").value.trim(),du=el.querySelector("#cw_du").value||null,cl=el.querySelector("#cw_cl").value,tp=el.querySelector("#cw_tp").value,fl=el.querySelector("#cw_fl").files[0];
  if(!sj||!ti||!de){m.className="msg error";m.textContent="Fill Subject, Title, and Details.";return}
  let attUrl=null;m.className="msg";m.textContent="Saving…";
  if(fl){try{const isImg=fl.type.startsWith("image/"),blob=isImg?await shrink(fl,1200):fl,ext=isImg?"jpg":"pdf",path=`classwork/${Date.now()}_${Math.random().toString(36).slice(2,6)}.${ext}`,up=await sb.storage.from("erp_files").upload(path,blob,{upsert:true,contentType:isImg?"image/jpeg":(fl.type||"application/pdf")});if(up.error)throw up.error;attUrl=sb.storage.from("erp_files").getPublicUrl(path).data.publicUrl}catch(e){m.className="msg error";m.textContent="Upload failed: "+(e.message||"Error");return}}
  const{error}=await sb.from("classwork").insert({class_name:cl,subject:sj,work_type:tp,title:ti,details:de,due_date:du,attachment_url:attUrl,teacher_name:me.full_name||"Teacher"});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Saved.";if(!error){toast("Saved");classworkUI(el)}
 };
 el.querySelectorAll("[data-cwdone]").forEach(btn=>btn.onclick=async()=>{
  const id=+btn.dataset.cwdone,set=btn.dataset.val==="1";
  if(set)await sb.from("classwork_done").upsert({classwork_id:id,student_id:me.id},{onConflict:"classwork_id,student_id"});
  else await sb.from("classwork_done").delete().eq("classwork_id",id).eq("student_id",me.id);
  classworkUI(el);
 });
 el.querySelectorAll("[data-cwdel]").forEach(btn=>btn.onclick=async()=>{if(!confirm("Delete this entry?"))return;await sb.from("classwork").delete().eq("id",btn.dataset.cwdel);classworkUI(el)});
}

/* ---------- 2. Syllabus Tracker ---------- */
async function syllabusUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const canEdit=mgr||(isT&&myCls.length>0),clsAllowed=mgr?CLASSES:myCls;
 const res=await cachedFetch("syllabus",()=>sb.from("syllabus_topics").select("*").order("class_name").order("subject").order("id"));
 if(res.err&&!res.data){el.innerHTML=`<div class="msg error">${esc(res.err.message)}</div>`;return}
 const rows=res.data||[],by={};
 rows.forEach(r=>(by[r.class_name+"|"+r.subject]??=[]).push(r));
 const addForm=!canEdit||res.offline?"":`<details class="addbox"><summary>+ Add syllabus chapter</summary><div class="card"><div class="row2"><label>Class<select id="sy_cl">${clsAllowed.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label><label>Subject<input id="sy_sj" placeholder="e.g. Science"></label></div><label>Chapter / topic<input id="sy_ch" placeholder="e.g. Ch 3: Electricity & Circuits"></label><div class="row2"><label>Status<select id="sy_st"><option>Pending</option><option>Ongoing</option><option>Completed</option></select></label><label>Progress (%)<input id="sy_pc" type="number" min="0" max="100" value="0"></label></div><label>Notes (optional)<input id="sy_nt" placeholder="e.g. Revision test next week"></label><button type="button" class="btn" id="sy_sv">Save</button> <button type="button" class="btn ghost" data-cancel="1">Cancel</button><div class="msg" id="sy_m"></div></div></details>`;
 const cards=Object.entries(by).map(([k,list])=>{
  const[cl,sj]=k.split("|"),avg=Math.round(list.reduce((s,x)=>s+Number(x.progress_pct||0),0)/list.length);
  const clsC=avg<40?"low":avg<80?"mid":"high";
  return `<div class="card"><h3>${esc(sj)} ${staff?`<span class="badge">${esc(cl)}</span>`:""}</h3><div class="att-row-top"><span class="mini">${list.filter(x=>x.status==="Completed").length} of ${list.length} chapters completed</span><b>${avg}%</b></div><div class="att-bar ${clsC}" style="margin-bottom:10px"><span style="width:${avg}%"></span></div>${list.map(t=>{
   const bc=t.status==="Completed"?"g":t.status==="Ongoing"?"w":"";
   const ed=(mgr||(isT&&myCls.includes(t.class_name)))&&!res.offline?`<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:4px"><button type="button" class="btn small ghost" data-syst="Pending:0:${t.id}">Pending</button><button type="button" class="btn small ghost" data-syst="Ongoing:50:${t.id}">Ongoing 50%</button><button type="button" class="btn small ok" data-syst="Completed:100:${t.id}">Completed</button><button type="button" class="btn small danger" data-sydel="${t.id}">Delete</button></div>`:"";
   return `<div class="item"><b>${esc(t.chapter)}</b> · <span class="badge ${bc}">${esc(t.status)} (${t.progress_pct}%)</span>${t.notes?`<br><small>${esc(t.notes)}</small>`:""}${ed}</div>`;
  }).join("")}</div>`;
 }).join("")||'<p class="mini">No syllabus chapters added yet.</p>';
 el.innerHTML=(res.offline&&res.ts?offlineBar(res.ts):"")+addForm+cards;
 if(el.querySelector("#sy_st"))el.querySelector("#sy_st").onchange=e=>{const pc=el.querySelector("#sy_pc");if(e.target.value==="Completed")pc.value=100;else if(e.target.value==="Ongoing"&&+pc.value===0)pc.value=50;else if(e.target.value==="Pending")pc.value=0};
 if(el.querySelector("#sy_sv"))el.querySelector("#sy_sv").onclick=async()=>{
  const m=el.querySelector("#sy_m"),cl=el.querySelector("#sy_cl").value,sj=el.querySelector("#sy_sj").value.trim(),ch=el.querySelector("#sy_ch").value.trim(),st=el.querySelector("#sy_st").value,pc=Math.max(0,Math.min(100,+el.querySelector("#sy_pc").value||0)),nt=el.querySelector("#sy_nt").value.trim()||null;
  if(!sj||!ch){m.className="msg error";m.textContent="Enter Subject and Chapter.";return}
  const{error}=await sb.from("syllabus_topics").insert({class_name:cl,subject:sj,chapter:ch,status:st,progress_pct:pc,notes:nt});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Saved.";if(!error){toast("Saved");syllabusUI(el)}
 };
 el.querySelectorAll("[data-syst]").forEach(b=>b.onclick=async()=>{const[st,pc,id]=b.dataset.syst.split(":");await sb.from("syllabus_topics").update({status:st,progress_pct:+pc,updated_at:new Date().toISOString()}).eq("id",id);syllabusUI(el)});
 el.querySelectorAll("[data-sydel]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this chapter?"))return;await sb.from("syllabus_topics").delete().eq("id",b.dataset.sydel);syllabusUI(el)});
}

/* ---------- 3. Substitution / Proxy Teacher Planner (Principal / Developer) ---------- */
async function substitutionsUI(el){
 const dt=el.dataset.dt||today();el.dataset.dt=dt;
 const dn=DAYS[(new Date(dt).getDay()+6)%7]||"";
 const TCH=ALLP.filter(x=>x.role==="teacher");
 el.innerHTML='<p class="mini">Loading…</p>';
 const[ttR,lvR,subR]=await Promise.all([sb.from("timetable").select("*").order("period"),sb.from("teacher_leaves").select("*").lte("from_date",dt).gte("to_date",dt),sb.from("substitutions").select("*").eq("sub_date",dt).order("period")]);
 const tt=ttR.data||[],lvs=(lvR.data||[]).filter(l=>l.status!=="rejected"),subs=subR.data||[];
 const onLeaveIds=new Set(lvs.map(l=>l.teacher_id));
 const selTid=el.dataset.tid||(lvs[0]?.teacher_id)||(TCH[0]?.id||"");el.dataset.tid=selTid;
 const periods=dn?tt.filter(r=>r.teacher_id===selTid&&r.day===dn).sort((a,b)=>a.period-b.period):[];
 const periodRows=periods.map(p=>{
  const existing=subs.find(s=>s.class_name===p.class_name&&s.period===p.period);
  const busyMap=new Map();
  if(dn)tt.filter(x=>x.day===dn&&x.period===p.period&&x.teacher_id).forEach(x=>busyMap.set(x.teacher_id,x.class_name));
  subs.filter(x=>x.period===p.period).forEach(x=>busyMap.set(x.sub_teacher_id,"Proxy: "+x.class_name));
  const opts=TCH.filter(t=>t.id!==selTid).map(t=>{
   const busy=busyMap.get(t.id),away=onLeaveIds.has(t.id);
   const tag=away?"On leave":busy?`Busy (${busy})`:"Free";
   return `<option value="${esc(t.id)}" ${existing&&existing.sub_teacher_id===t.id?"selected":""}>${esc(t.full_name)} · ${tag}</option>`;
  }).join("");
  return `<tr><td><b>P${p.period}</b><br><small class="mini">${esc(p.time||"")}</small></td><td><b>${esc(p.class_name)}</b><br><small>${esc(p.subject)}</small></td><td><select data-subp="${p.period}" data-subc="${esc(p.class_name)}" data-subsj="${esc(p.subject)}">${opts}</select></td><td><button type="button" class="btn small ok" data-assignp="${p.period}:${esc(p.class_name)}">${existing?"Update":"Assign"}</button></td></tr>`;
 }).join("");
 el.innerHTML=`<div class="card"><h2>Plan proxy teachers</h2><div class="row2"><label>Date<input type="date" id="px_dt" value="${esc(dt)}"></label><label>Absent teacher<select id="px_t">${TCH.map(t=>`<option value="${esc(t.id)}" ${t.id===selTid?"selected":""}>${esc(t.full_name)}${onLeaveIds.has(t.id)?" (On Leave)":""}</option>`).join("")}</select></label></div><p class="mini">Weekday: <b>${dn||"Sunday (No regular periods)"}</b>${lvs.length?` · ${lvs.length} teacher leave(s) on this date`:""}</p>${periods.length?`<div style="overflow-x:auto"><table><tr><th>Period</th><th>Class &amp; Subject</th><th>Substitute Teacher</th><th></th></tr>${periodRows}</table></div>`:'<p class="mini">No scheduled timetable periods for this teacher on this day.</p>'}</div>
 <div class="card"><h2>Assigned substitutions on ${fmt(dt)}</h2>${subs.length?subs.map(s=>item(`Period ${s.period} · ${s.class_name}`,`${s.subject?esc(s.subject)+" · ":""}Proxy: <b>${esc(s.sub_teacher_name)}</b> (for ${esc(s.absent_teacher_name)})`,"",`<button type="button" class="btn small danger" data-pxdel="${s.id}">Remove</button>`)).join(""):'<p class="mini">None assigned for this date yet.</p>'}</div>`;
 el.querySelector("#px_dt").onchange=e=>{el.dataset.dt=e.target.value||today();pushSubRoute(el.dataset.dt,el.dataset.tid);substitutionsUI(el)};
 el.querySelector("#px_t").onchange=e=>{el.dataset.tid=e.target.value;pushSubRoute(el.dataset.dt,el.dataset.tid);substitutionsUI(el)};
 el.querySelectorAll("[data-assignp]").forEach(btn=>btn.onclick=async()=>{
  const[per,cls]=btn.dataset.assignp.split(":"),sel=el.querySelector(`select[data-subp="${per}"][data-subc="${cls}"]`);
  const subT=TCH.find(t=>t.id===sel.value),absT=TCH.find(t=>t.id===selTid);if(!subT)return;
  const{error}=await sb.from("substitutions").upsert({sub_date:dt,class_name:cls,period:+per,subject:sel.dataset.subsj||null,absent_teacher_id:selTid||null,absent_teacher_name:absT?absT.full_name:null,sub_teacher_id:subT.id,sub_teacher_name:subT.full_name},{onConflict:"sub_date,class_name,period"});
  if(error){alert(error.message);return}toast("Proxy assigned");substitutionsUI(el);
 });
 el.querySelectorAll("[data-pxdel]").forEach(btn=>btn.onclick=async()=>{await sb.from("substitutions").delete().eq("id",btn.dataset.pxdel);substitutionsUI(el)});
}

/* ---------- 4. Early Pickup / Gate Pass ---------- */
async function gatepassUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const res=await cachedFetch("gatepass",()=>sb.from("gate_passes").select("*").order("created_at",{ascending:false}));
 if(res.err&&!res.data){el.innerHTML=`<div class="msg error">${esc(res.err.message)}</div>`;return}
 const rows=res.data||[],canReview=(mgr||(isT&&ctCls.length>0))&&!res.offline;
 const stuForm=!staff&&!res.offline?`<details class="addbox" open><summary>+ Request early pickup / gate pass</summary><div class="card"><div class="row2"><label>Pickup date<input type="date" id="gp_dt" value="${today()}"></label><label>Time<input type="text" id="gp_tm" placeholder="e.g. 12:30 PM"></label></div><div class="row2"><label>Authorized person's name<input id="gp_pn" placeholder="Who will pick up?"></label><label>Relation<select id="gp_pr"><option>Father</option><option>Mother</option><option>Grandparent</option><option>Guardian</option><option>Other</option></select></label></div><label>Pickup person phone<input type="tel" id="gp_ph" value="${esc(me.phone||"")}"></label><label>Reason<textarea id="gp_rs" rows="2" placeholder="e.g. Doctor appointment"></textarea></label><button type="button" class="btn" id="gp_sv">Submit gate pass request</button><div class="msg" id="gp_m"></div></div></details>`:"";
 const cards=rows.map(g=>{
  const bc=g.status==="approved"||g.status==="picked_up"?"g":g.status==="rejected"?"r":"w";
  const codeBox=g.pass_code&&(g.status==="approved"||g.status==="picked_up")?`<div class="credcard" style="margin:6px 0"><span>Gate Pass Code</span> <code style="font-size:1.25rem;letter-spacing:2px">${esc(g.pass_code)}</code></div>`:"";
  const revActs=canReview?`<div style="margin-top:6px;display:flex;flex-wrap:wrap;gap:6px">${g.status==="pending"?`<button type="button" class="btn small ok" data-gpst="approved:${g.id}">Approve &amp; Issue Code</button><button type="button" class="btn small danger" data-gpst="rejected:${g.id}">Reject</button>`:""}${g.status==="approved"?`<button type="button" class="btn small" data-gpst="picked_up:${g.id}">Mark Picked Up</button>`:""}${callWaBtns(g.person_phone,g.person_name)}<button type="button" class="btn small ghost" data-gpdel="${g.id}">Delete</button></div>`:(!staff&&g.status==="pending"?`<button type="button" class="btn small danger" data-gpdel="${g.id}">Cancel request</button>`:"");
  return item(`${g.student_name||"Student"} · ${fmt(g.pickup_date)} at ${g.pickup_time}`,`${g.class_name?esc(g.class_name)+" · ":""}Pickup by <b>${esc(g.person_name)}</b> (${esc(g.person_relation)})${g.person_phone?" · "+esc(g.person_phone):""} · <span class="badge ${bc}">${esc(g.status.replace("_"," ").toUpperCase())}</span>`,g.reason,codeBox+revActs);
 }).join("")||'<p class="mini">No gate pass requests yet.</p>';
 el.innerHTML=(res.offline&&res.ts?offlineBar(res.ts):"")+stuForm+`<div class="list">${cards}</div>`;
 if(el.querySelector("#gp_sv"))el.querySelector("#gp_sv").onclick=async()=>{
  const m=el.querySelector("#gp_m"),dt=el.querySelector("#gp_dt").value,tm=el.querySelector("#gp_tm").value.trim(),pn=el.querySelector("#gp_pn").value.trim(),pr=el.querySelector("#gp_pr").value,ph=el.querySelector("#gp_ph").value.trim()||null,rs=el.querySelector("#gp_rs").value.trim();
  if(!dt||!tm||!pn||!rs){m.className="msg error";m.textContent="Fill date, time, pickup person name, and reason.";return}
  const{error}=await sb.from("gate_passes").insert({student_name:me.full_name,class_name:me.class_name,pickup_date:dt,pickup_time:tm,person_name:pn,person_relation:pr,person_phone:ph,reason:rs});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Request submitted.";if(!error){toast("Gate pass requested");gatepassUI(el)}
 };
 el.querySelectorAll("[data-gpst]").forEach(b=>b.onclick=async()=>{
  const[st,id]=b.dataset.gpst.split(":"),patch={status:st,reviewed_by:me.full_name||"Staff"};
  if(st==="approved")patch.pass_code=String(Math.floor(1000+Math.random()*9000));
  await sb.from("gate_passes").update(patch).eq("id",id);toast("Gate pass "+st.replace("_"," "));gatepassUI(el);
 });
 el.querySelectorAll("[data-gpdel]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this gate pass?"))return;await sb.from("gate_passes").delete().eq("id",b.dataset.gpdel);gatepassUI(el)});
}

/* ---------- 5. Student Health & Emergency Card ---------- */
async function healthUI(el){
 const stuList=staff?students.filter(s=>mgr||ctCls.includes(s.class_name)).sort((a,b)=>a.full_name.localeCompare(b.full_name)):[me];
 if(!stuList.length){el.innerHTML='<div class="card"><p class="mini">No students in your class yet.</p></div>';return}
 const sid=el.dataset.sid&&stuList.some(s=>s.id===el.dataset.sid)?el.dataset.sid:stuList[0].id;el.dataset.sid=sid;
 const st=stuList.find(s=>s.id===sid)||me;
 const selHTML=staff?`<div class="card"><label style="margin-top:0">Select student<select id="hl_stu">${stuList.map(s=>`<option value="${esc(s.id)}" ${s.id===sid?"selected":""}>${esc(s.full_name)} (${esc(s.class_name||"?")})</option>`).join("")}</select></label></div>`:"";
 const cardSummary=`<div class="card"><h2>Medical &amp; Emergency Card</h2><div class="fee-kpis"><div class="fee-kpi"><b class="errc">${esc(st.blood_group||"—")}</b><small>Blood group</small></div><div class="fee-kpi"><b>${esc(st.height_cm||"—")}</b><small>Height (cm)</small></div><div class="fee-kpi"><b>${esc(st.weight_kg||"—")}</b><small>Weight (kg)</small></div><div class="fee-kpi"><b>${st.health_updated_at?fmt(st.health_updated_at):"—"}</b><small>Last updated</small></div></div><p><b>Allergies:</b> ${esc(st.allergies||"None reported")}<br><b>Medical conditions / notes:</b> ${esc(st.medical_notes||"None reported")}<br><b>Emergency contact:</b> ${esc(st.emergency_contact||st.phone||"—")} ${callWaBtns(st.emergency_contact||st.phone,st.full_name)}<br><b>Doctor / hospital info:</b> ${esc(st.doctor_info||"Not set")}</p></div>`;
 el.innerHTML=selHTML+cardSummary+`<div class="card"><h3>${staff?"Update student health details":"Update allergy / emergency info"}</h3><div class="row2"><label>Blood group<select id="hl_bg">${BLOODS.map(b=>`<option value="${b}" ${b===(st.blood_group||"")?"selected":""}>${b||"- Select -"}</option>`).join("")}</select></label><label>Emergency contact phone<input id="hl_ec" type="tel" value="${esc(st.emergency_contact||st.phone||"")}"></label></div><div class="row2"><label>Height (cm)<input id="hl_ht" value="${esc(st.height_cm||"")}" placeholder="e.g. 132"></label><label>Weight (kg)<input id="hl_wt" value="${esc(st.weight_kg||"")}" placeholder="e.g. 28"></label></div><label>Allergies (food, medicine, dust)<input id="hl_al" value="${esc(st.allergies||"")}" placeholder="e.g. Peanuts / None"></label><label>Medical conditions / instructions<textarea id="hl_md" rows="2" placeholder="e.g. Asthma inhaler in bag">${esc(st.medical_notes||"")}</textarea></label><label>Family doctor / hospital preference<input id="hl_dr" value="${esc(st.doctor_info||"")}" placeholder="Name &amp; phone (optional)"></label><button type="button" class="btn" id="hl_sv">Save health card</button><div class="msg" id="hl_m"></div></div>`;
 if(el.querySelector("#hl_stu"))el.querySelector("#hl_stu").onchange=e=>{el.dataset.sid=e.target.value;pushSubRoute(el.dataset.sid);healthUI(el)};
 el.querySelector("#hl_sv").onclick=async()=>{
  const patch={blood_group:el.querySelector("#hl_bg").value||null,emergency_contact:el.querySelector("#hl_ec").value.trim()||null,height_cm:el.querySelector("#hl_ht").value.trim()||null,weight_kg:el.querySelector("#hl_wt").value.trim()||null,allergies:el.querySelector("#hl_al").value.trim()||null,medical_notes:el.querySelector("#hl_md").value.trim()||null,doctor_info:el.querySelector("#hl_dr").value.trim()||null,health_updated_at:new Date().toISOString()};
  const{error}=await sb.from("profiles").update(patch).eq("id",st.id);
  const m=el.querySelector("#hl_m");m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Health card updated.";
  if(!error){Object.assign(st,patch);if(st.id===me.id)Object.assign(me,patch);toast("Saved");healthUI(el)}
 };
}

/* ---------- 6. Staff Attendance & Salary Slips ---------- */
async function payrollUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const dt=el.dataset.dt||today(),ym=el.dataset.ym||dt.slice(0,7);el.dataset.dt=dt;el.dataset.ym=ym;
 if(!admin){
  const[saR,slR]=await Promise.all([cachedFetch("sa_self",()=>sb.from("staff_attendance").select("*").eq("staff_id",me.id).order("on_date",{ascending:false}).limit(60)),cachedFetch("sl_self",()=>sb.from("salary_slips").select("*").eq("staff_id",me.id).order("month_ym",{ascending:false}))]);
  const sa=saR.data||[],sl=slR.data||[];
  el.innerHTML=(saR.offline&&saR.ts?offlineBar(saR.ts):"")+`<div class="card"><h2>My salary slips</h2>${sl.length?sl.map(s=>`<div class="item"><h3>${new Date(s.month_ym+"-01").toLocaleDateString("en-IN",{month:"long",year:"numeric"})} · ₹${Number(s.net_pay).toLocaleString("en-IN")}</h3><small>Present: ${s.present_days} · Half: ${s.half_days} · Leave: ${s.paid_leaves} · Absent: ${s.absent_days} · <span class="badge ${s.paid?"g":"w"}">${s.paid?"Paid "+fmt(s.paid_on):"Pending"}</span></small><button type="button" class="btn small" data-pslip="${s.id}">Print salary slip</button></div>`).join(""):'<p class="mini">No salary slips issued yet.</p>'}</div><div class="card"><h2>My recent attendance</h2>${sa.length?`<table><tr><th>Date</th><th>Status</th></tr>${sa.slice(0,30).map(x=>`<tr><td>${fmt(x.on_date)}</td><td><span class="badge ${x.status==="present"?"g":x.status==="absent"?"r":"w"}">${esc(x.status)}</span></td></tr>`).join("")}</table>`:'<p class="mini">No attendance marked yet.</p>'}</div>`;
  el.querySelectorAll("[data-pslip]").forEach(b=>b.onclick=()=>{const s=sl.find(x=>String(x.id)===b.dataset.pslip);if(s)printDoc("salary",{slip:s,sigUrl:window.SCHOOL_SIG_URL})});
  return;
 }
 const ST=ALLP.filter(x=>x.role==="teacher"||x.role==="admin");
 const[saDayR,lvR,salCfgR,slMonthR]=await Promise.all([
  sb.from("staff_attendance").select("*").eq("on_date",dt),
  sb.from("teacher_leaves").select("*").eq("status","approved").lte("from_date",dt).gte("to_date",dt),
  sb.from("staff_salaries").select("*"),
  sb.from("salary_slips").select("*").eq("month_ym",ym).order("staff_name")
 ]);
 const dayMap=Object.fromEntries((saDayR.data||[]).map(x=>[x.staff_id,x.status])),lvIds=new Set((lvR.data||[]).map(x=>x.teacher_id));
 const cfgMap=Object.fromEntries((salCfgR.data||[]).map(x=>[x.staff_id,x])),slips=slMonthR.data||[];
 const attHTML=ST.length?`<table><tr><th>Staff</th><th>Status</th></tr>${ST.map(u=>{const def=dayMap[u.id]||(lvIds.has(u.id)?"leave":"present");return `<tr><td><b>${esc(u.full_name)}</b><br><small class="mini">${esc(u.role)}${lvIds.has(u.id)?" · Approved leave":""}</small></td><td><select data-stfa="${u.id}">${["present","half_day","leave","absent"].map(v=>`<option value="${v}" ${def===v?"selected":""}>${v.replace("_"," ")}</option>`).join("")}</select></td></tr>`}).join("")}</table><button type="button" class="btn" id="sa_save">Save staff attendance</button><div class="msg" id="sa_m"></div>`:'<p class="mini">No teachers/admin added yet.</p>';
 const cfgRows=ST.map(u=>{const cf=cfgMap[u.id]||{};return `<tr><td><b>${esc(u.full_name)}</b></td><td><input type="number" style="min-width:84px" data-sc_b="${u.id}" value="${esc(cf.basic_pay||0)}"></td><td><input type="number" style="min-width:74px" data-sc_a="${u.id}" value="${esc(cf.allowances||0)}"></td><td><input type="number" style="min-width:74px" data-sc_d="${u.id}" value="${esc(cf.deductions||0)}"></td></tr>`}).join("");
 el.innerHTML=`<div class="card"><h2>Daily staff attendance</h2><label>Date<input type="date" id="sa_dt" value="${esc(dt)}"></label>${attHTML}</div>
 <div class="card"><h2>Monthly salary structure &amp; slips</h2><div class="row2"><label>Month<input type="month" id="sl_ym" value="${esc(ym)}"></label><label>Working days in month<input type="number" id="sl_wd" value="26" min="1" max="31"></label></div><div style="overflow-x:auto"><table><tr><th>Staff</th><th>Basic (₹)</th><th>Allowances (₹)</th><th>Fixed Ded. (₹)</th></tr>${cfgRows}</table></div><button type="button" class="btn small ghost" id="sc_save">Save salary structure</button> <button type="button" class="btn small ok" id="sl_gen">Generate / Refresh Monthly Slips</button><div class="msg" id="sl_m"></div></div>
 <div class="card"><h2>Salary slips for ${esc(ym)}</h2>${slips.length?slips.map(s=>`<div class="item"><h3>${esc(s.staff_name)} · ₹${Number(s.net_pay).toLocaleString("en-IN")}</h3><small>Present ${s.present_days} · Half ${s.half_days} · Leave ${s.paid_leaves} · Absent ${s.absent_days} · <span class="badge ${s.paid?"g":"w"}">${s.paid?"Paid "+fmt(s.paid_on):"Pending"}</span></small><div>${!s.paid?`<button type="button" class="btn small ok" data-slpay="${s.id}">Mark paid</button> `:""}<button type="button" class="btn small" data-pslip="${s.id}">Print slip</button></div></div>`).join(""):'<p class="mini">No slips generated for this month yet.</p>'}</div>`;
 el.querySelector("#sa_dt").onchange=e=>{el.dataset.dt=e.target.value||today();pushSubRoute(el.dataset.dt,el.dataset.ym);payrollUI(el)};
 el.querySelector("#sl_ym").onchange=e=>{el.dataset.ym=e.target.value||ym;pushSubRoute(el.dataset.dt,el.dataset.ym);payrollUI(el)};
 if(el.querySelector("#sa_save"))el.querySelector("#sa_save").onclick=async()=>{
  const rows=[...el.querySelectorAll("[data-stfa]")].map(s=>({staff_id:s.dataset.stfa,on_date:dt,status:s.value}));
  const{error}=await sb.from("staff_attendance").upsert(rows,{onConflict:"staff_id,on_date"});
  const m=el.querySelector("#sa_m");m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Staff attendance saved.";if(!error)toast("Saved");
 };
 const saveCfg=async()=>{
  const rows=ST.map(u=>({staff_id:u.id,basic_pay:+(el.querySelector(`[data-sc_b="${u.id}"]`)?.value||0),allowances:+(el.querySelector(`[data-sc_a="${u.id}"]`)?.value||0),deductions:+(el.querySelector(`[data-sc_d="${u.id}"]`)?.value||0),updated_at:new Date().toISOString()}));
  const{error}=await sb.from("staff_salaries").upsert(rows,{onConflict:"staff_id"});return error;
 };
 el.querySelector("#sc_save").onclick=async()=>{const err=await saveCfg();const m=el.querySelector("#sl_m");m.className=err?"msg error":"msg ok";m.textContent=err?err.message:"Salary structure saved.";if(!err)toast("Saved")};
 el.querySelector("#sl_gen").onclick=async()=>{
  const m=el.querySelector("#sl_m"),wd=Math.max(1,+el.querySelector("#sl_wd").value||26);
  const err=await saveCfg();if(err){m.className="msg error";m.textContent=err.message;return}
  const{data:monthAtt}=await sb.from("staff_attendance").select("*").gte("on_date",ym+"-01").lte("on_date",ym+"-31");
  const rows=ST.map(u=>{
   const b=+(el.querySelector(`[data-sc_b="${u.id}"]`)?.value||0),al=+(el.querySelector(`[data-sc_a="${u.id}"]`)?.value||0),dd=+(el.querySelector(`[data-sc_d="${u.id}"]`)?.value||0);
   const myA=(monthAtt||[]).filter(a=>a.staff_id===u.id);
   const pres=myA.filter(a=>a.status==="present").length,half=myA.filter(a=>a.status==="half_day").length,lvs=myA.filter(a=>a.status==="leave").length,ab=myA.filter(a=>a.status==="absent").length;
   const fullGross=b+al,payableDays=myA.length?Math.min(wd,pres+lvs+0.5*half):wd;
   const earned=Math.round((fullGross*payableDays)/wd),net=Math.max(0,earned-dd);
   return{staff_id:u.id,staff_name:u.full_name,designation:u.role==="admin"?"Administrator":"Teacher",month_ym:ym,working_days:wd,present_days:pres,half_days:half,absent_days:ab,paid_leaves:lvs,gross_pay:earned,deductions:dd,net_pay:net};
  });
  const{error}=await sb.from("salary_slips").upsert(rows,{onConflict:"staff_id,month_ym"});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:`Generated ${rows.length} salary slips for ${ym}.`;if(!error){toast("Slips generated");payrollUI(el)}
 };
 el.querySelectorAll("[data-slpay]").forEach(b=>b.onclick=async()=>{await sb.from("salary_slips").update({paid:true,paid_on:today()}).eq("id",b.dataset.slpay);toast("Marked paid");payrollUI(el)});
 el.querySelectorAll("[data-pslip]").forEach(b=>b.onclick=()=>{const s=slips.find(x=>String(x.id)===b.dataset.pslip);if(s)printDoc("salary",{slip:s,sigUrl:window.SCHOOL_SIG_URL})});
}

/* ---------- 7. Transport & Student Bus Route Linking (No Boarding Alerts) ---------- */
async function transportUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const res=await cachedFetch("transport",()=>sb.from("transport").select("*").order("route"));
 if(res.err&&!res.data){el.innerHTML=`<div class="msg error">${esc(res.err.message)}</div>`;return}
 const routes=res.data||[];
 const myRoute=!staff&&me.bus_route_id?routes.find(r=>String(r.id)===String(me.bus_route_id)):null;
 const stuBus=!staff?`<div class="card"><h2>My assigned bus</h2>${myRoute?`<p><b>${esc(myRoute.route)} · Bus ${esc(myRoute.bus_no)}</b><br>Pickup stop: <b>${esc(me.bus_stop||"Not set")}</b><br>Monthly fee: ₹${esc(myRoute.monthly_fee)}</p><p class="mini">Stops: ${esc(myRoute.stops)}</p>`:'<p class="mini">No bus route linked to your account yet. Contact the school office if your child uses school transport.</p>'}</div>`:"";
 const addForm=mgr&&!res.offline?`<details class="addbox"><summary>+ Add bus route</summary><div class="card"><div class="row2"><label>Route name<input id="tr_rt" placeholder="e.g. Route 1 - Pipili"></label><label>Bus no.<input id="tr_bn" placeholder="e.g. OD-13-1234"></label></div><label>Stops<textarea id="tr_st" rows="2" placeholder="Stop 1, Stop 2, Stop 3"></textarea></label><label>Monthly fee (₹)<input type="number" id="tr_fe" min="0"></label><button type="button" class="btn" id="tr_sv">Save route</button> <button type="button" class="btn ghost" data-cancel="1">Cancel</button><div class="msg" id="tr_m"></div></div></details>`:"";
 const clsFilt=el.dataset.cls||"all";el.dataset.cls=clsFilt;
 const linkStu=students.filter(s=>clsFilt==="all"||s.class_name===clsFilt);
 const linkHTML=mgr&&!res.offline?`<div class="card"><h2>Link students to bus routes</h2><p class="mini">Assign a school bus route and pickup stop to each student.</p><label>Filter class<select id="tr_cf"><option value="all">All classes</option>${CLASSES.map(c=>`<option ${clsFilt===c?"selected":""}>${esc(c)}</option>`).join("")}</select></label><div style="overflow-x:auto"><table><tr><th>Student</th><th>Bus route</th><th>Pickup stop</th><th></th></tr>${linkStu.map(s=>`<tr><td><b>${esc(s.full_name)}</b><br><small class="mini">${esc(s.class_name||"")}</small></td><td><select data-bsr="${s.id}"><option value="">None</option>${routes.map(r=>`<option value="${r.id}" ${String(s.bus_route_id)===String(r.id)?"selected":""}>${esc(r.route)} (₹${r.monthly_fee})</option>`).join("")}</select></td><td><input data-bss="${s.id}" value="${esc(s.bus_stop||"")}" placeholder="Stop name"></td><td><button type="button" class="btn small ok" data-bssv="${s.id}">Save</button></td></tr>`).join("")}</table></div></div>`:"";
 const routeList=`<div class="card"><h2>All bus routes</h2>${routes.map(t=>item(`${t.route} · Bus ${t.bus_no}`,"₹"+t.monthly_fee+" per month",t.stops,mgr&&!res.offline?`<button type="button" class="btn small danger" data-trdel="${t.id}">Delete</button>`:"")).join("")||'<p class="mini">No routes added yet.</p>'}</div>`;
 el.innerHTML=(res.offline&&res.ts?offlineBar(res.ts):"")+stuBus+addForm+linkHTML+routeList;
 if(el.querySelector("#tr_sv"))el.querySelector("#tr_sv").onclick=async()=>{
  const m=el.querySelector("#tr_m"),rt=el.querySelector("#tr_rt").value.trim(),bn=el.querySelector("#tr_bn").value.trim(),st=el.querySelector("#tr_st").value.trim(),fe=+el.querySelector("#tr_fe").value;
  if(!rt||!bn||!st){m.className="msg error";m.textContent="Fill route, bus number, and stops.";return}
  const{error}=await sb.from("transport").insert({route:rt,bus_no:bn,stops:st,monthly_fee:fe||0});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Saved.";if(!error){toast("Route saved");transportUI(el)}
 };
 if(el.querySelector("#tr_cf"))el.querySelector("#tr_cf").onchange=e=>{el.dataset.cls=e.target.value;transportUI(el)};
 el.querySelectorAll("[data-bssv]").forEach(b=>b.onclick=async()=>{
  const sid=b.dataset.bssv,rid=el.querySelector(`[data-bsr="${sid}"]`).value||null,stop=el.querySelector(`[data-bss="${sid}"]`).value.trim()||null;
  const{error}=await sb.from("profiles").update({bus_route_id:rid?+rid:null,bus_stop:stop}).eq("id",sid);
  if(error){alert(error.message);return}
  const st=students.find(x=>x.id===sid);if(st){st.bus_route_id=rid?+rid:null;st.bus_stop=stop}
  toast("Bus route linked");
 });
 el.querySelectorAll("[data-trdel]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this bus route?"))return;await sb.from("transport").delete().eq("id",b.dataset.trdel);transportUI(el)});
}

/* ---------- 8. Yearly Holiday & Academic Calendar ---------- */
const BUILTIN_HOLIDAYS=[
 ["2026-01-23","Netaji Jayanti / Saraswati Puja","public"],["2026-01-26","Republic Day","public"],["2026-03-04","Holi","public"],["2026-03-21","Eid-ul-Fitr","public"],["2026-03-27","Ram Navami","public"],["2026-04-01","Utkal Divas (Odisha Day)","public"],["2026-04-03","Good Friday","public"],["2026-04-14","Ambedkar Jayanti / Maha Vishuba Sankranti","public"],["2026-05-01","Buddha Purnima","public"],["2026-06-15","Raja Sankranti","public"],["2026-07-16","Rath Yatra","public"],["2026-08-15","Independence Day","public"],["2026-08-28","Raksha Bandhan","public"],["2026-09-04","Janmashtami","public"],["2026-09-14","Ganesh Chaturthi","public"],["2026-10-02","Gandhi Jayanti","public"],["2026-10-19","Maha Ashtami / Dussehra","public"],["2026-10-20","Vijaya Dashami","public"],["2026-11-08","Diwali / Kali Puja","public"],["2026-11-24","Guru Nanak Jayanti","public"],["2026-12-25","Christmas Day","public"],
 ["2027-01-23","Netaji Jayanti","public"],["2027-01-26","Republic Day","public"],["2027-03-06","Maha Shivaratri","public"],["2027-03-22","Holi","public"],["2027-03-26","Good Friday","public"],["2027-04-01","Utkal Divas (Odisha Day)","public"],["2027-04-14","Ambedkar Jayanti / Pana Sankranti","public"],["2027-07-06","Rath Yatra","public"],["2027-08-15","Independence Day","public"],["2027-09-05","Ganesh Chaturthi","public"],["2027-10-02","Gandhi Jayanti","public"],["2027-10-09","Vijaya Dashami / Dussehra","public"],["2027-10-29","Diwali","public"],["2027-12-25","Christmas Day","public"]
];
async function calendarUI(el){
 const now=new Date(),y=Number(el.dataset.cy||now.getFullYear()),m=Number(el.dataset.cm!==undefined?el.dataset.cm:now.getMonth());
 el.dataset.cy=y;el.dataset.cm=m;el.innerHTML='<p class="mini">Loading…</p>';
 const[hR,evR,exR,ptR]=await Promise.all([
  cachedFetch("cal_hol",()=>sb.from("school_holidays").select("*").order("h_date")),
  cachedFetch("cal_ev",()=>sb.from("events").select("*").order("event_date")),
  cachedFetch("cal_ex",()=>sb.from("exam_schedule").select("*").order("exam_date")),
  cachedFetch("cal_ptm",()=>sb.from("ptm_dates").select("*").order("ptm_date"))
 ]);
 const dbH=hR.data||[],ev=evR.data||[],ex=exR.data||[],pt=ptR.data||[];
 const items=[];
 BUILTIN_HOLIDAYS.forEach(([d,t,k])=>{if(!dbH.some(x=>x.h_date===d))items.push({date:d,title:t,kind:k,builtin:true})});
 dbH.forEach(h=>items.push({id:h.id,date:h.h_date,title:h.title,kind:h.kind,note:h.note}));
 ev.forEach(e=>items.push({date:e.event_date,title:e.title,kind:"event",note:e.details}));
 pt.forEach(p=>items.push({date:p.ptm_date,title:"PTM: "+(p.class_name==="all"?"All classes":p.class_name),kind:"ptm",note:p.ptm_time}));
 ex.forEach(x=>items.push({date:x.exam_date,title:`${x.exam}: ${x.subject} (${x.class_name})`,kind:"exam"}));
 const byD={};items.forEach(i=>(byD[i.date]??=[]).push(i));
 const ym=`${y}-${String(m+1).padStart(2,"0")}`,td=today(),firstDow=(new Date(y,m,1).getDay()+6)%7,daysInM=new Date(y,m+1,0).getDate();
 let cells="";for(let i=0;i<firstDow;i++)cells+=`<div></div>`;
 for(let d=1;d<=daysInM;d++){
  const ds=`${ym}-${String(d).padStart(2,"0")}`,list=byD[ds]||[],dow=(new Date(y,m,d).getDay());
  const isHol=list.some(x=>x.kind==="public"||x.kind==="school"||x.kind==="vacation"),isEv=list.some(x=>x.kind==="event"||x.kind==="ptm"),isEx=list.some(x=>x.kind==="exam");
  const cls=isHol?"hol":isEx?"a":isEv?"p":dow===0?"sun":"";
  const tip=list.map(x=>x.title).join(", ");
  cells+=`<div class="cal-day ${cls}${ds===td?" today":""}" title="${esc(tip)}">${d}${list.length?'<span class="cal-mark">•</span>':""}</div>`;
 }
 const monthName=new Date(y,m,1).toLocaleDateString("en-IN",{month:"long",year:"numeric"});
 const monthItems=items.filter(i=>i.date.startsWith(ym)).sort((a,b)=>a.date.localeCompare(b.date));
 const yearHolidays=items.filter(i=>i.date.startsWith(String(y))&&(i.kind==="public"||i.kind==="school"||i.kind==="vacation")).sort((a,b)=>a.date.localeCompare(b.date));
 const addForm=mgr&&!hR.offline?`<details class="addbox"><summary>+ Add school holiday / vacation</summary><div class="card"><div class="row2"><label>Date<input type="date" id="ch_dt"></label><label>Type<select id="ch_tp"><option value="public">Public holiday</option><option value="school">School holiday</option><option value="vacation">Vacation</option></select></label></div><label>Holiday / occasion name<input id="ch_ti" placeholder="e.g. Summer Vacation Starts"></label><label>Note (optional)<input id="ch_nt"></label><button type="button" class="btn" id="ch_sv">Save</button> <button type="button" class="btn ghost" data-cancel="1">Cancel</button><div class="msg" id="ch_m"></div></div></details>`:"";
 el.innerHTML=(hR.offline&&hR.ts?offlineBar(hR.ts):"")+addForm
  +`<div class="card"><div class="cal-head"><button type="button" class="btn small ghost" id="c_prev">❮ Prev</button><b>${monthName}</b><button type="button" class="btn small ghost" id="c_next">Next ❯</button></div><div class="cal-grid">${["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(w=>`<div class="cal-dow">${w}</div>`).join("")}${cells}</div><div class="cal-legend"><span><i class="cal-dot" style="background:#fef3c7;border:1px solid #f59e0b"></i>Holiday</span><span><i class="cal-dot" style="background:#dcfce7;border:1px solid #86efac"></i>Event / PTM</span><span><i class="cal-dot" style="background:#fee2e2;border:1px solid #fca5a5"></i>Exam</span></div></div>`
  +`<div class="card"><h3>In ${monthName}</h3>${monthItems.length?monthItems.map(x=>item(fmt(x.date)+" · "+x.title,x.kind.toUpperCase(),x.note||"",x.id&&mgr&&!hR.offline?`<button type="button" class="btn small danger" data-chdel="${x.id}">Delete</button>`:"")).join(""):'<p class="mini">No holidays or events listed this month.</p>'}</div>`
  +`<div class="card"><h3>${y} Holidays (${yearHolidays.length})</h3><table><tr><th>Date</th><th>Occasion</th><th>Type</th></tr>${yearHolidays.map(h=>`<tr><td>${fmt(h.date)}</td><td>${esc(h.title)}</td><td><span class="badge ${h.kind==="public"?"w":""}">${esc(h.kind)}</span></td></tr>`).join("")}</table></div>`;
 el.querySelector("#c_prev").onclick=()=>{let nm=m-1,ny=y;if(nm<0){nm=11;ny--}el.dataset.cy=ny;el.dataset.cm=nm;pushSubRoute(`${ny}-${String(nm+1).padStart(2,"0")}`);calendarUI(el)};
 el.querySelector("#c_next").onclick=()=>{let nm=m+1,ny=y;if(nm>11){nm=0;ny++}el.dataset.cy=ny;el.dataset.cm=nm;pushSubRoute(`${ny}-${String(nm+1).padStart(2,"0")}`);calendarUI(el)};
 if(el.querySelector("#ch_sv"))el.querySelector("#ch_sv").onclick=async()=>{
  const mBox=el.querySelector("#ch_m"),dt=el.querySelector("#ch_dt").value,tp=el.querySelector("#ch_tp").value,ti=el.querySelector("#ch_ti").value.trim(),nt=el.querySelector("#ch_nt").value.trim()||null;
  if(!dt||!ti){mBox.className="msg error";mBox.textContent="Pick date and name.";return}
  const{error}=await sb.from("school_holidays").upsert({h_date:dt,kind:tp,title:ti,note:nt},{onConflict:"h_date"});
  mBox.className=error?"msg error":"msg ok";mBox.textContent=error?error.message:"Holiday saved.";if(!error){toast("Saved");calendarUI(el)}
 };
 el.querySelectorAll("[data-chdel]").forEach(b=>b.onclick=async()=>{await sb.from("school_holidays").delete().eq("id",b.dataset.chdel);calendarUI(el)});
}

/* ---------- 9. Digital Consent Forms & Quick Polls ---------- */
async function pollsUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const canCreate=(mgr||(isT&&ctCls.length>0));
 const[pR,rR]=await Promise.all([
  cachedFetch("polls",()=>sb.from("school_polls").select("*").order("created_at",{ascending:false})),
  cachedFetch("poll_resp",()=>sb.from("poll_responses").select("*"))
 ]);
 if(pR.err&&!pR.data){el.innerHTML=`<div class="msg error">${esc(pR.err.message)}</div>`;return}
 const polls=pR.data||[],resps=rR.data||[],audList=mgr?[["all","Whole school"],...CLASSES.map(c=>[c,c])]:ctCls.map(c=>[c,c]);
 const form=canCreate&&!pR.offline?`<details class="addbox"><summary>+ New consent form or poll</summary><div class="card"><div class="row2"><label>Type<select id="pl_kd"><option value="consent">Consent form (Yes / No)</option><option value="poll">Quick poll (custom options)</option></select></label><label>Audience<select id="pl_au">${audList.map(([v,l])=>`<option value="${esc(v)}">${esc(l)}</option>`).join("")}</select></label></div><label>Title / question<input id="pl_ti" placeholder="e.g. Science Museum Educational Trip Consent"></label><label>Details<textarea id="pl_de" rows="2"></textarea></label><div class="row2"><label>Options (comma separated)<input id="pl_op" value="Yes - I consent, No"></label><label>Last date (optional)<input type="date" id="pl_cl"></label></div><button type="button" class="btn" id="pl_sv">Publish</button> <button type="button" class="btn ghost" data-cancel="1">Cancel</button><div class="msg" id="pl_m"></div></div></details>`:"";
 const cards=polls.map(p=>{
  const opts=Array.isArray(p.options)?p.options:["Yes, I consent","No"],mine=resps.find(r=>r.poll_id===p.id&&r.student_id===me.id),allP=resps.filter(r=>r.poll_id===p.id);
  const closed=p.closes_on&&p.closes_on<today();
  let body="";
  if(!staff){
   body=`<p class="mini">${mine?`Your response: <b class="okc">${esc(mine.choice)}</b>${mine.note?" ("+esc(mine.note)+")":""}`:(closed?"Closed":"Tap a choice below to respond:")}</p>`
    +(closed||pR.offline?"":`<input class="spf" id="pn_${p.id}" placeholder="Optional note (e.g. medical note)" value="${esc(mine?.note||"")}"><div style="display:flex;flex-wrap:wrap;gap:6px">${opts.map(o=>`<button type="button" class="btn small ${mine&&mine.choice===o?"ok":"ghost"}" data-plv="${p.id}" data-plc="${esc(o)}">${esc(o)}</button>`).join("")}</div>`);
  }else{
   const tot=allP.length||1;
   body=opts.map(o=>{const cnt=allP.filter(r=>r.choice===o).length,pct=allP.length?Math.round((cnt/tot)*100):0;return `<div class="sub-bar-row" style="margin:6px 0"><span>${esc(o)}</span><div class="sub-bar-track"><span style="width:${pct}%"></span></div><b>${cnt} (${pct}%)</b></div>`}).join("")
    +(allP.length?`<details style="margin-top:8px"><summary class="mini" style="cursor:pointer;font-weight:600">View ${allP.length} student response(s)</summary><table><tr><th>Student</th><th>Class</th><th>Choice</th></tr>${allP.map(r=>`<tr><td>${esc(r.student_name)}</td><td>${esc(r.class_name||"")}</td><td><b>${esc(r.choice)}</b>${r.note?`<br><small class="mini">${esc(r.note)}</small>`:""}</td></tr>`).join("")}</table></details>`:'<p class="mini">No responses yet.</p>');
  }
  const delB=(mgr||(isT&&p.created_by===me.id))&&!pR.offline?`<button type="button" class="btn small danger" data-pldel="${p.id}">Delete</button>`:"";
  return `<div class="card"><h3>${esc(p.title)} <span class="badge">${esc(p.kind)}</span></h3><p class="mini">${aud(p.audience)}${p.closes_on?" · Closes "+fmt(p.closes_on):""}${p.author_name?" · "+esc(p.author_name):""}</p>${p.details?`<p>${esc(p.details)}</p>`:""}${body}${delB}</div>`;
 }).join("")||'<p class="mini">No consent forms or polls yet.</p>';
 el.innerHTML=(pR.offline&&pR.ts?offlineBar(pR.ts):"")+form+cards;
 if(el.querySelector("#pl_kd"))el.querySelector("#pl_kd").onchange=e=>{el.querySelector("#pl_op").value=e.target.value==="consent"?"Yes - I consent, No":"Option 1, Option 2, Option 3"};
 if(el.querySelector("#pl_sv"))el.querySelector("#pl_sv").onclick=async()=>{
  const m=el.querySelector("#pl_m"),ti=el.querySelector("#pl_ti").value.trim(),de=el.querySelector("#pl_de").value.trim()||null,kd=el.querySelector("#pl_kd").value,au=el.querySelector("#pl_au").value,cl=el.querySelector("#pl_cl").value||null,opts=el.querySelector("#pl_op").value.split(",").map(x=>x.trim()).filter(Boolean);
  if(!ti||opts.length<2){m.className="msg error";m.textContent="Enter a title and at least 2 options.";return}
  const{error}=await sb.from("school_polls").insert({title:ti,details:de,kind:kd,audience:au,options:opts,closes_on:cl,author_name:me.full_name||"School"});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Published.";if(!error){toast("Published");pollsUI(el)}
 };
 el.querySelectorAll("[data-plv]").forEach(b=>b.onclick=async()=>{
  const pid=+b.dataset.plv,ch=b.dataset.plc,nt=(el.querySelector("#pn_"+pid)?.value||"").trim()||null;
  const{error}=await sb.from("poll_responses").upsert({poll_id:pid,student_id:me.id,student_name:me.full_name,class_name:me.class_name,choice:ch,note:nt,responded_at:new Date().toISOString()},{onConflict:"poll_id,student_id"});
  if(error){alert(error.message);return}toast("Response recorded");pollsUI(el);
 });
 el.querySelectorAll("[data-pldel]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this poll?"))return;await sb.from("school_polls").delete().eq("id",b.dataset.pldel);pollsUI(el)});
}

/* ---------- 10. Notices + Read Receipts ("Seen by Parent") ---------- */
async function noticesUI(el){
 await load(el);
 const rows=el._rows||[];
 if(!rows.length)return;
 if(!staff){
  try{await sb.from("notice_reads").upsert(rows.slice(0,25).map(n=>({notice_id:n.id,user_id:me.id})),{onConflict:"notice_id,user_id"})}catch(e){}
  return;
 }
 try{
  const{data:reads}=await sb.from("notice_reads").select("notice_id,user_id,read_at").in("notice_id",rows.map(r=>r.id));
  if(!reads)return;
  const byN={};reads.forEach(r=>(byN[r.notice_id]??=[]).push(r));
  el.querySelectorAll(".list .item").forEach((card,idx)=>{
   const n=rows[idx];if(!n)return;
   const targetStu=n.student_id?students.filter(s=>s.id===n.student_id):n.audience==="all"?students:students.filter(s=>s.class_name===n.audience);
   const seenIds=new Set((byN[n.id]||[]).map(x=>x.user_id));
   const seenStu=targetStu.filter(s=>seenIds.has(s.id)),unreadStu=targetStu.filter(s=>!seenIds.has(s.id));
   const btn=document.createElement("button");btn.type="button";btn.className="btn small ghost";
   btn.textContent=`Seen by ${seenStu.length}/${targetStu.length}`;
   btn.onclick=()=>{
    let box=card.querySelector(".nread-box");
    if(box){box.remove();return}
    box=document.createElement("div");box.className="nread-box replybox";
    box.innerHTML=`<b>Read by (${seenStu.length}):</b> ${seenStu.map(s=>esc(s.full_name)).join(", ")||"None yet"}<br><b>Unread (${unreadStu.length}):</b> ${unreadStu.slice(0,12).map(s=>`${esc(s.full_name)}${callWaBtns(s.phone,s.full_name,`Reminder from Vedic Techno School: Please check the notice "${n.title}" in the Vedians app.`)}`).join(", ")||"All read!"}${unreadStu.length>12?` +${unreadStu.length-12} more`:""}`;
    card.appendChild(box);
   };
   card.appendChild(btn);
  });
 }catch(e){}
}

/* ---------- 11. Student Star Badges & Streaks ---------- */
async function badgesUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const canAward=mgr||(isT&&myCls.length>0);
 const stuList=staff?students.filter(s=>mgr||myCls.includes(s.class_name)).sort((a,b)=>a.full_name.localeCompare(b.full_name)):[me];
 const[bdR,atR,cwR,rsR]=await Promise.all([
  cachedFetch("badges",()=>sb.from("student_badges").select("*").order("created_at",{ascending:false})),
  !staff?cachedFetch("bd_att",()=>sb.from("attendance").select("present").limit(90)):Promise.resolve({data:[]}),
  !staff?cachedFetch("bd_cw",()=>sb.from("classwork_done").select("id")):Promise.resolve({data:[]}),
  !staff?cachedFetch("bd_res",()=>sb.from("results").select("marks,max_marks,exam")):Promise.resolve({data:[]})
 ]);
 const dbBadges=bdR.data||[],stuMap=Object.fromEntries(students.map(s=>[s.id,s]));
 const earned=[];
 if(!staff){
  const at=atR.data||[],pres=at.filter(x=>x.present).length,pct=at.length?Math.round((pres/at.length)*100):0;
  if(at.length>=15&&pct>=95)earned.push({ic:"🏅",t:pct===100?"100% Attendance Champion":"95%+ Attendance Star",d:`${pres} of ${at.length} days present`});
  if((cwR.data||[]).length>=5)earned.push({ic:"📚",t:"Homework Hero",d:`Completed ${(cwR.data||[]).length} homework tasks`});
  const byEx={};(rsR.data||[]).forEach(r=>(byEx[r.exam]??=[]).push(r));
  const exPcts=Object.values(byEx).map(a=>{const m=a.reduce((s,x)=>s+x.marks,0),M=a.reduce((s,x)=>s+x.max_marks,0);return M?(m/M*100):0});
  if(exPcts.some(p=>p>=90))earned.push({ic:"🌟",t:"Academic Star (90%+)",d:"Scored 90% or above in an exam"});
  if(exPcts.length>=2&&exPcts[exPcts.length-1]-exPcts[exPcts.length-2]>=5)earned.push({ic:"📈",t:"Most Improved",d:"Improved score by 5%+ between exams"});
 }
 const awardForm=canAward&&!bdR.offline?`<details class="addbox"><summary>+ Award a star badge</summary><div class="card"><label>Student<select id="bd_st">${stuList.map(s=>`<option value="${esc(s.id)}">${esc(s.full_name)} (${esc(s.class_name||"?")})</option>`).join("")}</select></label><div class="row2"><label>Badge title<select id="bd_ti"><option>Good Conduct Star</option><option>100% Attendance Star</option><option>Homework Hero</option><option>Top Performer</option><option>Sports &amp; Yoga Champion</option><option>Neat Uniform &amp; Discipline</option><option>Helpful Classmate</option></select></label><label>Custom note / reason<input id="bd_rs" placeholder="e.g. Great discipline in assembly"></label></div><button type="button" class="btn" id="bd_sv">Award badge</button> <button type="button" class="btn ghost" data-cancel="1">Cancel</button><div class="msg" id="bd_m"></div></div></details>`:"";
 const autoHTML=!staff?`<div class="card"><h2>Auto-earned achievement badges</h2>${earned.length?`<div class="app-grid" style="grid-template-columns:repeat(auto-fill,minmax(145px,1fr))">${earned.map(e=>`<div class="fee-kpi" style="padding:12px"><div style="font-size:1.7rem">${e.ic}</div><b>${esc(e.t)}</b><small>${esc(e.d)}</small></div>`).join("")}</div>`:'<p class="mini">Keep attending regularly, finishing homework, and scoring well to unlock automatic badges!</p>'}</div>`:"";
 const listHTML=`<div class="card"><h2>${staff?"Awarded student badges":"Badges from teachers & principal"}</h2>${dbBadges.length?dbBadges.map(b=>{const st=stuMap[b.student_id];return item(`⭐ ${b.title}${staff&&st?" · "+st.full_name:""}`,`${staff&&st?esc(st.class_name||"")+" · ":""}${fmt(b.created_at)}${b.awarded_by?" · By "+esc(b.awarded_by):""}`,b.reason||"",canAward&&!bdR.offline?`<button type="button" class="btn small danger" data-bddel="${b.id}">Remove</button>`:"")}).join(""):'<p class="mini">No awarded badges yet.</p>'}</div>`;
 el.innerHTML=(bdR.offline&&bdR.ts?offlineBar(bdR.ts):"")+awardForm+autoHTML+listHTML;
 if(el.querySelector("#bd_sv"))el.querySelector("#bd_sv").onclick=async()=>{
  const m=el.querySelector("#bd_m"),sid=el.querySelector("#bd_st").value,ti=el.querySelector("#bd_ti").value,rs=el.querySelector("#bd_rs").value.trim()||null;
  const{error}=await sb.from("student_badges").insert({student_id:sid,badge_key:"star",title:ti,reason:rs,awarded_by:me.full_name||"Teacher"});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Badge awarded!";if(!error){toast("Badge awarded");badgesUI(el)}
 };
 el.querySelectorAll("[data-bddel]").forEach(b=>b.onclick=async()=>{await sb.from("student_badges").delete().eq("id",b.dataset.bddel);badgesUI(el)});
}

/* ---------- 12. Subject Doubt Box ---------- */
async function doubtsUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const res=await cachedFetch("doubts",()=>sb.from("student_doubts").select("*").order("created_at",{ascending:false}));
 if(res.err&&!res.data){el.innerHTML=`<div class="msg error">${esc(res.err.message)}</div>`;return}
 const rows=res.data||[];
 const askForm=!staff&&!res.offline?`<details class="addbox" open><summary>+ Ask a subject doubt</summary><div class="card"><label>Subject<input id="db_sj" placeholder="e.g. Science / Maths"></label><label>Question or doubt<textarea id="db_qu" rows="3" placeholder="Explain what topic or question you need help with"></textarea></label><label>Photo of question/notebook (optional)<input type="file" id="db_fl" accept="image/*"></label><button type="button" class="btn" id="db_sv">Send doubt to teacher</button><div class="msg" id="db_m"></div></div></details>`:"";
 const cards=rows.map(d=>{
  const img=d.photo_url?`<p><a href="${esc(d.photo_url)}" target="_blank" rel="noopener"><img src="${esc(d.photo_url)}" alt="" style="max-width:200px;border-radius:10px;border:1px solid var(--line)"></a></p>`:"";
  const bc=d.status==="answered"?"g":"w";
  const ansBlock=staff&&!res.offline?`<textarea data-dbrep="${d.id}" rows="2" placeholder="Write clear explanation for the student">${esc(d.reply||"")}</textarea><button type="button" class="btn small ok" data-dbsend="${d.id}">Send answer</button>${mgr?` <button type="button" class="btn small danger" data-dbdel="${d.id}">Delete</button>`:""}`:(d.reply?`<div class="replybox"><b>Answer${d.replied_by?" from "+esc(d.replied_by):""}</b><br>${esc(d.reply)}</div>`:(d.status==="open"&&!res.offline?`<button type="button" class="btn small danger" data-dbdel="${d.id}">Delete</button>`:""));
  return item(`${d.subject}${staff&&d.student_name?" · "+d.student_name:""}`,`${staff&&d.class_name?esc(d.class_name)+" · ":""}${fmt(d.created_at)} · <span class="badge ${bc}">${esc(d.status.toUpperCase())}</span>`,d.question,img+ansBlock);
 }).join("")||'<p class="mini">No doubts asked yet.</p>';
 el.innerHTML=(res.offline&&res.ts?offlineBar(res.ts):"")+askForm+`<div class="list">${cards}</div>`;
 if(el.querySelector("#db_sv"))el.querySelector("#db_sv").onclick=async()=>{
  const m=el.querySelector("#db_m"),sj=el.querySelector("#db_sj").value.trim(),qu=el.querySelector("#db_qu").value.trim(),fl=el.querySelector("#db_fl").files[0];
  if(!sj||!qu){m.className="msg error";m.textContent="Enter subject and your question.";return}
  let pUrl=null;m.className="msg";m.textContent="Sending…";
  if(fl){try{const blob=await shrink(fl,1100),path=`doubts/${me.id}_${Date.now()}.jpg`,up=await sb.storage.from("erp_files").upload(path,blob,{upsert:true,contentType:"image/jpeg"});if(up.error)throw up.error;pUrl=sb.storage.from("erp_files").getPublicUrl(path).data.publicUrl}catch(e){m.className="msg error";m.textContent="Upload failed: "+(e.message||"Error");return}}
  const{error}=await sb.from("student_doubts").insert({student_name:me.full_name,class_name:me.class_name,subject:sj,question:qu,photo_url:pUrl});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Sent!";if(!error){toast("Doubt sent");doubtsUI(el)}
 };
 el.querySelectorAll("[data-dbsend]").forEach(b=>b.onclick=async()=>{
  const id=b.dataset.dbsend,txt=(el.querySelector(`[data-dbrep="${id}"]`)?.value||"").trim();if(!txt){alert("Write the answer first.");return}
  await sb.from("student_doubts").update({reply:txt,replied_by:me.full_name||"Teacher",status:"answered",replied_at:new Date().toISOString()}).eq("id",id);
  toast("Answer sent");doubtsUI(el);
 });
 el.querySelectorAll("[data-dbdel]").forEach(b=>b.onclick=async()=>{if(!confirm("Delete this doubt?"))return;await sb.from("student_doubts").delete().eq("id",b.dataset.dbdel);doubtsUI(el)});
}

/* ---------- 13. Co-Curricular & Life-Skills Grading ---------- */
const CO_SKILLS=["Dance","Music","Yoga","Taekwondo","Art & Craft","Discipline","Punctuality"];
async function cocurricularUI(el){
 const clsAllowed=mgr?CLASSES:myCls;
 if(!clsAllowed.length){el.innerHTML='<div class="card"><p class="mini">No classes assigned yet.</p></div>';return}
 const cl=el.dataset.cl||clsAllowed[0],ex=el.dataset.ex||"Half Yearly";
 el.dataset.cl=cl;el.dataset.ex=ex;el.innerHTML='<p class="mini">Loading…</p>';
 const list=students.filter(s=>s.class_name===cl).sort((a,b)=>(a.roll_no||999)-(b.roll_no||999)||a.full_name.localeCompare(b.full_name));
 const ids=list.map(s=>s.id);
 const{data}=ids.length?await sb.from("cocurricular_grades").select("*").eq("exam",ex).in("student_id",ids):{data:[]};
 const gMap={};(data||[]).forEach(r=>{gMap[r.student_id+"|"+r.skill]=r.grade});
 const rowsHTML=list.length?`<div style="overflow-x:auto"><table><tr><th>Student</th>${CO_SKILLS.map(sk=>`<th>${esc(sk)}</th>`).join("")}</tr>${list.map(st=>`<tr><td><b>${esc(st.full_name)}</b><br><small class="mini">Roll ${st.roll_no||"-"}</small></td>${CO_SKILLS.map(sk=>{const cur=gMap[st.id+"|"+sk]||"";return `<td><select data-cc="${st.id}|${esc(sk)}" style="min-width:64px;padding:6px"><option value="">-</option>${["A+","A","B","C"].map(g=>`<option ${cur===g?"selected":""}>${g}</option>`).join("")}</select></td>`}).join("")}</tr>`).join("")}</table></div><button type="button" class="btn" id="cc_sv">Save co-curricular grades</button><div class="msg" id="cc_m"></div>`:'<p class="mini">No students in this class yet.</p>';
 el.innerHTML=`<div class="card"><h2>Co-curricular &amp; life-skills grading</h2><p class="mini">These grades appear automatically on each student's printable Progress Report Card.</p><div class="row2"><label>Class<select id="cc_cl">${clsAllowed.map(c=>`<option ${c===cl?"selected":""}>${esc(c)}</option>`).join("")}</select></label><label>Exam / Term<input id="cc_ex" value="${esc(ex)}" placeholder="e.g. Half Yearly / Annual"></label></div>${rowsHTML}</div>`;
 el.querySelector("#cc_cl").onchange=e=>{el.dataset.cl=e.target.value;pushSubRoute(el.dataset.cl,el.dataset.ex);cocurricularUI(el)};
 el.querySelector("#cc_ex").onchange=e=>{el.dataset.ex=e.target.value.trim()||"Half Yearly";pushSubRoute(el.dataset.cl,el.dataset.ex);cocurricularUI(el)};
 if(el.querySelector("#cc_sv"))el.querySelector("#cc_sv").onclick=async()=>{
  const exName=el.querySelector("#cc_ex").value.trim()||"Half Yearly",m=el.querySelector("#cc_m");
  const up=[...el.querySelectorAll("[data-cc]")].filter(s=>s.value).map(s=>{const[sid,sk]=s.dataset.cc.split("|");return{student_id:sid,exam:exName,skill:sk,grade:s.value,updated_by:me.full_name||"Teacher",updated_at:new Date().toISOString()}});
  if(!up.length){m.className="msg error";m.textContent="Select at least one grade first.";return}
  const{error}=await sb.from("cocurricular_grades").upsert(up,{onConflict:"student_id,exam,skill"});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:`Saved ${up.length} co-curricular grades.`;if(!error)toast("Saved");
 };
}

/* ---------- 14. Exam Room & Seating Plan Generator ---------- */
async function seatingUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const{data:saved}=await sb.from("exam_seating").select("*").order("created_at",{ascending:false});
 const rooms=saved||[];
 el.innerHTML=`<div class="card"><h2>Generate exam room seating plan</h2><p class="mini">Select two or more classes to interleave students cleanly across room seats.</p><div class="row2"><label>Exam name<input id="st_ex" placeholder="e.g. Half Yearly 2026"></label><label>Room / Hall name<input id="st_rm" placeholder="e.g. Hall A / Room 101"></label></div><label>Room capacity (number of seats)<input type="number" id="st_cap" value="24" min="2" max="200"></label><label>Classes in this room</label><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px">${CLASSES.filter(c=>students.some(s=>s.class_name===c)).map(c=>`<label style="display:inline-flex;align-items:center;gap:6px;margin:0;background:#f8fafc;padding:5px 10px;border-radius:8px;border:1px solid var(--line)"><input type="checkbox" class="st_cls" value="${esc(c)}"> ${esc(c)}</label>`).join("")||'<small class="mini">No classes with students yet.</small>'}</div><button type="button" class="btn" id="st_gen">Generate &amp; Save Room Plan</button><div class="msg" id="st_m"></div></div>
 <div class="card"><h2>Saved seating plans (${rooms.length})</h2>${rooms.length?rooms.map(r=>item(`${r.exam} · ${r.room_name}`,`${esc(r.class_names)} · ${(r.seats||[]).length} / ${r.capacity} seats`,"",`<button type="button" class="btn small" data-stpr="${r.id}">Print room sheet</button> <button type="button" class="btn small danger" data-stdel="${r.id}">Delete</button>`)).join(""):'<p class="mini">No seating plans generated yet.</p>'}</div>`;
 el.querySelector("#st_gen").onclick=async()=>{
  const ex=el.querySelector("#st_ex").value.trim(),rm=el.querySelector("#st_rm").value.trim(),cap=+el.querySelector("#st_cap").value||24,m=el.querySelector("#st_m");
  const clsSel=[...el.querySelectorAll(".st_cls:checked")].map(x=>x.value);
  if(!ex||!rm||!clsSel.length){m.className="msg error";m.textContent="Enter exam, room name, and select at least one class.";return}
  const queues=clsSel.map(c=>students.filter(s=>s.class_name===c).sort((a,b)=>(a.roll_no||999)-(b.roll_no||999)));
  const seats=[];let seatNo=1;
  while(seats.length<cap&&queues.some(q=>q.length)){for(const q of queues){if(q.length&&seats.length<cap){const s=q.shift();seats.push({seat:seatNo++,id:s.id,full_name:s.full_name,class_name:s.class_name,roll_no:s.roll_no,login_id:s.login_id})}}}
  if(!seats.length){m.className="msg error";m.textContent="No students found in selected classes.";return}
  const{error}=await sb.from("exam_seating").insert({exam:ex,room_name:rm,capacity:cap,class_names:clsSel.join(", "),seats});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:`Generated ${seats.length} seats in ${rm}.`;if(!error){toast("Seating plan saved");seatingUI(el)}
 };
 el.querySelectorAll("[data-stpr]").forEach(b=>b.onclick=()=>{const r=rooms.find(x=>String(x.id)===b.dataset.stpr);if(r)printDoc("seating",{rooms:[r],sigUrl:window.SCHOOL_SIG_URL})});
 el.querySelectorAll("[data-stdel]").forEach(b=>b.onclick=async()=>{await sb.from("exam_seating").delete().eq("id",b.dataset.stdel);seatingUI(el)});
}

/* ---------- 15. ID Card QR Code Scanner ---------- */
async function qrscanUI(el){
 let stream=null,timer=null;
 const stopCam=()=>{if(timer){clearInterval(timer);timer=null}if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}};
 el.innerHTML=`<div class="card"><h2>Scan Student ID QR Code</h2><p class="mini">Scan the QR code on the back of any Vedians ID card to mark attendance, verify gate pass, or check fees.</p><div style="position:relative;max-width:340px;margin:8px auto;border-radius:16px;overflow:hidden;background:#0f172a"><video id="qr_vid" playsinline muted style="width:100%;display:block;max-height:260px;object-fit:cover"></video></div><div style="display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:10px"><button type="button" class="btn small" id="qr_start">Start Camera Scan</button><button type="button" class="btn small ghost" id="qr_stop">Stop Camera</button></div><div class="row2"><input id="qr_man" placeholder="Or enter Login ID (e.g. vts4k9m2)"><button type="button" class="btn small ok" id="qr_find">Look up student</button></div><div class="msg" id="qr_m"></div><div id="qr_res"></div></div>`;
 const showResult=async raw=>{
  const code=String(raw||"").replace(/^VTS:/i,"").trim().toLowerCase(),m=el.querySelector("#qr_m"),box=el.querySelector("#qr_res");
  const p=ALLP.find(x=>(x.login_id||"").toLowerCase()===code||String(x.id).toLowerCase()===code);
  if(!p){m.className="msg error";m.textContent=`No person found for "${raw}".`;box.innerHTML="";return}
  m.className="msg ok";m.textContent="Matched: "+p.full_name;
  const[feR,gpR,atR]=await Promise.all([sb.from("fees").select("*").eq("student_id",p.id).eq("paid",false),sb.from("gate_passes").select("*").eq("student_id",p.id).eq("pickup_date",today()).in("status",["pending","approved"]),sb.from("attendance").select("*").eq("student_id",p.id).eq("on_date",today()).maybeSingle()]);
  const unpaid=feR.data||[],gps=gpR.data||[],att=atR.data;
  box.innerHTML=`<div class="card" style="margin-top:10px;background:#f8fafc"><h3>${esc(p.full_name)} <span class="badge">${esc(p.class_name||p.role)}</span></h3><p class="mini">Adm/Login: ${esc(p.admission_no||p.login_id)} · Roll ${esc(p.roll_no||"-")}${p.blood_group?" · Blood: "+esc(p.blood_group):""}</p><p><b>Today's attendance:</b> ${att?(att.present?'<span class="badge g">Present</span>':'<span class="badge r">Absent</span>'):'<span class="badge w">Not marked</span>'}<br><b>Unpaid fees:</b> ${unpaid.length} (₹${unpaid.reduce((s,x)=>s+Number(x.amount||0),0)})</p>${gps.map(g=>`<div class="alertbar"><div><b>Gate pass ${esc(g.status.toUpperCase())}</b>${g.pass_code?" · Code "+esc(g.pass_code):""}<br><small>${esc(g.person_name)} (${esc(g.person_relation)}) at ${esc(g.pickup_time)}</small></div><button type="button" class="btn small ok" data-qrgp="${g.id}">Mark Picked Up</button></div>`).join("")}<div style="display:flex;flex-wrap:wrap;gap:6px"><button type="button" class="btn small ok" id="qr_pres">Mark Present Today</button>${callWaBtns(p.phone,p.full_name)}</div></div>`;
  if(box.querySelector("#qr_pres"))box.querySelector("#qr_pres").onclick=async()=>{await sb.from("attendance").upsert({student_id:p.id,on_date:today(),present:true});logAudit("qr_attendance",p.full_name,"Present");toast("Marked present");showResult(code)};
  box.querySelectorAll("[data-qrgp]").forEach(b=>b.onclick=async()=>{await sb.from("gate_passes").update({status:"picked_up",reviewed_by:me.full_name||"Gate"}).eq("id",b.dataset.qrgp);logAudit("qr_gate_pickup",p.full_name);toast("Marked picked up");showResult(code)});
 };
 el.querySelector("#qr_find").onclick=()=>showResult(el.querySelector("#qr_man").value);
 el.querySelector("#qr_stop").onclick=stopCam;
 el.querySelector("#qr_start").onclick=async()=>{
  const m=el.querySelector("#qr_m"),vid=el.querySelector("#qr_vid");
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){m.className="msg error";m.textContent="Camera not supported here. Use manual Login ID lookup.";return}
  try{
   stopCam();m.className="msg";m.textContent="Starting camera…";
   stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});
   vid.srcObject=stream;await vid.play();
   let bd=null;if("BarcodeDetector" in window){try{bd=new window.BarcodeDetector({formats:["qr_code"]})}catch(e){}}
   if(!bd&&typeof window.jsQR!=="function"){await new Promise((res,rej)=>{const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.min.js";s.onload=res;s.onerror=rej;document.head.appendChild(s)}).catch(()=>{})}
   m.textContent="Point camera at the QR code on the ID card…";
   const cvs=document.createElement("canvas"),ctx2=cvs.getContext("2d");
   timer=setInterval(async()=>{
    if(!document.body.contains(vid)){stopCam();return}
    if(vid.readyState<2)return;
    try{
     if(bd){const res=await bd.detect(vid);if(res&&res.length){stopCam();showResult(res[0].rawValue);return}}
     else if(typeof window.jsQR==="function"){cvs.width=vid.videoWidth;cvs.height=vid.videoHeight;ctx2.drawImage(vid,0,0);const img=ctx2.getImageData(0,0,cvs.width,cvs.height);const qr=window.jsQR(img.data,img.width,img.height);if(qr&&qr.data){stopCam();showResult(qr.data);return}}
    }catch(e){}
   },350);
  }catch(e){m.className="msg error";m.textContent="Could not open camera ("+(e.message||"permission denied")+"). Use manual ID lookup below."}
 };
}

/* ---------- 16. School Maintenance / Issue Log ---------- */
async function maintenanceUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const res=await cachedFetch("maint",()=>sb.from("maintenance_issues").select("*").order("created_at",{ascending:false}));
 if(res.err&&!res.data){el.innerHTML=`<div class="msg error">${esc(res.err.message)}</div>`;return}
 const rows=res.data||[];
 const form=!res.offline?`<details class="addbox"><summary>+ Report a maintenance issue</summary><div class="card"><div class="row2"><label>Issue title<input id="mn_ti" placeholder="e.g. Fan not working"></label><label>Location<input id="mn_lc" placeholder="e.g. Class 4 / AC Hostel / Bus 1"></label></div><label>Priority<select id="mn_pr"><option>Normal</option><option>Urgent</option></select></label><label>Details<textarea id="mn_de" rows="2"></textarea></label><label>Photo (optional)<input type="file" id="mn_fl" accept="image/*"></label><button type="button" class="btn" id="mn_sv">Submit report</button> <button type="button" class="btn ghost" data-cancel="1">Cancel</button><div class="msg" id="mn_m"></div></div></details>`:"";
 const cards=rows.map(r=>{
  const bc=r.status==="fixed"?"g":r.status==="in_progress"?"w":"r";
  const img=r.photo_url?`<p><a href="${esc(r.photo_url)}" target="_blank" rel="noopener"><img src="${esc(r.photo_url)}" alt="" style="max-width:190px;border-radius:10px;border:1px solid var(--line)"></a></p>`:"";
  const act=mgr&&!res.offline?`<input id="mn_an_${r.id}" value="${esc(r.admin_note||"")}" placeholder="Admin note / technician update" style="margin:6px 0"><div style="display:flex;flex-wrap:wrap;gap:6px"><button type="button" class="btn small ghost" data-mnst="in_progress:${r.id}">In Progress</button><button type="button" class="btn small ok" data-mnst="fixed:${r.id}">Mark Fixed</button>${admin?`<button type="button" class="btn small danger" data-mndel="${r.id}">Delete</button>`:""}</div>`:(r.admin_note?`<div class="replybox"><b>Office update:</b> ${esc(r.admin_note)}</div>`:"");
  return item(`${r.title} · ${r.location}`,`${fmt(r.created_at)} · Priority: <b>${esc(r.priority)}</b> · Reported by ${esc(r.reported_by||"Staff")} · <span class="badge ${bc}">${esc(r.status.replace("_"," ").toUpperCase())}</span>`,r.details||"",img+act);
 }).join("")||'<p class="mini">No maintenance issues reported.</p>';
 el.innerHTML=(res.offline&&res.ts?offlineBar(res.ts):"")+form+`<div class="list">${cards}</div>`;
 if(el.querySelector("#mn_sv"))el.querySelector("#mn_sv").onclick=async()=>{
  const m=el.querySelector("#mn_m"),ti=el.querySelector("#mn_ti").value.trim(),lc=el.querySelector("#mn_lc").value.trim(),pr=el.querySelector("#mn_pr").value,de=el.querySelector("#mn_de").value.trim()||null,fl=el.querySelector("#mn_fl").files[0];
  if(!ti||!lc){m.className="msg error";m.textContent="Enter issue title and location.";return}
  let pUrl=null;m.className="msg";m.textContent="Saving…";
  if(fl){try{const blob=await shrink(fl,1100),path=`maint/${Date.now()}.jpg`,up=await sb.storage.from("erp_files").upload(path,blob,{upsert:true,contentType:"image/jpeg"});if(up.error)throw up.error;pUrl=sb.storage.from("erp_files").getPublicUrl(path).data.publicUrl}catch(e){m.className="msg error";m.textContent="Upload failed: "+(e.message||"Error");return}}
  const{error}=await sb.from("maintenance_issues").insert({title:ti,location:lc,priority:pr,details:de,photo_url:pUrl,reported_by:me.full_name||"Staff"});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Issue logged.";if(!error){toast("Issue logged");maintenanceUI(el)}
 };
 el.querySelectorAll("[data-mnst]").forEach(b=>b.onclick=async()=>{
  const[st,id]=b.dataset.mnst.split(":"),nt=(el.querySelector("#mn_an_"+id)?.value||"").trim()||null;
  await sb.from("maintenance_issues").update({status:st,admin_note:nt,updated_at:new Date().toISOString()}).eq("id",id);
  logAudit("maintenance_"+st,`issue#${id}`,nt||"");toast("Updated");maintenanceUI(el);
 });
 el.querySelectorAll("[data-mndel]").forEach(b=>b.onclick=async()=>{await sb.from("maintenance_issues").delete().eq("id",b.dataset.mndel);maintenanceUI(el)});
}

/* ---------- 17. Activity / Audit Log (Principal / Developer) ---------- */
async function auditUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const{data,error}=await sb.from("audit_logs").select("*").order("created_at",{ascending:false}).limit(150);
 if(error){el.innerHTML=`<div class="msg error">${esc(error.message)}</div>`;return}
 const rows=data||[];
 el.innerHTML=`<div class="card"><h2>Activity &amp; Audit Log</h2><p class="mini">Tamper-evident record of critical changes (fees marked paid, certificates printed, class promotions, deletions, and role updates).</p><p><button type="button" class="btn small ghost" id="au_exp">Export Audit JSON</button></p>${rows.length?`<div style="overflow-x:auto"><table><tr><th>When</th><th>User</th><th>Action</th><th>Target / Details</th></tr>${rows.map(r=>`<tr><td style="white-space:nowrap">${new Date(r.created_at).toLocaleString("en-IN",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}</td><td><b>${esc(r.actor_name)}</b><br><small class="mini">${esc(r.actor_role)}</small></td><td><span class="badge">${esc(r.action)}</span></td><td><b>${esc(r.target||"")}</b>${r.details?`<br><small class="mini">${esc(r.details)}</small>`:""}</td></tr>`).join("")}</table></div>`:'<p class="mini">No audit entries recorded yet.</p>'}</div>`;
 el.querySelector("#au_exp").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([JSON.stringify(rows,null,1)],{type:"application/json"}));a.download=`audit-logs-${today()}.json`;a.click()};
}

/* ---------- 18. Auto-Written Report Card Narrative Helper ---------- */
function generateStudentRemark(student,examName,rows,allRes,attRows,ccRows){
 const fn=(student?.full_name||"The student").split(" ")[0];
 const m=rows.reduce((s,r)=>s+Number(r.marks||0),0),M=rows.reduce((s,r)=>s+Number(r.max_marks||0),0),pct=M?(m/M*100):0;
 const sorted=rows.slice().sort((a,b)=>(b.marks/(b.max_marks||1))-(a.marks/(a.max_marks||1)));
 const best=sorted[0],low=sorted[sorted.length-1],lowPct=low&&low.max_marks?(low.marks/low.max_marks*100):100;
 const attPres=(attRows||[]).filter(a=>a.present).length,attPct=(attRows||[]).length?Math.round((attPres/attRows.length)*100):null;
 const byEx={};(allRes||[]).filter(r=>r.student_id===student?.id).forEach(r=>(byEx[r.exam]??=[]).push(r));
 const exList=Object.entries(byEx).map(([ex,a])=>{const sm=a.reduce((s,x)=>s+x.marks,0),sM=a.reduce((s,x)=>s+x.max_marks,0);return{ex,pct:sM?(sm/sM*100):0}});
 const idx=exList.findIndex(x=>x.ex===examName),prev=idx>0?exList[idx-1]:null,diff=prev?(pct-prev.pct):null;
 const parts=[];
 if(pct>=90)parts.push(`${fn} has shown outstanding academic performance (${pct.toFixed(1)}%)`);
 else if(pct>=75)parts.push(`${fn} has performed very well in ${examName} (${pct.toFixed(1)}%)`);
 else if(pct>=60)parts.push(`${fn} has shown steady effort (${pct.toFixed(1)}%)`);
 else parts.push(`${fn} needs consistent daily revision and extra practice (${pct.toFixed(1)}%)`);
 if(diff!==null&&diff>=5)parts.push(`with a strong improvement of +${diff.toFixed(1)}% over ${prev.ex}`);
 else if(diff!==null&&diff<=-5)parts.push(`though marks dipped by ${Math.abs(diff).toFixed(1)}% compared to ${prev.ex}`);
 const line1=parts.join(", ")+".";
 const extras=[];
 if(best&&sorted.length>1)extras.push(`Strongest in ${best.subject}`);
 if(low&&sorted.length>1&&lowPct<60)extras.push(`can focus more on ${low.subject}`);
 if(attPct!==null)extras.push(attPct>=90?`excellent attendance (${attPct}%)`:attPct<75?`attendance needs improvement (${attPct}%)`:`regular attendance (${attPct}%)`);
 const topCC=(ccRows||[]).filter(c=>c.grade==="A+"||c.grade==="A").map(c=>c.skill).slice(0,2);
 if(topCC.length)extras.push(`appreciated in ${topCC.join(" & ")}`);
 return line1+(extras.length?" "+extras.join("; ")+".":"");
}

/* ---------- 19. Parent Monthly Summary Digest Card ---------- */
async function digestUI(el){
 const now=new Date(),ym=el.dataset.ym||`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}`;
 el.dataset.ym=ym;el.innerHTML='<p class="mini">Loading…</p>';
 const[atR,cwR,bdR,rsR]=await Promise.all([
  cachedFetch("dg_att_"+ym,()=>sb.from("attendance").select("on_date,present").gte("on_date",ym+"-01").lte("on_date",ym+"-31")),
  cachedFetch("dg_cw",()=>sb.from("classwork_done").select("done_at")),
  cachedFetch("dg_bd",()=>sb.from("student_badges").select("title,created_at")),
  cachedFetch("dg_rs",()=>sb.from("results").select("exam,subject,marks,max_marks"))
 ]);
 const at=atR.data||[],pres=at.filter(x=>x.present).length,attPct=at.length?Math.round((pres/at.length)*100):null;
 const hwMonth=(cwR.data||[]).filter(d=>String(d.done_at||"").startsWith(ym)).length;
 const bdMonth=(bdR.data||[]).filter(b=>String(b.created_at||"").startsWith(ym));
 const rs=rsR.data||[],bestSub=rs.length?rs.slice().sort((a,b)=>(b.marks/(b.max_marks||1))-(a.marks/(a.max_marks||1)))[0]:null;
 const mLabel=new Date(ym+"-01").toLocaleDateString("en-IN",{month:"long",year:"numeric"});
 const shareTxt=`${me.full_name} (${me.class_name||"Vedic Techno School"}) — ${mLabel} Summary:\n• Attendance: ${attPct===null?"Not marked":attPct+"% ("+pres+"/"+at.length+" days)"}\n• Homework Completed: ${hwMonth}\n• Star Badges This Month: ${bdMonth.length}\n${bestSub?`• Top Subject: ${bestSub.subject} (${bestSub.marks}/${bestSub.max_marks})\n`:""}Powered by Vedians App — Vedic Techno School`;
 el.innerHTML=(atR.offline&&atR.ts?offlineBar(atR.ts):"")
  +`<div class="card"><label style="margin-top:0">Select month<input type="month" id="dg_ym" value="${esc(ym)}"></label></div>
  <div class="hero" style="text-align:center">
   <span class="badge" style="background:rgba(255,255,255,.18);color:#fff;margin-bottom:8px">${esc(mLabel)} Summary</span>
   <h1 style="margin:0 0 4px">${esc(me.full_name)}</h1>
   <p>${esc(me.class_name||"Vedic Techno School")}</p>
   <div class="fee-kpis" style="margin-top:16px">
    <div class="fee-kpi"><b>${attPct===null?"—":attPct+"%"}</b><small>Attendance (${pres}/${at.length})</small></div>
    <div class="fee-kpi"><b>${hwMonth}</b><small>Homework Done</small></div>
    <div class="fee-kpi"><b>${bdMonth.length}</b><small>Badges This Month</small></div>
    <div class="fee-kpi"><b>${bestSub?esc(bestSub.subject.slice(0,10)):"—"}</b><small>${bestSub?`${bestSub.marks}/${bestSub.max_marks} Top Score`:"No exams yet"}</small></div>
   </div>
   <div style="margin-top:14px">${shareBtn(`${me.full_name} - ${mLabel} Summary`,shareTxt)}</div>
  </div>`;
 el.querySelector("#dg_ym").onchange=e=>{el.dataset.ym=e.target.value||ym;digestUI(el)};
}

/* ---------- 20. Principal Early-Warning Radar ---------- */
async function radarUI(el){
 el.innerHTML='<p class="mini">Scanning attendance, marks, and overdue fees…</p>';
 const since30=new Date(Date.now()-30*864e5).toISOString().slice(0,10),td=today();
 const[atR,rsR,feR]=await Promise.all([
  sb.from("attendance").select("student_id,on_date,present").gte("on_date",since30).order("on_date",{ascending:false}),
  sb.from("results").select("student_id,exam,marks,max_marks"),
  sb.from("fees").select("student_id,amount,due_date,paid").eq("paid",false)
 ]);
 const atBy={},rsBy={},feBy={};
 (atR.data||[]).forEach(a=>(atBy[a.student_id]??=[]).push(a));
 (rsR.data||[]).forEach(r=>(rsBy[r.student_id]??=[]).push(r));
 (feR.data||[]).forEach(f=>(feBy[f.student_id]??=[]).push(f));
 const alerts=[];
 students.forEach(s=>{
  const flags=[],at=atBy[s.id]||[];let sev=0;
  let streak=0;for(const a of at){if(!a.present)streak++;else break}
  const ap=at.length?Math.round((at.filter(x=>x.present).length/at.length)*100):100;
  if(streak>=3){flags.push(`${streak} consecutive absent days`);sev+=2}
  else if(at.length>=6&&ap<75){flags.push(`Low 30-day attendance (${ap}%)`);sev+=1}
  const exMap=new Map();(rsBy[s.id]||[]).forEach(r=>{const c=exMap.get(r.exam)||{m:0,M:0};c.m+=r.marks;c.M+=r.max_marks;exMap.set(r.exam,c)});
  const pts=[...exMap.entries()].map(([ex,v])=>({ex,pct:v.M?(v.m/v.M*100):0}));
  if(pts.length>=2){const d=pts[pts.length-1].pct-pts[pts.length-2].pct;if(d<=-15){flags.push(`Score dropped ${Math.abs(d).toFixed(0)}% (${pts[pts.length-2].ex} → ${pts[pts.length-1].ex})`);sev+=2}}
  const ov=(feBy[s.id]||[]).filter(f=>f.due_date&&f.due_date<td);
  if(ov.length>=2||(ov.reduce((sm,f)=>sm+Number(f.amount||0),0)>=5000)){flags.push(`${ov.length} overdue fees (₹${ov.reduce((sm,f)=>sm+Number(f.amount||0),0).toLocaleString("en-IN")})`);sev+=1}
  if(flags.length)alerts.push({s,flags,sev});
 });
 alerts.sort((a,b)=>b.sev-a.sev);
 el.innerHTML=`<div class="card"><h2>Early-Warning Radar (${alerts.length})</h2><p class="mini">Automatically spots 3+ consecutive absences, &lt;75% attendance, 15%+ score drops, or multiple overdue fees.</p>${alerts.length?alerts.map(a=>{const wmsg=`Namaste from Vedic Techno School. Regarding ${a.s.full_name} (${a.s.class_name||""}): ${a.flags.join(", ")}. Kindly contact the school.`;return item(`${a.s.full_name} · ${a.s.class_name||""}`,`<span class="badge ${a.sev>=2?"r":"w"}">${a.sev>=2?"URGENT":"WATCH"}</span>`,a.flags.join(" · "),`<div style="display:flex;flex-wrap:wrap;gap:6px">${callWaBtns(a.s.phone,a.s.full_name,wmsg)}</div>`)}).join(""):'<p class="mini okc">Great news — no at-risk alerts detected right now!</p>'}</div>`;
}

/* ---------- 21. Question Paper & Exam Readiness Tracker (Staff Only) ---------- */
async function papersUI(el){
 el.innerHTML='<p class="mini">Loading…</p>';
 const clsAllowed=mgr?CLASSES:myCls;
 const[exR,ppR]=await Promise.all([sb.from("exam_schedule").select("*").order("exam_date"),sb.from("exam_papers").select("*").order("updated_at",{ascending:false})]);
 const exNames=[...new Set([...(exR.data||[]).map(x=>x.exam),...(ppR.data||[]).map(x=>x.exam)])];
 const curEx=el.dataset.ex||exNames[0]||"Half Yearly";el.dataset.ex=curEx;
 const papers=(ppR.data||[]).filter(p=>p.exam===curEx&&(mgr||clsAllowed.includes(p.class_name)));
 const readyCnt=papers.filter(p=>p.status==="Checked"||p.status==="Printed").length,pct=papers.length?Math.round((readyCnt/papers.length)*100):0;
 const addForm=clsAllowed.length?`<details class="addbox"><summary>+ Add / Submit Question Paper</summary><div class="card"><div class="row2"><label>Exam name<input id="qp_ex" value="${esc(curEx)}"></label><label>Class<select id="qp_cl">${clsAllowed.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label></div><div class="row2"><label>Subject<input id="qp_sj" placeholder="e.g. English"></label><label>Status<select id="qp_st"><option>Submitted</option><option>Pending</option>${mgr?'<option>Checked</option><option>Printed</option>':""}</select></label></div><label>Upload question paper PDF / photo (optional, staff-only)<input type="file" id="qp_fl" accept=".pdf,image/*"></label><label>Note (e.g. 80 marks, 2 pages)<input id="qp_nt"></label><button type="button" class="btn" id="qp_sv">Save paper status</button> <button type="button" class="btn ghost" data-cancel="1">Cancel</button><div class="msg" id="qp_m"></div></div></details>`:"";
 const cards=papers.map(p=>{
  const bc=p.status==="Printed"?"g":p.status==="Checked"?"":"w";
  const lnk=p.paper_url?`<a class="btn small ghost" href="${esc(p.paper_url)}" target="_blank" rel="noopener">Open File ↗</a> `:"";
  const mBtns=mgr?`<button type="button" class="btn small ghost" data-qpst="Checked:${p.id}">Mark Checked</button><button type="button" class="btn small ok" data-qpst="Printed:${p.id}">Mark Printed</button>`:(p.status==="Pending"?`<button type="button" class="btn small ok" data-qpst="Submitted:${p.id}">Mark Submitted</button>`:"");
  const delB=(mgr||p.teacher_id===me.id)?`<button type="button" class="btn small danger" data-qpdel="${p.id}">Delete</button>`:"";
  return item(`${p.class_name} · ${p.subject}`,`${esc(p.exam)} · ${esc(p.teacher_name||"Teacher")} · <span class="badge ${bc}">${esc(p.status)}</span>`,p.note||"",`<div style="display:flex;flex-wrap:wrap;gap:4px">${lnk}${mBtns}${delB}</div>`);
 }).join("")||'<p class="mini">No question papers tracked for this exam yet.</p>';
 el.innerHTML=`<div class="card"><h2>Exam Paper Readiness (${readyCnt}/${papers.length})</h2><div class="att-bar ${pct>=80?"high":pct>=40?"mid":"low"}" style="margin:8px 0"><span style="width:${pct}%"></span></div><label>Filter Exam<input id="qp_filt" list="qp_exl" value="${esc(curEx)}"><datalist id="qp_exl">${exNames.map(n=>`<option value="${esc(n)}">`).join("")}</datalist></label></div>${addForm}<div class="list">${cards}</div>`;
 el.querySelector("#qp_filt").onchange=e=>{el.dataset.ex=e.target.value.trim()||curEx;papersUI(el)};
 if(el.querySelector("#qp_sv"))el.querySelector("#qp_sv").onclick=async()=>{
  const m=el.querySelector("#qp_m"),ex=el.querySelector("#qp_ex").value.trim(),cl=el.querySelector("#qp_cl").value,sj=el.querySelector("#qp_sj").value.trim(),st=el.querySelector("#qp_st").value,nt=el.querySelector("#qp_nt").value.trim()||null,fl=el.querySelector("#qp_fl").files[0];
  if(!ex||!sj){m.className="msg error";m.textContent="Enter exam and subject.";return}
  let pUrl=null;m.className="msg";m.textContent="Saving…";
  if(fl){try{const isImg=fl.type.startsWith("image/"),blob=isImg?await shrink(fl,1200):fl,ext=isImg?"jpg":"pdf",path=`exam_papers/${Date.now()}_${Math.random().toString(36).slice(2,6)}.${ext}`,up=await sb.storage.from("erp_files").upload(path,blob,{upsert:true,contentType:isImg?"image/jpeg":(fl.type||"application/pdf")});if(up.error)throw up.error;pUrl=sb.storage.from("erp_files").getPublicUrl(path).data.publicUrl}catch(e){m.className="msg error";m.textContent="Upload failed: "+(e.message||"Error");return}}
  const row={exam:ex,class_name:cl,subject:sj,status:st,note:nt,teacher_name:me.full_name||"Teacher",updated_at:new Date().toISOString()};if(pUrl)row.paper_url=pUrl;
  const{error}=await sb.from("exam_papers").upsert(row,{onConflict:"exam,class_name,subject"});
  m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Saved.";if(!error){el.dataset.ex=ex;toast("Saved");papersUI(el)}
 };
 el.querySelectorAll("[data-qpst]").forEach(b=>b.onclick=async()=>{const[st,id]=b.dataset.qpst.split(":");await sb.from("exam_papers").update({status:st,updated_at:new Date().toISOString()}).eq("id",id);toast("Status: "+st);papersUI(el)});
 el.querySelectorAll("[data-qpdel]").forEach(b=>b.onclick=async()=>{await sb.from("exam_papers").delete().eq("id",b.dataset.qpdel);papersUI(el)});
}

/* ---------- 22. Student Annual Memory & Achievement Timeline ---------- */
async function timelineUI(el){
 const stuList=staff?students.filter(s=>mgr||myCls.includes(s.class_name)).sort((a,b)=>a.full_name.localeCompare(b.full_name)):[me];
 if(!stuList.length){el.innerHTML='<div class="card"><p class="mini">No students available yet.</p></div>';return}
 const sid=el.dataset.sid&&stuList.some(s=>s.id===el.dataset.sid)?el.dataset.sid:stuList[0].id;el.dataset.sid=sid;
 const st=stuList.find(s=>s.id===sid)||me;
 el.innerHTML='<p class="mini">Loading timeline…</p>';
 const[bdR,tpR,rsR,ccR,glR]=await Promise.all([
  sb.from("student_badges").select("*").eq("student_id",st.id),
  sb.from("toppers").select("*").eq("student_id",st.id),
  sb.from("results").select("*").eq("student_id",st.id),
  sb.from("cocurricular_grades").select("*").eq("student_id",st.id),
  sb.from("gallery_photos").select("*").order("created_at",{ascending:false}).limit(6)
 ]);
 const events=[];
 (bdR.data||[]).forEach(b=>events.push({d:b.created_at||today(),ic:"⭐",t:b.title,sub:`Star Badge${b.awarded_by?" · By "+b.awarded_by:""}`,body:b.reason||""}));
 (tpR.data||[]).forEach(t=>events.push({d:today(),ic:["🥇","🥈","🥉"][t.rank-1]||"🏆",t:`Rank #${t.rank} Topper (${t.class_name})`,sub:`${t.exam||"Exam"} · ${t.percentage}%`,body:"Top rank achiever"}));
 const byEx={};(rsR.data||[]).forEach(r=>(byEx[r.exam]??=[]).push(r));
 Object.entries(byEx).forEach(([ex,a])=>{const m=a.reduce((s,x)=>s+x.marks,0),M=a.reduce((s,x)=>s+x.max_marks,0),p=M?(m/M*100).toFixed(1):0;events.push({d:a[0].created_at||today(),ic:"📊",t:`${ex}: ${p}% (Grade ${gradeOf(+p)})`,sub:`${a.length} subjects · ${m}/${M}`,body:""})});
 const topCC=(ccR.data||[]).filter(c=>c.grade==="A+"||c.grade==="A");
 if(topCC.length)events.push({d:topCC[0].updated_at||today(),ic:"🎨",t:"Co-Curricular Excellence",sub:topCC.map(c=>`${c.skill} (${c.grade})`).join(" · "),body:""});
 events.sort((a,b)=>String(b.d).localeCompare(String(a.d)));
 const picker=staff?`<div class="card"><label style="margin-top:0">Student<select id="tm_stu">${stuList.map(s=>`<option value="${esc(s.id)}" ${s.id===sid?"selected":""}>${esc(s.full_name)} (${esc(s.class_name||"?")})</option>`).join("")}</select></label></div>`:"";
 const photos=(glR.data||[]).length?`<div class="card"><h3>Campus Memories</h3><div class="gal-grid">${(glR.data||[]).map(p=>`<div class="gal-card"><img src="${esc(p.image_url)}" alt="${esc(p.caption||"")}"><div class="gal-meta">${p.caption?`<span>${esc(p.caption)}</span>`:""}${shareBtn(p.caption||"Vedic Techno School Memory","",p.image_url)}</div></div>`).join("")}</div></div>`:"";
 el.innerHTML=picker+`<div class="card" id="tm_box"><h2>${esc(st.full_name)}'s Achievement Timeline</h2><p class="mini">${esc(st.class_name||"Vedic Techno School")}${st.admission_no?" · Adm. ID "+esc(st.admission_no):""}</p><p><button type="button" class="btn small ghost" data-print="tm_box">Print Memory Book</button></p>${events.length?events.map(e=>item(`${e.ic} ${e.t}`,`${fmt(e.d)} · ${esc(e.sub)}`,e.body)).join(""):'<p class="mini">Badges, topper medals, and exam milestones will appear here automatically.</p>'}</div>`+photos;
 if(el.querySelector("#tm_stu"))el.querySelector("#tm_stu").onchange=e=>{el.dataset.sid=e.target.value;pushSubRoute(el.dataset.sid);timelineUI(el)};
}

/* ---------- 23. Smart Timetable Maker & Weekly Timetable Grid ---------- */
function defaultTTConfig(){
 return{
  days:[...DAYS],
  periodsPerDay:7,
  startTime:"09:00",
  periodMins:40,
  lunchAfter:4,
  lunchMins:25,
  gamesPerWeek:2,
  gamesLabel:"Games & Sports",
  gamesTeacher:"Sports Coach",
  freePerWeek:1,
  freeLabel:"Free / Library",
  fillRestWithFree:true,
  preferCoreMorning:true,
  matrix:[]
 };
}
function loadTTConfig(){
 try{const r=localStorage.getItem("vts-tt-maker-v1");if(r){const p=JSON.parse(r);return{...defaultTTConfig(),...p,days:Array.isArray(p.days)&&p.days.length?p.days:[...DAYS],matrix:Array.isArray(p.matrix)?p.matrix:[]}}}catch(e){}
 return defaultTTConfig();
}
function saveTTConfig(cfg){try{localStorage.setItem("vts-tt-maker-v1",JSON.stringify(cfg))}catch(e){}}
function computePeriodTimes(cfg){
 const toMin=t=>{const[h,m]=String(t||"09:00").split(":").map(Number);return (isNaN(h)?9:h)*60+(isNaN(m)?0:m)};
 const fmtM=m=>{const hh=Math.floor(m/60)%24,mm=m%60;return String(hh).padStart(2,"0")+":"+String(mm).padStart(2,"0")};
 let cur=toMin(cfg.startTime);const pLen=Math.max(20,Math.min(90,+cfg.periodMins||40)),lAfter=+cfg.lunchAfter||0,lLen=Math.max(0,+cfg.lunchMins||0);
 const out=[];
 for(let p=1;p<=cfg.periodsPerDay;p++){
  const st=fmtM(cur),en=fmtM(cur+pLen);
  out.push({period:p,time:`${st}-${en}`});
  cur+=pLen;
  if(lAfter>0&&p===lAfter&&lLen>0)cur+=lLen;
 }
 return out;
}
function isCoreMorningSubj(s){return/math|science|phys|chem|bio|english|grammar|hindi|odia|sanskrit|social|sst|history|geog|econ/i.test(String(s||""))}
function ttCellKind(subj){
 const s=String(subj||"").toLowerCase();
 if(/game|sport|pt\b|p\.t\.|yoga|play|drill|physical/.test(s))return"games";
 if(/free|library|reading|study|activity|club|hobby|value/.test(s))return"free";
 return"acad";
}
function findTeacherMatch(nameOrId){
 const q=String(nameOrId||"").trim().toLowerCase();
 if(!q)return null;
 return ALLP.find(p=>p.role==="teacher"&&((p.login_id||"").toLowerCase()===q||(p.full_name||"").trim().toLowerCase()===q))||
  ALLP.find(p=>p.role==="teacher"&&(p.full_name||"").toLowerCase().includes(q))||null;
}
function generateSmartTimetable(cfg){
 const days=cfg.days.length?cfg.days:[...DAYS];
 const P=Math.max(4,Math.min(10,+cfg.periodsPerDay||7));
 const times=computePeriodTimes({...cfg,periodsPerDay:P});
 const timeByP=Object.fromEntries(times.map(x=>[x.period,x.time]));
 const classes=[...new Set(cfg.matrix.map(r=>r.class_name).filter(Boolean))].sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b));
 if(!classes.length)return{rows:[],unplaced:[],classes:[],times,stats:{totalSlots:0,academic:0,games:0,free:0,teachers:0}};

 const grid={};classes.forEach(c=>{grid[c]={};days.forEach(d=>{grid[c][d]={}})});
 const teacherBusy={}; // "day|period" -> Set(tKey)
 const tKeyOf=(tid,tname)=>tid?("id:"+tid):(tname?"name:"+tname.trim().toLowerCase():"");
 const isBusy=(d,p,tk)=>tk&&teacherBusy[d+"|"+p]?.has(tk);
 const setBusy=(d,p,tk)=>{if(!tk)return;(teacherBusy[d+"|"+p]??=new Set()).add(tk)};
 const clrBusy=(d,p,tk)=>{if(tk&&teacherBusy[d+"|"+p])teacherBusy[d+"|"+p].delete(tk)};

 const tLoad={};
 cfg.matrix.forEach(m=>{const tk=tKeyOf(m.teacher_id,m.teacher_name);if(tk)tLoad[tk]=(tLoad[tk]||0)+Math.max(1,+m.periods||1)});
 const demands=[];
 cfg.matrix.forEach(m=>{
  const cnt=Math.max(1,+m.periods||1),tk=tKeyOf(m.teacher_id,m.teacher_name);
  for(let i=0;i<cnt;i++)demands.push({class_name:m.class_name,subject:m.subject.trim(),teacher:m.teacher_name.trim(),teacher_id:m.teacher_id||null,tk,need:cnt,load:tLoad[tk]||0,core:isCoreMorningSubj(m.subject)});
 });
 // Place most constrained teachers and highest-frequency subjects first
 demands.sort((a,b)=>b.load-a.load||b.need-a.need||a.class_name.localeCompare(b.class_name));

 const scoreSlot=(cls,d,p,subj,tk,core)=>{
  let sc=Math.random()*0.4;
  const dayMap=grid[cls][d];
  let sameToday=0;
  for(let k=1;k<=P;k++){if(dayMap[k]&&dayMap[k].subject.toLowerCase()===subj.toLowerCase())sameToday++}
  sc-=sameToday*120;
  if((dayMap[p-1]&&dayMap[p-1].subject.toLowerCase()===subj.toLowerCase())||(dayMap[p+1]&&dayMap[p+1].subject.toLowerCase()===subj.toLowerCase()))sc-=260;
  if(cfg.preferCoreMorning){
   const split=(+cfg.lunchAfter>0&&+cfg.lunchAfter<P)?+cfg.lunchAfter:Math.ceil(P/2);
   if(core&&p<=split)sc+=18-(p*1.5);
   if(!core&&p>split)sc+=8;
  }
  if(p===1&&core)sc+=5;
  // Teacher daily fatigue & consecutive period check
  if(tk){
   let tdCnt=0,consec=0;
   for(let k=1;k<=P;k++){if(isBusy(d,k,tk))tdCnt++}
   if(isBusy(d,p-1,tk))consec++;if(isBusy(d,p+1,tk))consec++;
   sc-=tdCnt*4;sc-=consec*6;
  }
  return sc;
 };

 const unplaced=[];
 for(const item of demands){
  let best=null,bestSc=-1e9;
  for(const d of days){
   for(let p=1;p<=P;p++){
    if(grid[item.class_name][d][p])continue;
    if(isBusy(d,p,item.tk))continue;
    const sc=scoreSlot(item.class_name,d,p,item.subject,item.tk,item.core);
    if(sc>bestSc){bestSc=sc;best={d,p}}
   }
  }
  if(!best){
   // 1-hop slot swap repair inside the same class
   let repaired=false;
   outer:for(const d2 of days){
    for(let p2=1;p2<=P;p2++){
     const cur=grid[item.class_name][d2][p2];
     if(!cur||cur.kind!=="acad")continue;
     if(isBusy(d2,p2,item.tk))continue;
     for(const d3 of days){
      for(let p3=1;p3<=P;p3++){
       if(grid[item.class_name][d3][p3])continue;
       if(isBusy(d3,p3,cur.tk))continue;
       clrBusy(d2,p2,cur.tk);
       grid[item.class_name][d3][p3]=cur;
       setBusy(d3,p3,cur.tk);
       best={d:d2,p:p2};
       repaired=true;
       break outer;
      }
     }
    }
   }
   if(!repaired){unplaced.push(item);continue}
  }
  grid[item.class_name][best.d][best.p]={class_name:item.class_name,day:best.d,period:best.p,time:timeByP[best.p],subject:item.subject,teacher:item.teacher,teacher_id:item.teacher_id,tk:item.tk,kind:"acad"};
  setBusy(best.d,best.p,item.tk);
 }

 // Place Games / Sports periods (spread across days, preferring later periods)
 const gWant=Math.max(0,+cfg.gamesPerWeek||0),gSubj=(cfg.gamesLabel||"Games & Sports").trim(),gTeach=(cfg.gamesTeacher||"Sports Coach").trim(),gMatch=findTeacherMatch(gTeach),gTk=tKeyOf(gMatch?.id,gTeach);
 let gPlaced=0;
 if(gWant>0){
  classes.forEach((cls,ci)=>{
   let left=gWant;
   const prefDays=days.slice().sort((_,__)=>Math.random()-0.5);
   // First pass: max 1 games period per day, afternoon preferred, check coach availability
   for(const d of prefDays){
    if(left<=0)break;
    const hasG=Object.values(grid[cls][d]).some(x=>x.kind==="games");
    if(hasG)continue;
    let bestP=null,bestS=-1e9;
    for(let p=P;p>=1;p--){
     if(grid[cls][d][p])continue;
     let sc=p*8+(p>1?15:0)-((isBusy(d,p,gTk))?80:0);
     if(sc>bestS){bestS=sc;bestP=p}
    }
    if(bestP!==null){
     grid[cls][d][bestP]={class_name:cls,day:d,period:bestP,time:timeByP[bestP],subject:gSubj,teacher:gMatch?.full_name||gTeach,teacher_id:null,tk:gTk,kind:"games"};
     setBusy(d,bestP,gTk);left--;gPlaced++;
    }
   }
   // Second pass if more needed
   for(const d of days){
    for(let p=P;p>=1&&left>0;p--){
     if(!grid[cls][d][p]){
      grid[cls][d][p]={class_name:cls,day:d,period:p,time:timeByP[p],subject:gSubj,teacher:gMatch?.full_name||gTeach,teacher_id:null,tk:gTk,kind:"games"};
      left--;gPlaced++;
     }
    }
   }
  });
 }

 // Place Free / Library periods (+ fill remaining slots if enabled)
 const fSubj=(cfg.freeLabel||"Free / Library").trim();
 let fPlaced=0;
 classes.forEach(cls=>{
  const ctRow=cfg.matrix.find(m=>m.class_name===cls);
  const mentorName=(cfg.ctByClass&&cfg.ctByClass[cls])||ctRow?.teacher_name||"Duty Teacher";
  let emptyList=[];
  days.forEach(d=>{for(let p=1;p<=P;p++)if(!grid[cls][d][p])emptyList.push({d,p})});
  const targetF=cfg.fillRestWithFree?emptyList.length:Math.min(emptyList.length,Math.max(0,+cfg.freePerWeek||0));
  // Prefer later slots / distinct days first
  emptyList.sort((a,b)=>{
   const fa=Object.values(grid[cls][a.d]).filter(x=>x.kind==="free").length;
   const fb=Object.values(grid[cls][b.d]).filter(x=>x.kind==="free").length;
   return fa-fb||b.p-a.p;
  });
  for(let i=0;i<targetF;i++){
   const {d,p}=emptyList[i];
   grid[cls][d][p]={class_name:cls,day:d,period:p,time:timeByP[p],subject:fSubj,teacher:mentorName,teacher_id:null,tk:"",kind:"free"};
   fPlaced++;
  }
 });

 const rows=[];
 classes.forEach(c=>days.forEach(d=>{for(let p=1;p<=P;p++){if(grid[c][d][p])rows.push(grid[c][d][p])}}));
 return{
  rows,unplaced,classes,times,
  stats:{
   totalSlots:classes.length*days.length*P,
   academic:rows.filter(r=>r.kind==="acad").length,
   games:gPlaced,
   free:fPlaced,
   teachers:new Set(rows.map(r=>r.teacher).filter(Boolean)).size
  }
 };
}

function renderTTGridHTML(list,clsName,opts={}){
 const days=DAYS.filter(d=>list.some(r=>r.day===d));
 const useDays=days.length?days:DAYS;
 const maxP=Math.max(1,...list.map(r=>+r.period||1));
 const timeMap={};
 list.forEach(r=>{if(r.period&&r.time&&!timeMap[r.period])timeMap[r.period]=r.time});
 const todayName=DAYS[(new Date().getDay()+6)%7]||"";
 const lunchAfter=opts.lunchAfter||0;
 const colHdr=[];
 for(let p=1;p<=maxP;p++){
  colHdr.push(`<th>P${p}${timeMap[p]?`<br><small style="font-weight:500;color:#64748b">${esc(timeMap[p])}</small>`:""}</th>`);
  if(lunchAfter===p)colHdr.push(`<th>Break</th>`);
 }
 const body=useDays.map(d=>{
  const byP=Object.fromEntries(list.filter(r=>r.day===d).map(r=>[+r.period,r]));
  const tds=[];
  for(let p=1;p<=maxP;p++){
   const r=byP[p];
   if(r){
    const kd=ttCellKind(r.subject);
    const cellAttr=opts.editable?`data-ttedit="${esc(clsName)}|${esc(d)}|${p}" style="cursor:pointer" title="Tap to edit period"`:"";
    tds.push(`<td class="tt-cell ${kd}" ${cellAttr}><span class="tt-subj">${esc(r.subject)}</span>${r.teacher?`<span class="tt-tchr">${esc(r.teacher)}</span>`:""}${opts.showDel&&mayDel(r)?` <button type="button" class="btn small danger" style="padding:2px 6px;min-height:22px;font-size:10px;margin-top:4px" data-ttdel="${r.id}">×</button>`:""}</td>`);
   }else{
    const cellAttr=opts.editable?`data-ttedit="${esc(clsName)}|${esc(d)}|${p}" style="cursor:pointer" title="Tap to assign"`:"";
    tds.push(`<td class="tt-cell" ${cellAttr}><small class="mini">—</small></td>`);
   }
   if(lunchAfter===p)tds.push(`<td class="tt-cell lunch">Lunch</td>`);
  }
  return `<tr class="${d===todayName?"tt-today":""}"><td class="tt-day">${esc(d.slice(0,3))}${d===todayName?'<br><span class="badge" style="font-size:10px;padding:1px 6px">Today</span>':""}</td>${tds.join("")}</tr>`;
 }).join("");
 return `<div class="tt-wrap"><table class="tt-tbl"><thead><tr><th>Day</th>${colHdr.join("")}</tr></thead><tbody>${body}</tbody></table></div>`;
}

async function timetableUI(el){
 ctx(el);
 el.innerHTML='<p class="mini">Loading timetable…</p>';
 const[res,asgAllRes]=await Promise.all([
  cachedFetch("tab_timetable",()=>sb.from("timetable").select("*").order("period",{ascending:true})),
  mgr?sb.from("teacher_assignments").select("*"):Promise.resolve({data:[]})
 ]);
 if(res.err&&!res.data){el.innerHTML=`<div class="msg error">${esc(res.err.message||"Could not load timetable")}</div>`;return}
 const ctByClass={};
 (asgAllRes.data||[]).filter(a=>a.is_class_teacher).forEach(a=>{
  const t=ALLP.find(p=>p.id===a.teacher_id);
  if(t&&!ctByClass[a.class_name])ctByClass[a.class_name]=t.full_name;
 });
 const allRows=res.data||[];
 const canEditOne=!res.offline&&(mgr||(isT&&ctCls.length>0));
 const allowedCls=mgr?CLASSES:(isT?ctCls:[me.class_name].filter(Boolean));
 const availCls=[...new Set([...allRows.map(r=>r.class_name),...allowedCls])].filter(Boolean).sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b));
 const mode=mgr?(el.dataset.mode||(allRows.length?"view":"maker")):"view";
 el.dataset.mode=mode;

 if(!mgr){
  const showCls=availCls.includes(el.dataset.cls)?el.dataset.cls:(me.class_name||availCls[0]||"");
  el.dataset.cls=showCls;
  const clsRows=allRows.filter(r=>r.class_name===showCls);
  const clsTabs=availCls.length>1?`<div class="tt-tabs">${availCls.map(c=>`<button type="button" class="btn small ${c===showCls?"":"ghost"}" data-ttcls="${esc(c)}">${esc(c)}</button>`).join("")}</div>`:"";
  const addSingle=canEditOne?`<details class="addbox"><summary>+ Add single period</summary><div class="card"><div class="row2"><label>Class<select id="ts_cl">${allowedCls.map(c=>`<option ${c===showCls?"selected":""}>${esc(c)}</option>`).join("")}</select></label><label>Day<select id="ts_dy">${DAYS.map(d=>`<option>${d}</option>`).join("")}</select></label></div><div class="row2"><label>Period No.<input id="ts_pr" type="number" min="1" max="12" value="1"></label><label>Time<input id="ts_tm" placeholder="e.g. 09:00-09:40"></label></div><div class="row2"><label>Subject<input id="ts_sj" placeholder="e.g. Mathematics or Games & Sports"></label><label>Teacher Name<input id="ts_tr" list="ts_tl" placeholder="Type or choose teacher"><datalist id="ts_tl">${ALLP.filter(x=>x.role==="teacher").map(t=>`<option value="${esc(t.full_name)}">`).join("")}</datalist></label></div><button type="button" class="btn" id="ts_sv">Save period</button><div class="msg" id="ts_m"></div></div></details>`:"";
  const gridCard=clsRows.length?`<div class="card" id="ttPrintBox"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h2 style="margin:0">${esc(showCls)} Timetable</h2><button type="button" class="btn small ghost" data-print="ttPrintBox">Print / PDF</button></div>${renderTTGridHTML(clsRows,showCls,{showDel:true})}<div class="cal-legend" style="margin-top:10px"><span><i class="cal-dot" style="background:#eef2ff;border:1px solid #c7d2fe"></i>Academic</span><span><i class="cal-dot" style="background:#ecfdf5;border:1px solid #6ee7b7"></i>Games / Sports</span><span><i class="cal-dot" style="background:#fefce8;border:1px solid #fde047"></i>Free / Library</span></div></div>`:`<div class="card"><p class="mini">No timetable published for ${esc(showCls||"your class")} yet.</p></div>`;
  el.innerHTML=(res.offline&&res.ts?offlineBar(res.ts):"")+clsTabs+addSingle+gridCard;
  el.querySelectorAll("[data-ttcls]").forEach(b=>b.onclick=()=>{el.dataset.cls=b.dataset.ttcls;pushSubRoute(el.dataset.cls,"view");timetableUI(el)});
  el.querySelectorAll("[data-ttdel]").forEach(b=>b.onclick=async()=>{if(!confirm("Remove this period?"))return;await sb.from("timetable").delete().eq("id",b.dataset.ttdel);timetableUI(el)});
  if(el.querySelector("#ts_sv"))el.querySelector("#ts_sv").onclick=async()=>{
   const m=el.querySelector("#ts_m"),cl=el.querySelector("#ts_cl").value,dy=el.querySelector("#ts_dy").value,pr=+el.querySelector("#ts_pr").value||1,tm=el.querySelector("#ts_tm").value.trim()||null,sj=el.querySelector("#ts_sj").value.trim(),tr=el.querySelector("#ts_tr").value.trim()||null;
   if(!sj){m.className="msg error";m.textContent="Enter a subject.";return}
   const match=findTeacherMatch(tr);
   const{error}=await sb.from("timetable").insert({class_name:cl,day:dy,period:pr,time:tm,subject:sj,teacher:match?.full_name||tr,teacher_id:match?.id||null});
   m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Saved.";if(!error){toast("Period added");timetableUI(el)}
  };
  return;
 }

 // Manager (Principal / Developer / Admin) view with View + Smart Timetable Maker
 const modeTabs=`<div class="tt-tabs"><button type="button" class="btn small ${mode==="view"?"":"ghost"}" data-ttmode="view">Live Timetables (${allRows.length})</button><button type="button" class="btn small ${mode==="maker"?"":"ghost"}" data-ttmode="maker">✨ Smart Timetable Maker</button></div>`;
 if(mode==="view"){
  const showCls=availCls.includes(el.dataset.cls)?el.dataset.cls:(availCls[0]||"Class 1");
  el.dataset.cls=showCls;
  const clsRows=allRows.filter(r=>r.class_name===showCls);
  const allGridPrint=availCls.filter(c=>allRows.some(r=>r.class_name===c)).map(c=>`<h3 style="margin:14px 0 6px">${esc(c)}</h3>${renderTTGridHTML(allRows.filter(r=>r.class_name===c),c,{showDel:false})}`).join("");
  el.innerHTML=modeTabs+`<div class="card"><div class="row2"><label>Class<select id="tv_cls">${availCls.map(c=>`<option ${c===showCls?"selected":""}>${esc(c)}</option>`).join("")}</select></label><div style="display:flex;align-items:flex-end;gap:6px;flex-wrap:wrap;padding-bottom:6px"><button type="button" class="btn small ghost" data-print="tv_one">Print ${esc(showCls)}</button>${allRows.length?`<button type="button" class="btn small ghost" id="tv_prall">Print All Classes</button> <button type="button" class="btn small danger" id="tv_clr">Clear ${esc(showCls)}</button>`:""}</div></div><div id="tv_one">${clsRows.length?renderTTGridHTML(clsRows,showCls,{showDel:true}):'<p class="mini">No timetable yet for this class. Switch to <b>✨ Smart Timetable Maker</b> to auto-generate weekly timetables for all classes.</p>'}</div><div id="tv_all" hidden>${allGridPrint}</div></div><details class="addbox"><summary>+ Add single period manually</summary><div class="card"><div class="row2"><label>Class<select id="ts_cl">${CLASSES.map(c=>`<option ${c===showCls?"selected":""}>${esc(c)}</option>`).join("")}</select></label><label>Day<select id="ts_dy">${DAYS.map(d=>`<option>${d}</option>`).join("")}</select></label></div><div class="row2"><label>Period No.<input id="ts_pr" type="number" min="1" max="12" value="1"></label><label>Time<input id="ts_tm" placeholder="e.g. 09:00-09:40"></label></div><div class="row2"><label>Subject<input id="ts_sj" placeholder="e.g. Mathematics"></label><label>Teacher Name<input id="ts_tr" list="ts_tl" placeholder="Teacher name"><datalist id="ts_tl">${ALLP.filter(x=>x.role==="teacher").map(t=>`<option value="${esc(t.full_name)}">`).join("")}</datalist></label></div><button type="button" class="btn" id="ts_sv">Save period</button><div class="msg" id="ts_m"></div></div></details>`;
  el.querySelectorAll("[data-ttmode]").forEach(b=>b.onclick=()=>{el.dataset.mode=b.dataset.ttmode;pushSubRoute(el.dataset.cls||"all",el.dataset.mode);timetableUI(el)});
  el.querySelector("#tv_cls").onchange=e=>{el.dataset.cls=e.target.value;pushSubRoute(el.dataset.cls,"view");timetableUI(el)};
  if(el.querySelector("#tv_prall"))el.querySelector("#tv_prall").onclick=()=>prn(el.querySelector("#tv_all").innerHTML);
  if(el.querySelector("#tv_clr"))el.querySelector("#tv_clr").onclick=async()=>{if(!confirm(`Clear all timetable periods for ${showCls}?`))return;await sb.from("timetable").delete().eq("class_name",showCls);toast("Cleared");timetableUI(el)};
  el.querySelectorAll("[data-ttdel]").forEach(b=>b.onclick=async()=>{if(!confirm("Remove this period?"))return;await sb.from("timetable").delete().eq("id",b.dataset.ttdel);timetableUI(el)});
  el.querySelector("#ts_sv").onclick=async()=>{
   const m=el.querySelector("#ts_m"),cl=el.querySelector("#ts_cl").value,dy=el.querySelector("#ts_dy").value,pr=+el.querySelector("#ts_pr").value||1,tm=el.querySelector("#ts_tm").value.trim()||null,sj=el.querySelector("#ts_sj").value.trim(),tr=el.querySelector("#ts_tr").value.trim()||null;
   if(!sj){m.className="msg error";m.textContent="Enter a subject.";return}
   const match=findTeacherMatch(tr);
   const{error}=await sb.from("timetable").insert({class_name:cl,day:dy,period:pr,time:tm,subject:sj,teacher:match?.full_name||tr,teacher_id:match?.id||null});
   m.className=error?"msg error":"msg ok";m.textContent=error?error.message:"Saved.";if(!error){toast("Saved");timetableUI(el)}
  };
  return;
 }

 // Smart Timetable Maker UI
 const cfg=loadTTConfig();
 const tchList=ALLP.filter(x=>x.role==="teacher");
 let genOut=el._ttPreview||null;

 const drawMaker=()=>{
  const uniqTeachers=new Set(cfg.matrix.map(r=>r.teacher_name.trim().toLowerCase()).filter(Boolean)).size;
  const byCls={};cfg.matrix.forEach((r,idx)=>{(byCls[r.class_name]??=[]).push({...r,idx})});
  const weeklyCap=(cfg.days.length||6)*(+cfg.periodsPerDay||7);
  const matrixCards=Object.keys(byCls).sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b)).map(c=>{
   const list=byCls[c],sum=list.reduce((s,x)=>s+(+x.periods||0),0),rem=weeklyCap-sum;
   return `<div class="tt-mcard"><div class="att-row-top"><b>${esc(c)}</b><span class="badge ${rem<0?"r":rem===0?"g":""}">${sum}/${weeklyCap} acad. periods${rem>0?` · ${rem} for Games/Free`:rem<0?" · Over limit!":""}</span></div>${list.map(r=>`<div class="tt-mrow"><div><b>${esc(r.subject)}</b> · <small class="mini">${esc(r.teacher_name)}${r.teacher_id?" ✓":""}</small></div><div style="display:flex;align-items:center;gap:6px"><input type="number" min="1" max="15" value="${r.periods}" data-mper="${r.idx}" style="width:62px;padding:4px 6px;margin:0"><button type="button" class="btn small danger" data-mdel="${r.idx}">×</button></div></div>`).join("")}</div>`;
  }).join("")||'<p class="mini">No teacher-subject mappings added yet. Load from saved teachers, upload a CSV, or add rows below.</p>';

  let previewHTML="";
  if(genOut&&genOut.rows.length){
   const pCls=genOut.classes.includes(el._ttPCls)?el._ttPCls:genOut.classes[0];
   el._ttPCls=pCls;
   const cRows=genOut.rows.filter(r=>r.class_name===pCls);
   // Teacher load audit
   const tMap={};
   genOut.rows.forEach(r=>{
    if(!r.teacher)return;
    const cur=tMap[r.teacher]||(tMap[r.teacher]={name:r.teacher,acad:0,other:0,classes:new Set()});
    if(r.kind==="acad")cur.acad++;else cur.other++;
    cur.classes.add(r.class_name);
   });
   const tLoadRows=Object.values(tMap).sort((a,b)=>(b.acad+b.other)-(a.acad+a.other)).map(t=>`<tr><td><b>${esc(t.name)}</b></td><td>${t.acad}</td><td>${t.other}</td><td>${[...t.classes].sort((a,b)=>CLASSES.indexOf(a)-CLASSES.indexOf(b)).join(", ")}</td></tr>`).join("");
   const allPrint=genOut.classes.map(c=>`<h3 style="margin:14px 0 6px">${esc(c)}</h3>${renderTTGridHTML(genOut.rows.filter(r=>r.class_name===c),c,{lunchAfter:+cfg.lunchAfter||0})}`).join("");
   const warnBox=genOut.unplaced.length?`<div class="msg error" style="margin-bottom:10px">${genOut.unplaced.length} period(s) could not be scheduled without a teacher clash: ${genOut.unplaced.slice(0,5).map(u=>`${u.class_name} ${u.subject} (${u.teacher})`).join("; ")}${genOut.unplaced.length>5?"…":""}. Try freeing slots or adjusting weekly counts.</div>`:"";
   previewHTML=`<div class="card" id="ttGenPrev"><h2>3. Generated Timetable Preview</h2><div class="fee-kpis"><div class="fee-kpi"><b>${genOut.classes.length}</b><small>Classes</small></div><div class="fee-kpi"><b>${genOut.stats.academic}</b><small>Academic periods</small></div><div class="fee-kpi"><b>${genOut.stats.games}</b><small>Games / Sports</small></div><div class="fee-kpi"><b>${genOut.stats.free}</b><small>Free / Library</small></div></div>${warnBox}<label>Preview class (tap any cell in grid to edit)<select id="tt_pcls">${genOut.classes.map(c=>`<option ${c===pCls?"selected":""}>${esc(c)}</option>`).join("")}</select></label><div id="tt_pgrid">${renderTTGridHTML(cRows,pCls,{editable:true,lunchAfter:+cfg.lunchAfter||0})}</div><div id="tt_allpr" hidden>${allPrint}</div><details style="margin-top:12px"><summary style="cursor:pointer;font-weight:700;color:var(--navy)">Teacher Workload &amp; Clash Check (0 Clashes)</summary><div style="overflow-x:auto;margin-top:8px"><table><tr><th>Teacher</th><th>Academic</th><th>Games/Duty</th><th>Classes</th></tr>${tLoadRows}</table></div></details><label style="display:flex;align-items:center;gap:8px;font-weight:500;margin-top:12px"><input type="checkbox" id="tt_notify" checked> Post a school notice &amp; send push notification that the new timetable is live</label><div style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"><button type="button" class="btn ok" id="tt_pub">Publish Timetable to All Students &amp; Teachers</button><button type="button" class="btn ghost" id="tt_prprev">Print All Generated Timetables</button><button type="button" class="btn ghost" id="tt_regen">Shuffle / Re-generate</button></div><div class="msg" id="tt_pubm"></div></div>`;
  }

  el.innerHTML=modeTabs+`<div class="card"><h2>1. Upload Teachers, Subjects &amp; Classes</h2><p class="mini">Configured: <b>${uniqTeachers}</b> teacher(s) · <b>${cfg.matrix.length}</b> subject allocation(s) across <b>${Object.keys(byCls).length}</b> class(es).</p><div style="display:flex;flex-wrap:wrap;gap:8px;margin:8px 0"><button type="button" class="btn small" id="tt_loadt">Auto-Load Saved Teachers</button><button type="button" class="btn small ghost" id="tt_tpl">Download Sample CSV</button>${cfg.matrix.length?`<button type="button" class="btn small danger" id="tt_clrm">Clear Matrix</button>`:""}</div><details class="addbox"><summary>+ Upload CSV / Paste Teacher-Class-Subject List</summary><div class="card"><p class="mini">One line per assignment: <code>Teacher Name (or Login ID), Class, Subject, Periods/Week</code><br>Example: <code>Mrs. S. Panda, Class 5, Mathematics, 6</code></p><label>Choose CSV file (optional)<input type="file" id="tt_csvf" accept=".csv,text/csv,text/plain"></label><label>Or paste lines<textarea id="tt_csvt" rows="5" placeholder="Mrs. S. Panda, Class 5, Mathematics, 6&#10;Mr. R. Das, Class 5, English, 6&#10;Mrs. S. Panda, Class 6, Mathematics, 6"></textarea></label><div style="display:flex;flex-wrap:wrap;gap:8px"><button type="button" class="btn small" id="tt_imp">Add to Matrix</button><button type="button" class="btn small ghost" id="tt_imprep">Replace Matrix</button></div><div class="msg" id="tt_impm"></div></div></details><div style="border-top:1px solid var(--line);padding-top:10px;margin-top:8px"><div class="row2"><label>Teacher Name<input id="mm_t" list="mm_tl" placeholder="Type or select teacher"><datalist id="mm_tl">${tchList.map(t=>`<option value="${esc(t.full_name)}">`).join("")}</datalist></label><label>Class<select id="mm_c">${CLASSES.map(c=>`<option>${esc(c)}</option>`).join("")}</select></label></div><div class="row2"><label>Subject<input id="mm_s" placeholder="e.g. Science, Math, English"></label><label>Periods per week<input id="mm_p" type="number" min="1" max="15" value="5"></label></div><button type="button" class="btn small" id="mm_add">+ Add Assignment</button><div class="msg" id="mm_msg"></div></div><div style="margin-top:12px">${matrixCards}</div></div><div class="card"><h2>2. School Schedule &amp; Games / Free Periods</h2><label>Working Days</label><div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:8px">${DAYS.map(d=>`<label style="display:inline-flex;align-items:center;gap:5px;margin:0;background:#f8fafc;padding:4px 9px;border-radius:8px;border:1px solid var(--line);font-weight:500"><input type="checkbox" class="tt_daychk" value="${d}" ${cfg.days.includes(d)?"checked":""}> ${d.slice(0,3)}</label>`).join("")}</div><div class="row2"><label>Periods per day<input id="tt_ppd" type="number" min="4" max="10" value="${cfg.periodsPerDay}"></label><label>First period starts<input id="tt_st" type="time" value="${esc(cfg.startTime)}"></label></div><div class="row2"><label>Each period duration (mins)<input id="tt_pm" type="number" min="20" max="90" value="${cfg.periodMins}"></label><label>Lunch break after period (0 = none)<input id="tt_la" type="number" min="0" max="8" value="${cfg.lunchAfter}"></label></div><div class="row2"><label>Games / Sports per week (per class)<input id="tt_gp" type="number" min="0" max="6" value="${cfg.gamesPerWeek}"></label><label>Games / Sports Teacher<input id="tt_gt" list="mm_tl" value="${esc(cfg.gamesTeacher)}"></label></div><div class="row2"><label>Free / Library label<input id="tt_fl" value="${esc(cfg.freeLabel)}"></label><label>Free / Library periods (if not filling all)<input id="tt_fp" type="number" min="0" max="10" value="${cfg.freePerWeek}"></label></div><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="tt_fillf" ${cfg.fillRestWithFree?"checked":""}> Fill remaining empty periods in each class cleanly with Free / Library periods</label><label style="display:flex;align-items:center;gap:8px;font-weight:500"><input type="checkbox" id="tt_core" ${cfg.preferCoreMorning?"checked":""}> Schedule core academic subjects (Math, English, Science) in morning slots</label><button type="button" class="btn" id="tt_gen" style="margin-top:8px">✨ Generate Weekly Timetable</button><div class="msg" id="tt_gm"></div></div>`+previewHTML;

  el.querySelectorAll("[data-ttmode]").forEach(b=>b.onclick=()=>{el.dataset.mode=b.dataset.ttmode;pushSubRoute(el.dataset.cls||"all",el.dataset.mode);timetableUI(el)});
  const syncCfgFromInputs=()=>{
   const ds=[...el.querySelectorAll(".tt_daychk:checked")].map(x=>x.value);
   cfg.days=ds.length?ds:[...DAYS];
   cfg.periodsPerDay=Math.max(4,Math.min(10,+el.querySelector("#tt_ppd").value||7));
   cfg.startTime=el.querySelector("#tt_st").value||"09:00";
   cfg.periodMins=Math.max(20,Math.min(90,+el.querySelector("#tt_pm").value||40));
   cfg.lunchAfter=Math.max(0,Math.min(8,+el.querySelector("#tt_la").value||0));
   cfg.gamesPerWeek=Math.max(0,Math.min(6,+el.querySelector("#tt_gp").value||0));
   cfg.gamesTeacher=el.querySelector("#tt_gt").value.trim()||"Sports Coach";
   cfg.freeLabel=el.querySelector("#tt_fl").value.trim()||"Free / Library";
   cfg.freePerWeek=Math.max(0,Math.min(10,+el.querySelector("#tt_fp").value||0));
   cfg.fillRestWithFree=!!el.querySelector("#tt_fillf").checked;
   cfg.preferCoreMorning=!!el.querySelector("#tt_core").checked;
   saveTTConfig(cfg);
  };

  el.querySelector("#tt_tpl").onclick=()=>{
   const csv="teacher,class,subject,periods_per_week\nMrs. S. Panda,Class 5,Mathematics,6\nMr. R. Das,Class 5,English,6\nMrs. P. Mohanty,Class 5,Science,5\nMr. A. Sahoo,Class 5,Social Studies,5\nMrs. K. Swain,Class 5,Odia,4\nMr. B. Nayak,Class 5,Hindi,4\nMr. D. Jena,Class 5,Computer,3\n";
   const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="timetable-teachers-template.csv";a.click();
  };
  el.querySelector("#tt_loadt").onclick=async()=>{
   const{data,error}=await sb.from("teacher_assignments").select("*");
   if(error){alert(error.message);return}
   const rowsA=data||[];
   if(!rowsA.length){toast("No saved assignments found in Teachers module");return}
   const added=[];
   rowsA.forEach(a=>{
    const t=ALLP.find(x=>x.id===a.teacher_id);
    if(!t||!a.class_name)return;
    const sj=a.subject||(a.is_class_teacher?"Class Teacher Period":"General");
    if(!cfg.matrix.some(m=>m.class_name===a.class_name&&m.subject.toLowerCase()===sj.toLowerCase()&&m.teacher_name.toLowerCase()===t.full_name.toLowerCase())){
     added.push({teacher_id:t.id,teacher_name:t.full_name,class_name:a.class_name,subject:sj,periods:a.is_class_teacher?4:5});
    }
   });
   cfg.matrix.push(...added);saveTTConfig(cfg);toast(`Loaded ${added.length} assignment(s)`);drawMaker();
  };
  if(el.querySelector("#tt_clrm"))el.querySelector("#tt_clrm").onclick=()=>{if(!confirm("Clear all teacher-subject entries?"))return;cfg.matrix=[];genOut=null;el._ttPreview=null;saveTTConfig(cfg);drawMaker()};
  if(el.querySelector("#tt_csvf"))el.querySelector("#tt_csvf").onchange=async e=>{const f=e.target.files[0];if(f)el.querySelector("#tt_csvt").value=await f.text()};
  const parseAndImport=replace=>{
   const raw=el.querySelector("#tt_csvt").value.trim(),im=el.querySelector("#tt_impm");
   if(!raw){im.className="msg error";im.textContent="Upload a CSV or paste lines first.";return}
   const lines=raw.split(/\r?\n/).map(l=>l.trim()).filter(Boolean),parsed=[],errs=[];
   lines.forEach((ln,idx)=>{
    const cols=ln.split(",").map(x=>x.trim().replace(/^["']|["']$/g,""));
    if(idx===0&&/teacher/i.test(cols[0])&&/class/i.test(cols[1]||""))return;
    const tn=cols[0],cl=normClass(cols[1]||""),sj=cols[2],pr=Math.max(1,Math.min(15,parseInt(cols[3]||"5",10)||5));
    if(!tn){errs.push(`Line ${idx+1}: missing teacher`);return}
    if(!cl){errs.push(`Line ${idx+1}: class "${cols[1]||""}" not recognised`);return}
    if(!sj){errs.push(`Line ${idx+1}: missing subject`);return}
    const match=findTeacherMatch(tn);
    parsed.push({teacher_id:match?.id||null,teacher_name:match?.full_name||tn,class_name:cl,subject:sj,periods:pr});
   });
   if(errs.length||!parsed.length){im.className="msg error";im.textContent=errs.length?errs.slice(0,4).join(" | "):"No valid lines found.";return}
   cfg.matrix=replace?parsed:[...cfg.matrix,...parsed];
   saveTTConfig(cfg);toast(`Imported ${parsed.length} rows`);drawMaker();
  };
  el.querySelector("#tt_imp").onclick=()=>parseAndImport(false);
  el.querySelector("#tt_imprep").onclick=()=>parseAndImport(true);
  el.querySelector("#mm_add").onclick=()=>{
   const t=el.querySelector("#mm_t").value.trim(),c=el.querySelector("#mm_c").value,s=el.querySelector("#mm_s").value.trim(),p=Math.max(1,Math.min(15,+el.querySelector("#mm_p").value||5)),mm=el.querySelector("#mm_msg");
   if(!t||!s){mm.className="msg error";mm.textContent="Enter teacher name and subject.";return}
   const match=findTeacherMatch(t);
   cfg.matrix.push({teacher_id:match?.id||null,teacher_name:match?.full_name||t,class_name:c,subject:s,periods:p});
   saveTTConfig(cfg);toast("Added");drawMaker();
  };
  el.querySelectorAll("[data-mper]").forEach(inp=>inp.onchange=()=>{
   const i=+inp.dataset.mper;if(cfg.matrix[i]){cfg.matrix[i].periods=Math.max(1,Math.min(15,+inp.value||1));saveTTConfig(cfg);drawMaker()}
  });
  el.querySelectorAll("[data-mdel]").forEach(b=>b.onclick=()=>{cfg.matrix.splice(+b.dataset.mdel,1);saveTTConfig(cfg);drawMaker()});
  el.querySelector("#tt_gen").onclick=()=>{
   syncCfgFromInputs();
   cfg.ctByClass=ctByClass;
   const gm=el.querySelector("#tt_gm");
   if(!cfg.matrix.length){gm.className="msg error";gm.textContent="Add at least one teacher-class-subject entry above first.";return}
   genOut=generateSmartTimetable(cfg);
   el._ttPreview=genOut;
   drawMaker();
   const prev=el.querySelector("#ttGenPrev");if(prev)prev.scrollIntoView({behavior:"smooth",block:"start"});
  };
  if(el.querySelector("#tt_pcls"))el.querySelector("#tt_pcls").onchange=e=>{el._ttPCls=e.target.value;drawMaker()};
  if(el.querySelector("#tt_regen"))el.querySelector("#tt_regen").onclick=()=>{syncCfgFromInputs();cfg.ctByClass=ctByClass;genOut=generateSmartTimetable(cfg);el._ttPreview=genOut;drawMaker()};
  if(el.querySelector("#tt_prprev"))el.querySelector("#tt_prprev").onclick=()=>prn(el.querySelector("#tt_allpr").innerHTML);
  el.querySelectorAll("[data-ttedit]").forEach(td=>td.onclick=()=>{
   const[c,d,pStr]=td.dataset.ttedit.split("|"),p=+pStr;
   const idx=genOut.rows.findIndex(r=>r.class_name===c&&r.day===d&&+r.period===p);
   const cur=idx>=0?genOut.rows[idx]:null;
   const ns=prompt(`Subject for ${c} (${d} P${p}):`,cur?cur.subject:"");if(ns===null)return;
   if(!ns.trim()){if(idx>=0)genOut.rows.splice(idx,1);drawMaker();return}
   const nt=prompt(`Teacher for ${ns.trim()}:`,cur?cur.teacher:"");if(nt===null)return;
   const match=findTeacherMatch(nt.trim());
   const tRow=genOut.times.find(x=>x.period===p);
   const item={class_name:c,day:d,period:p,time:tRow?tRow.time:("P"+p),subject:ns.trim(),teacher:match?.full_name||nt.trim()||null,teacher_id:match?.id||null,kind:ttCellKind(ns.trim())};
   if(idx>=0)genOut.rows[idx]=item;else genOut.rows.push(item);
   drawMaker();
  });
  if(el.querySelector("#tt_pub"))el.querySelector("#tt_pub").onclick=async()=>{
   if(!genOut||!genOut.rows.length)return;
   if(!confirm(`Publish ${genOut.rows.length} timetable periods across ${genOut.classes.length} class(es)? This replaces the current timetable for those classes.`))return;
   const pm=el.querySelector("#tt_pubm"),pb=el.querySelector("#tt_pub");
   pb.disabled=true;pm.className="msg";pm.textContent="Publishing timetable…";
   try{
    const delRes=await sb.from("timetable").delete().in("class_name",genOut.classes);
    if(delRes.error)throw delRes.error;
    const payload=genOut.rows.map(r=>({class_name:r.class_name,day:r.day,period:r.period,time:r.time||null,subject:r.subject,teacher:r.teacher||null,teacher_id:r.teacher_id||null}));
    for(let i=0;i<payload.length;i+=200){
     const ins=await sb.from("timetable").insert(payload.slice(i,i+200));
     if(ins.error)throw ins.error;
    }
    if(el.querySelector("#tt_notify")?.checked){
     await sb.from("notices").insert({title:"New Weekly Timetable Published",body:`Updated class timetables for ${genOut.classes.join(", ")} are now live in the Timetable section.`,audience:"all",author_name:me.full_name||"Principal"});
    }
    logAudit("publish_timetable",genOut.classes.join(", "),`${payload.length} periods`);
    pb.disabled=false;pm.className="msg ok";pm.textContent=`Published ${payload.length} periods for ${genOut.classes.length} class(es)!`;
    toast("Timetable published");
   }catch(err){
    pb.disabled=false;pm.className="msg error";pm.textContent=err.message||"Failed to publish timetable.";
   }
  };
 };
 drawMaker();
}
})();
