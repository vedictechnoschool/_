const NAV=[["portal.html","Notices"],["attendance.html","Attendance"],["timetable.html","Timetable"],["fees.html","Fees"],["results.html","Results"],["leave.html","Leave"],["events.html","Events"]];
const navHTML=()=>NAV.map(([h,t])=>`<a href="${h}"${location.pathname.endsWith(h)?' class="on"':""}>${t}</a>`).join("");
const isStaff=m=>m.role!=="student", isAdmin=m=>m.role==="admin";
const classSelect=id=>`<select id="${id}">${CLASSES.map(c=>`<option>${esc(c)}</option>`).join("")}</select>`;
const today=()=>new Date().toISOString().slice(0,10);
async function studentsOf(cls){const {data}=await sb.from("profiles").select("id,full_name").eq("role","student").eq("class_name",cls).order("full_name");return data||[]}
function printHTML(h){const w=window.open("","_blank");w.document.write(`<body style="font-family:sans-serif;padding:24px"><h2>Vedic Techno School</h2>${h}</body>`);w.document.close();w.print()}
async function boot(fn){
  const me=await getMe(); if(!me){location.href="login.html";return}
  document.body.insertAdjacentHTML("afterbegin",`<div class="top"><strong>Vedic Techno School</strong><span><a href="index.html">Website</a><a href="#" id="out">Log out</a></span></div><nav class="nav">${navHTML()}</nav><div class="wrap" id="main"></div>`);
  document.getElementById("out").onclick=async e=>{e.preventDefault();await sb.auth.signOut();location.href="login.html"};
  fn(me,document.getElementById("main"));
}
