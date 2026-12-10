// Printable documents on school letterhead: ID card, admit card, progress report, fee receipt.
// The portal fills in the data; the browser's print dialog saves them as PDF or prints them.
(function(){
const SCHOOL={name:"Vedic Techno School",addr:"Pipili, Puri, Odisha 752104",phone:"+91 98611 80727",mail:"vedictechnoschool@gmail.com"};
const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const logo=()=>new URL("logo.jpeg",location.href).href;
const session=()=>{const d=new Date(),y=d.getMonth()>=3?d.getFullYear():d.getFullYear()-1;return y+"-"+String(y+1).slice(2)};
const fmt=d=>d?new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"long",year:"numeric"}):"";
const GRADES=[[90,"A+","90 - 100"],[80,"A","80 - 89"],[70,"B","70 - 79"],[60,"C","60 - 69"],[40,"D","40 - 59"],[0,"E","Below 40"]];
const grade=p=>(GRADES.find(g=>p>=g[0])||GRADES[GRADES.length-1])[1];
window.gradeOf=grade;
const css=()=>`*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:"Poppins",Arial,Helvetica,sans-serif;color:#1e1b4b;font-size:12px}
.sheet{position:relative;overflow:hidden;background:#fff;border:2px solid #1e1b4b;border-radius:10px;break-inside:avoid}
.sheet::before{content:"";position:absolute;inset:0;background:url(${logo()}) center/52% no-repeat;opacity:.07}
.sheet>*{position:relative}
.band{background:linear-gradient(120deg,#1e1b4b,#5b3cc4 70%,#ff6b9d);color:#fff;display:flex;align-items:center;gap:12px;padding:10px 16px}
.band img{width:54px;height:54px;border-radius:50%;background:#fff;border:2px solid #fff;object-fit:cover}
.band h1{margin:0;font-size:20px;letter-spacing:.3px}.band p{margin:0;font-size:10.5px;opacity:.92}
.title{text-align:center;margin:12px 0 4px;font-size:15px;font-weight:700;letter-spacing:2px;color:#5b3cc4}
.sub{text-align:center;margin:0 0 10px;font-size:11px;color:#5b6082}
.info{display:grid;grid-template-columns:1fr 1fr;gap:6px 24px;padding:0 20px}.info div{border-bottom:1px dotted #9a93d1;padding:3px 0}.info span{display:inline-block;min-width:92px;color:#5b6082;font-size:10.5px}
.photo{width:30mm;height:36mm;border:1.5px dashed #5b3cc4;border-radius:6px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:9px;color:#5b6082;background:#faf9ff}
table{width:calc(100% - 40px);margin:12px 20px;border-collapse:collapse}th,td{border:1px solid #c9c4ee;padding:6px 10px;text-align:left}th{background:#efe9ff}
td.n,th.n{text-align:center}.tot td,.tot th{background:#f6f3ff;font-weight:700}
.sign{display:flex;justify-content:space-between;gap:20px;padding:34px 24px 14px}.sign div{flex:1;border-top:1px solid #1e1b4b;text-align:center;padding-top:4px;font-size:10.5px}
.note{padding:0 22px 12px;font-size:10px;color:#5b6082}.note li{margin-bottom:2px}
/* ID card: standard CR80 / ID-1 size (credit card), portrait, 54 x 86 mm */
.idrow{display:flex;gap:6mm;margin-bottom:6mm;break-inside:avoid}
.idc{width:54mm;height:86mm;position:relative;overflow:hidden;border:1.2px solid #1e1b4b;border-radius:3mm;background:#fff;font-size:7pt;display:flex;flex-direction:column}
.idc::before{content:"";position:absolute;inset:0;background:url(${logo()}) center 62%/80% no-repeat;opacity:.07}
.idc>*{position:relative}
.idband{background:linear-gradient(135deg,#1e1b4b,#5b3cc4 70%,#ff6b9d);color:#fff;text-align:center;padding:2.2mm 2mm 3mm}
.idband img{width:11mm;height:11mm;border-radius:50%;background:#fff;border:.6mm solid #fff;display:block;margin:0 auto 1mm}
.idband b{font-size:8pt;display:block;line-height:1.15}.idband small{font-size:5.2pt;opacity:.92;display:block;margin-top:.3mm}
.idphoto{width:24mm;height:29mm;margin:2.2mm auto 1.5mm;border:.5mm solid #5b3cc4;border-radius:1.5mm;background:#faf9ff;display:flex;align-items:center;justify-content:center;text-align:center;font-size:5.5pt;color:#5b6082;overflow:hidden}
.idphoto img{width:100%;height:100%;object-fit:cover}
.idname{text-align:center;font-size:9pt;font-weight:700;color:#1e1b4b;padding:0 2mm;line-height:1.15}
.idrole{text-align:center;font-size:6.5pt;color:#5b3cc4;font-weight:700;letter-spacing:.3px;margin:.4mm 0 1.2mm}
.idf{padding:0 4mm}.idf div{display:flex;justify-content:space-between;gap:2mm;border-bottom:.2mm dotted #b9b3e0;padding:.5mm 0;font-size:6.4pt}.idf span{color:#5b6082}.idf b{font-weight:600;color:#1e1b4b;max-width:30mm;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.idfoot{margin-top:auto;background:#efe9ff;text-align:center;font-size:5.5pt;padding:1.2mm;color:#5b3cc4;font-weight:700;letter-spacing:.4px}
.idb2{padding:3mm 3.5mm;text-align:center;font-size:6.5pt;line-height:1.5}.idb2 .sg{display:inline-block;border-top:.3mm solid #1e1b4b;padding-top:.5mm;min-width:22mm;margin-top:9mm;font-size:6pt}
.stamp{position:absolute!important;right:70px;top:228px;border:3px solid #15803d;color:#15803d;border-radius:8px;padding:4px 16px;font-size:22px;font-weight:800;transform:rotate(-12deg);opacity:.8}
table.gs{width:70mm;margin:10px 20px}table.gs td,table.gs th{padding:3px 10px;font-size:10.5px}
.pg{page-break-after:always}.pg:last-child{page-break-after:auto}`;
function open_(title,body,page){const w=window.open("","_blank");if(!w){alert("Please allow pop-ups for this site, then try again.");return}
 w.document.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${e(title)}</title><style>@page{size:${page};margin:10mm}${css()}</style></head><body>${body}<script>window.onload=function(){setTimeout(function(){window.print()},500)}<\/script></body></html>`);w.document.close()}
const head=t=>`<div class="band"><img src="${logo()}" alt=""><div><h1>${SCHOOL.name}</h1><p>${SCHOOL.addr} &nbsp;|&nbsp; ${SCHOOL.phone} &nbsp;|&nbsp; ${SCHOOL.mail}</p></div></div>${t?`<div class="title">${t}</div>`:""}`;
const who=(p)=>`<div class="info"><div><span>Student</span><b>${e(p.full_name)}</b></div><div><span>Class</span>${e(p.class_name||"-")}</div><div><span>Roll no.</span>${e(p.roll_no||"-")}</div><div><span>Student ID</span>${e(p.login_id||"-")}</div></div>`;
const pic=p=>p.photoUrl?`<img class="photo" style="object-fit:cover;border-style:solid" src="${e(p.photoUrl)}" alt="">`:'<div class="photo">Affix<br>photo</div>';
const idFront=p=>{const st=!p.role||p.role==="student",rows=st?[["Class",p.class_name],["Roll no.",p.roll_no],["ID",p.login_id],["Parent",p.phone]]:[["ID",p.login_id],["Phone",p.phone],...(p.extra?[["Role",p.extra]]:[])];
 return `<div class="idc"><div class="idband"><img src="${logo()}" alt=""><b>${SCHOOL.name}</b><small>${SCHOOL.addr}</small></div><div class="idphoto">${p.photoUrl?`<img src="${e(p.photoUrl)}" alt="">`:"Affix<br>photo"}</div><div class="idname">${e(p.full_name)}</div><div class="idrole">${st?"STUDENT":e((p.designation||"STAFF").toUpperCase())}</div><div class="idf">${rows.map(r=>`<div><span>${r[0]}</span><b>${e(r[1]||"-")}</b></div>`).join("")}</div><div class="idfoot">SESSION ${session()}</div></div>`};
const idBack=()=>`<div class="idc"><div class="idband"><img src="${logo()}" alt=""><b>If found, please return to</b></div><div class="idb2"><b>${SCHOOL.name}</b><br>${SCHOOL.addr}<br>${SCHOOL.phone}<br>${SCHOOL.mail}<br><span class="sg">Principal</span></div><div class="idfoot">THIS CARD IS NOT TRANSFERABLE</div></div>`;
window.printDoc=function(kind,d){
 if(kind==="id"){const l=d||[];open_("ID cards",l.map(p=>`<div class="idrow">${idFront(p)}${idBack()}</div>`).join(""),"A4");return}
 if(kind==="admit"){
  const nowS=(()=>{const t=new Date(),p=n=>String(n).padStart(2,"0");return t.getFullYear()+"-"+p(t.getMonth()+1)+"-"+p(t.getDate())})();
  const pickExam=rs=>{const by={};rs.forEach(r=>(by[r.exam]??=[]).push(r));const names=Object.keys(by);if(!names.length)return"";const lo=n=>by[n].map(r=>r.exam_date).sort()[0],hi=n=>by[n].map(r=>r.exam_date).sort().slice(-1)[0];
   const up=names.filter(n=>hi(n)>=nowS).sort((x,y)=>lo(x)<lo(y)?-1:1);return up[0]||names.sort((x,y)=>hi(y)<hi(x)?-1:1)[0]};
  open_("Admit cards",d.students.map(p=>{const mine=(d.schedule||[]).filter(r=>r.class_name===p.class_name),exam=(d.exam||"").trim()||pickExam(mine),
   rows=mine.filter(r=>String(r.exam).trim().toLowerCase()===exam.toLowerCase()).sort((x,y)=>x.exam_date<y.exam_date?-1:1);
   const body=rows.length?rows.map(r=>`<tr><td>${fmt(r.exam_date)}</td><td>${new Date(r.exam_date).toLocaleDateString("en-IN",{weekday:"long"})}</td><td>${e(r.subject)}</td><td>${e(r.exam_time||"")}</td></tr>`).join(""):Array.from({length:8},()=>'<tr><td style="height:26px"></td><td></td><td></td><td></td></tr>').join("");
   return `<div class="sheet pg">${head("ADMIT CARD")}<p class="sub">${e(exam||"Examination")} &nbsp;·&nbsp; Session ${session()}</p><div style="display:flex;gap:16px;align-items:flex-start;padding-right:20px"><div style="flex:1">${who(p)}</div>${pic(p)}</div><div class="title" style="font-size:12px;margin:10px 0 0">EXAMINATION SCHEDULE</div><table><tr><th>Date</th><th>Day</th><th>Subject</th><th>Time</th></tr>${body}</table><ul class="note" style="margin-top:10px"><li>Bring this admit card to every examination.</li><li>Reach the examination hall 15 minutes before the start.</li><li>Mobile phones and notes are not allowed in the hall.</li></ul><div class="sign" style="padding-top:26px"><div>Class teacher</div><div>Principal</div></div></div>`}).join(""),"A4");return}
 if(kind==="report"){const p=d.student||{},rows=d.rows||[],m=rows.reduce((s,r)=>s+r.marks,0),M=rows.reduce((s,r)=>s+r.max_marks,0),pc=M?m/M*100:0;
  open_("Progress report",`<div class="sheet" style="min-height:250mm;display:flex;flex-direction:column">${head("PROGRESS REPORT")}<p class="sub">${e(d.exam)} &nbsp;·&nbsp; Session ${session()}</p><div style="display:flex;gap:16px;align-items:flex-start;padding-right:20px"><div style="flex:1;padding-top:6px">${who(p)}</div>${pic(p)}</div><table><tr><th>Subject</th><th class="n">Maximum</th><th class="n">Marks obtained</th><th class="n">Grade</th></tr>${rows.map(r=>`<tr><td>${e(r.subject)}</td><td class="n">${r.max_marks}</td><td class="n">${r.marks}</td><td class="n">${grade(r.max_marks?r.marks/r.max_marks*100:0)}</td></tr>`).join("")}<tr class="tot"><td>Total</td><td class="n">${M}</td><td class="n">${m}</td><td class="n">${grade(pc)}</td></tr></table><div class="info"><div><span>Percentage</span><b>${pc.toFixed(1)}%</b></div><div><span>Overall grade</span><b>${grade(pc)}</b></div></div><div class="info" style="margin-top:14px"><div style="grid-column:1/3;min-height:34px"><span>Teacher's remarks</span></div></div><table class="gs"><tr><th>Grade</th><th>Marks (%)</th></tr>${GRADES.map(g=>`<tr><td>${g[1]}</td><td>${g[2]}</td></tr>`).join("")}</table><div class="sign" style="margin-top:auto;padding-top:60px"><div>Class teacher</div><div>Parent / guardian</div><div>Principal</div></div></div>`,"A4");return}
 if(kind==="receipt"){const p=d.student||{},f=d.fee||{};
  open_("Fee receipt",`<div class="sheet" style="min-height:120mm">${head("FEE RECEIPT")}<div class="stamp">PAID</div><div class="info"><div><span>Receipt no.</span><b>${e(f.receipt_no)}</b></div><div><span>Date</span>${fmt(f.paid_on)}</div></div>${who(p)}<table><tr><th>Description</th><th class="n">Amount (Rs)</th></tr><tr><td>${e(f.title)}</td><td class="n">${e(f.amount)}</td></tr><tr class="tot"><td>Total paid</td><td class="n">${e(f.amount)}</td></tr></table><div class="note">This is a computer-generated receipt.</div><div class="sign"><div>Accounts office</div><div>Principal</div></div></div>`,"A4");return}
};
})();
