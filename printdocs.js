// Printable documents on school letterhead: ID card, admit card, progress report, fee receipt.
// Mobile-friendly screen preview + crisp A4 print output.
(function(){
const SCHOOL={name:"Vedic Techno School",addr:"Pipili, Puri, Odisha 752104",phone:"+91 98611 80727",mail:"vedictechnoschool@gmail.com"};
const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const logo=()=>new URL("logo.jpeg",location.href).href;
const session=()=>{const d=new Date(),y=d.getMonth()>=3?d.getFullYear():d.getFullYear()-1;return y+"-"+String(y+1).slice(2)};
const fmt=d=>d?new Date(d).toLocaleDateString("en-IN",{day:"numeric",month:"short",year:"numeric"}):"";
const GRADES=[[90,"A+","90 - 100"],[80,"A","80 - 89"],[70,"B","70 - 79"],[60,"C","60 - 69"],[40,"D","40 - 59"],[0,"E","Below 40"]];
const grade=p=>(GRADES.find(g=>p>=g[0])||GRADES[GRADES.length-1])[1];
window.gradeOf=grade;

const css=()=>`*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:"Poppins",Arial,Helvetica,sans-serif;color:#1e1b4b;font-size:12px;background:#fff}
.printbar{display:none}
.sheet{position:relative;overflow:hidden;background:#fff;border:2px solid #1e1b4b;border-radius:10px;break-inside:avoid;margin-bottom:14px}
.sheet::before{content:"";position:absolute;inset:0;background:url(${logo()}) center/52% no-repeat;opacity:.07;pointer-events:none}
.sheet>*{position:relative}
.band{background:linear-gradient(120deg,#1e1b4b,#5b3cc4 70%,#ff6b9d);color:#fff;display:flex;align-items:center;gap:12px;padding:10px 16px}
.band img{width:52px;height:52px;border-radius:50%;background:#fff;border:2px solid #fff;object-fit:cover;flex:none}
.band h1{margin:0;font-size:19px;letter-spacing:.3px}.band p{margin:2px 0 0;font-size:10.5px;opacity:.92}
.title{text-align:center;margin:12px 0 4px;font-size:15px;font-weight:700;letter-spacing:2px;color:#5b3cc4}
.sub{text-align:center;margin:0 0 10px;font-size:11px;color:#5b6082}
.topsplit{display:flex;gap:14px;align-items:flex-start;padding:0 18px}
.info{display:grid;grid-template-columns:1fr 1fr;gap:6px 20px;padding:0 18px}.topsplit .info{flex:1;padding:0}
.info div{border-bottom:1px dotted #9a93d1;padding:3px 0}.info span{display:inline-block;min-width:92px;color:#5b6082;font-size:10.5px}
.photo{width:30mm;height:36mm;flex:none;border:1.5px dashed #5b3cc4;border-radius:6px;display:flex;align-items:center;justify-content:center;text-align:center;font-size:9px;color:#5b6082;background:#faf9ff}
.tblwrap{overflow-x:auto;padding:0 18px}
table{width:100%;margin:12px 0;border-collapse:collapse}th,td{border:1px solid #c9c4ee;padding:6px 9px;text-align:left}th{background:#efe9ff}
td.n,th.n{text-align:center}.tot td,.tot th{background:#f6f3ff;font-weight:700}
.sign{display:flex;justify-content:space-between;gap:18px;padding:24px 20px 14px;align-items:flex-end}
.sign>div{flex:1;text-align:center;font-size:10.5px}
.sigline{border-top:1px solid #1e1b4b;padding-top:4px;margin-top:4px}
.sigimg{max-height:36px;max-width:110px;object-fit:contain;display:block;margin:0 auto -2px}
.sigspace{height:30px}
.note{padding:0 20px 12px;font-size:10px;color:#5b6082}.note li{margin-bottom:2px}
/* ID card: standard CR80 / ID-1 size (credit card), portrait, 54 x 86 mm */
.idrow{display:flex;gap:6mm;margin-bottom:6mm;break-inside:avoid;justify-content:center}
.idc{width:54mm;height:86mm;position:relative;overflow:hidden;border:1.2px solid #1e1b4b;border-radius:3mm;background:#fff;font-size:6.8pt;display:flex;flex-direction:column;flex:none}
.idc::before{content:"";position:absolute;inset:0;background:url(${logo()}) center 62%/80% no-repeat;opacity:.07;pointer-events:none}
.idc>*{position:relative}
.idband{background:linear-gradient(135deg,#1e1b4b,#5b3cc4 70%,#ff6b9d);color:#fff;text-align:center;padding:2mm 2mm 2.4mm}
.idband img{width:10mm;height:10mm;border-radius:50%;background:#fff;border:.5mm solid #fff;display:block;margin:0 auto .8mm;object-fit:cover}
.idband b{font-size:7.6pt;display:block;line-height:1.15}.idband small{font-size:5pt;opacity:.92;display:block;margin-top:.2mm}
.idphoto{width:21mm;height:25mm;margin:1.8mm auto 1.2mm;border:.5mm solid #5b3cc4;border-radius:1.5mm;background:#faf9ff;display:flex;align-items:center;justify-content:center;text-align:center;font-size:5.5pt;color:#5b6082;overflow:hidden}
.idphoto img{width:100%;height:100%;object-fit:cover}
.idname{text-align:center;font-size:8.6pt;font-weight:700;color:#1e1b4b;padding:0 2mm;line-height:1.15}
.idrole{text-align:center;font-size:6.2pt;color:#5b3cc4;font-weight:700;letter-spacing:.3px;margin:.3mm 0 1mm}
.idf{padding:0 3.5mm}.idf div{display:flex;justify-content:space-between;align-items:center;gap:1.5mm;border-bottom:.2mm dotted #b9b3e0;padding:.45mm 0;font-size:6pt}
.idf span{color:#5b6082;flex:none}.idf b{font-weight:600;color:#1e1b4b;max-width:30mm;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.bgpill{background:#ffe4e6;color:#be123c;padding:0 3px;border-radius:3px;font-weight:700!important}
.idfoot{margin-top:auto;background:#efe9ff;text-align:center;font-size:5.3pt;padding:1.1mm;color:#5b3cc4;font-weight:700;letter-spacing:.4px}
.idb2{padding:2.5mm 3.5mm;text-align:center;font-size:6pt;line-height:1.45}
.idb2 .idbinfo{text-align:left;background:#faf9ff;border:.2mm solid #d8d2f6;border-radius:1.5mm;padding:1.5mm 2mm;margin-bottom:2mm;font-size:5.8pt}
.idb2 .idbinfo div{margin-bottom:.6mm}
.idb2 .sg{display:inline-block;border-top:.3mm solid #1e1b4b;padding-top:.5mm;min-width:24mm;font-size:5.8pt;margin-top:1mm}
.idb2 .sigimg{max-height:8mm;max-width:24mm;margin:1mm auto 0}
.stamp{position:absolute!important;right:36px;top:190px;border:3px solid #15803d;color:#15803d;border-radius:8px;padding:4px 14px;font-size:20px;font-weight:800;transform:rotate(-12deg);opacity:.8}
table.gs{width:70mm;max-width:100%;margin:10px 0}table.gs td,table.gs th{padding:3px 10px;font-size:10.5px}
.pg{page-break-after:always}.pg:last-child{page-break-after:auto}

@media screen{
  body{background:#f3f0ff;padding:12px 10px 40px;max-width:860px;margin:0 auto}
  .printbar{display:flex;gap:8px;align-items:center;justify-content:space-between;position:sticky;top:8px;z-index:20;background:rgba(30,27,75,.94);color:#fff;padding:10px 14px;border-radius:14px;margin-bottom:14px;box-shadow:0 8px 24px rgba(30,27,75,.22)}
  .printbar b{font-size:13px}
  .pbtns{display:flex;gap:8px}
  .pbtn{border:0;border-radius:10px;padding:8px 14px;font:600 13px Poppins,sans-serif;cursor:pointer;background:linear-gradient(135deg,#ff6b9d,#8b5cf6 60%,#22c7c0);color:#fff}
  .pbtn.sec{background:rgba(255,255,255,.18)}
  @media(max-width:560px){
    .topsplit{flex-direction:column-reverse;align-items:center;padding:0 12px}
    .info{grid-template-columns:1fr;padding:0 12px;width:100%}
    .tblwrap{padding:0 12px}
    .band{padding:10px 12px}.band h1{font-size:16px}
    .sign{padding:18px 12px 12px;gap:10px}
    .idrow{flex-wrap:wrap;gap:10px}
    .stamp{right:14px;top:auto;bottom:64px;font-size:15px}
  }
}`;

function open_(title,body,page){
 const bar=`<div class="printbar"><b>${e(title)}</b><div class="pbtns"><button class="pbtn" onclick="window.print()">Print / Save PDF</button><button class="pbtn sec" onclick="window.close()">Close</button></div></div>`;
 const fullHtml=`<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(title)}</title><link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet"><style>@page{size:${page};margin:8mm}${css()}</style></head><body>${bar}${body}<script>window.onload=function(){setTimeout(function(){try{window.print()}catch(x){}},600)}<\/script></body></html>`;
 if(window.VtsAndroid&&typeof window.VtsAndroid.printHtml==="function"){
  window.VtsAndroid.printHtml(title,fullHtml.replace(/<script>[\s\S]*?<\/script>/,""));
  return;
 }
 const w=window.open("","_blank");
 if(!w){alert("Please allow pop-ups for this site, then try again.");return}
 w.document.write(fullHtml);
 w.document.close();
}

const sigBlock=(label,sigUrl)=>`<div>${sigUrl?`<img class="sigimg" src="${e(sigUrl)}" alt="">`:'<div class="sigspace"></div>'}<div class="sigline">${e(label)}</div></div>`;
const head=t=>`<div class="band"><img src="${logo()}" alt=""><div><h1>${SCHOOL.name}</h1><p>${SCHOOL.addr} &nbsp;|&nbsp; ${SCHOOL.phone} &nbsp;|&nbsp; ${SCHOOL.mail}</p></div></div>${t?`<div class="title">${t}</div>`:""}`;
const who=(p)=>`<div class="info"><div><span>Student</span><b>${e(p.full_name)}</b></div><div><span>Class</span>${e(p.class_name||"-")}</div><div><span>Roll no.</span>${e(p.roll_no||"-")}</div><div><span>Admission ID</span>${e(p.admission_no||p.login_id||"-")}</div>${p.parent_name?`<div><span>Parent</span>${e(p.parent_name)}</div>`:""}${p.blood_group?`<div><span>Blood group</span><b>${e(p.blood_group)}</b></div>`:""}</div>`;
const pic=p=>p.photoUrl?`<img class="photo" style="object-fit:cover;border-style:solid" src="${e(p.photoUrl)}" alt="">`:'<div class="photo">Affix<br>photo</div>';

const idFront=p=>{
 const st=!p.role||p.role==="student";
 const rows=st
  ?[["Adm. ID",p.admission_no||p.login_id],["Class",p.class_name],["Roll no.",p.roll_no],["Blood grp",p.blood_group,"bgpill"],["D.O.B.",p.dob?fmt(p.dob):""],["Phone",p.phone]]
  :[["ID",p.login_id],["Phone",p.phone],["Blood grp",p.blood_group,"bgpill"],...(p.extra?[["Role",p.extra]]:[])];
 return `<div class="idc"><div class="idband"><img src="${logo()}" alt=""><b>${SCHOOL.name}</b><small>${SCHOOL.addr}</small></div><div class="idphoto">${p.photoUrl?`<img src="${e(p.photoUrl)}" alt="">`:"Affix<br>photo"}</div><div class="idname">${e(p.full_name)}</div><div class="idrole">${st?"STUDENT":e((p.designation||"STAFF").toUpperCase())}</div><div class="idf">${rows.map(r=>`<div><span>${r[0]}</span><b class="${r[2]||""}">${e(r[1]||"-")}</b></div>`).join("")}</div><div class="idfoot">SESSION ${session()}</div></div>`;
};

const idBack=(p,sigUrl)=>{
 const st=!p.role||p.role==="student";
 return `<div class="idc"><div class="idband"><img src="${logo()}" alt=""><b>If found, please return to</b></div><div class="idb2">${st?`<div class="idbinfo"><div><b>Parent:</b> ${e(p.parent_name||"-")}</div><div><b>Address:</b> ${e(p.address||"-")}</div><div><b>Emergency:</b> ${e(p.phone||"-")}</div></div>`:""}<b>${SCHOOL.name}</b><br>${SCHOOL.addr}<br>${SCHOOL.phone}<br>${SCHOOL.mail}<br>${sigUrl?`<img class="sigimg" src="${e(sigUrl)}" alt=""><br>`:'<div style="height:7mm"></div>'}<span class="sg">Principal</span></div><div class="idfoot">THIS CARD IS NOT TRANSFERABLE</div></div>`;
};

window.printDoc=function(kind,d){
 const sigUrl=(d&&d.sigUrl)||window.SCHOOL_SIG_URL||"";
 if(kind==="id"){
  const l=Array.isArray(d)?d:(d&&d.list)||[];
  open_("ID cards",l.map(p=>`<div class="idrow">${idFront(p)}${idBack(p,sigUrl)}</div>`).join(""),"A4");
  return;
 }
 if(kind==="admit"){
  const nowS=(()=>{const t=new Date(),p=n=>String(n).padStart(2,"0");return t.getFullYear()+"-"+p(t.getMonth()+1)+"-"+p(t.getDate())})();
  const pickExam=rs=>{const by={};rs.forEach(r=>(by[r.exam]??=[]).push(r));const names=Object.keys(by);if(!names.length)return"";const lo=n=>by[n].map(r=>r.exam_date).sort()[0],hi=n=>by[n].map(r=>r.exam_date).sort().slice(-1)[0];
   const up=names.filter(n=>hi(n)>=nowS).sort((x,y)=>lo(x)<lo(y)?-1:1);return up[0]||names.sort((x,y)=>hi(y)<hi(x)?-1:1)[0]};
  open_("Admit cards",d.students.map(p=>{const mine=(d.schedule||[]).filter(r=>r.class_name===p.class_name),exam=(d.exam||"").trim()||pickExam(mine),
   rows=mine.filter(r=>String(r.exam).trim().toLowerCase()===exam.toLowerCase()).sort((x,y)=>x.exam_date<y.exam_date?-1:1);
   const body=rows.length?rows.map(r=>`<tr><td>${fmt(r.exam_date)}</td><td>${new Date(r.exam_date).toLocaleDateString("en-IN",{weekday:"long"})}</td><td>${e(r.subject)}</td><td>${e(r.exam_time||"")}</td></tr>`).join(""):Array.from({length:8},()=>'<tr><td style="height:26px"></td><td></td><td></td><td></td></tr>').join("");
   return `<div class="sheet pg">${head("ADMIT CARD")}<p class="sub">${e(exam||"Examination")} &nbsp;·&nbsp; Session ${session()}</p><div class="topsplit">${who(p)}${pic(p)}</div><div class="title" style="font-size:12px;margin:10px 0 0">EXAMINATION SCHEDULE</div><div class="tblwrap"><table><tr><th>Date</th><th>Day</th><th>Subject</th><th>Time</th></tr>${body}</table></div><ul class="note" style="margin-top:8px"><li>Bring this admit card to every examination.</li><li>Reach the examination hall 15 minutes before the start.</li><li>Mobile phones and notes are not allowed in the hall.</li></ul><div class="sign">${sigBlock("Class teacher","")}${sigBlock("Principal",sigUrl)}</div></div>`}).join(""),"A4");
  return;
 }
 if(kind==="report"){
  const p=d.student||{},rows=d.rows||[],m=rows.reduce((s,r)=>s+r.marks,0),M=rows.reduce((s,r)=>s+r.max_marks,0),pc=M?m/M*100:0;
  open_("Progress report",`<div class="sheet" style="min-height:245mm;display:flex;flex-direction:column">${head("PROGRESS REPORT")}<p class="sub">${e(d.exam)} &nbsp;·&nbsp; Session ${session()}</p><div class="topsplit">${who(p)}${pic(p)}</div><div class="tblwrap"><table><tr><th>Subject</th><th class="n">Maximum</th><th class="n">Marks obtained</th><th class="n">Grade</th></tr>${rows.map(r=>`<tr><td>${e(r.subject)}</td><td class="n">${r.max_marks}</td><td class="n">${r.marks}</td><td class="n">${grade(r.max_marks?r.marks/r.max_marks*100:0)}</td></tr>`).join("")}<tr class="tot"><td>Total</td><td class="n">${M}</td><td class="n">${m}</td><td class="n">${grade(pc)}</td></tr></table></div><div class="info"><div><span>Percentage</span><b>${pc.toFixed(1)}%</b></div><div><span>Overall grade</span><b>${grade(pc)}</b></div></div><div class="info" style="margin-top:12px"><div style="grid-column:1/3;min-height:30px"><span>Teacher's remarks</span></div></div><div class="tblwrap"><table class="gs"><tr><th>Grade</th><th>Marks (%)</th></tr>${GRADES.map(g=>`<tr><td>${g[1]}</td><td>${g[2]}</td></tr>`).join("")}</table></div><div class="sign" style="margin-top:auto">${sigBlock("Class teacher","")}${sigBlock("Parent / guardian","")}${sigBlock("Principal",sigUrl)}</div></div>`,"A4");
  return;
 }
 if(kind==="receipt"){
  const p=d.student||{},f=d.fee||{},disc=Number(f.discount_applied||0);
  open_("Fee receipt",`<div class="sheet" style="min-height:115mm">${head("FEE RECEIPT")}<div class="stamp">PAID</div><div class="info"><div><span>Receipt no.</span><b>${e(f.receipt_no)}</b></div><div><span>Date</span>${fmt(f.paid_on)}</div>${f.utr_no?`<div><span>UPI / UTR ref</span>${e(f.utr_no)}</div>`:""}</div>${who(p)}<div class="tblwrap"><table><tr><th>Description</th><th class="n">Amount (Rs)</th></tr><tr><td>${e(f.title)}</td><td class="n">${e(f.amount)}</td></tr>${disc>0?`<tr><td>Concession applied</td><td class="n">- ${e(disc)}</td></tr>`:""}<tr class="tot"><td>Total paid</td><td class="n">${e(f.amount)}</td></tr></table></div><div class="note">This is a computer-generated receipt.</div><div class="sign">${sigBlock("Accounts office","")}${sigBlock("Principal",sigUrl)}</div></div>`,"A4");
  return;
 }
 if(kind==="salary"){
  const s=d.slip||{},ym=s.month_ym?new Date(s.month_ym+"-01").toLocaleDateString("en-IN",{month:"long",year:"numeric"}):"";
  open_("Salary slip",`<div class="sheet" style="min-height:140mm">${head("SALARY SLIP")}<p class="sub">${e(ym)} &nbsp;·&nbsp; Session ${session()}</p>${s.paid?'<div class="stamp">PAID</div>':""}<div class="info"><div><span>Staff name</span><b>${e(s.staff_name)}</b></div><div><span>Designation</span>${e(s.designation||"Staff")}</div><div><span>Working days</span>${e(s.working_days)}</div><div><span>Present / Half</span>${e(s.present_days)} full · ${e(s.half_days)} half</div><div><span>Paid leaves</span>${e(s.paid_leaves)}</div><div><span>Absent days</span>${e(s.absent_days)}</div></div><div class="tblwrap"><table><tr><th>Earnings / Deductions</th><th class="n">Amount (Rs)</th></tr><tr><td>Gross salary (earned)</td><td class="n">${e(s.gross_pay)}</td></tr><tr><td>Deductions</td><td class="n">- ${e(s.deductions||0)}</td></tr><tr class="tot"><td>Net payable</td><td class="n">Rs ${e(s.net_pay)}</td></tr></table></div><div class="note">${s.paid?`Paid on ${fmt(s.paid_on)}.`:"Pending disbursement."} This is a computer-generated salary slip.</div><div class="sign">${sigBlock("Accounts office","")}${sigBlock("Employee","")}${sigBlock("Principal",sigUrl)}</div></div>`,"A4");
  return;
 }
};
})();
