const STORAGE_KEY = "backendStudyTracker.sessions.v1";
const palette = ["#79a9ff","#62d6ad","#f4bd68","#c39aff","#ff8d9d","#5dc8d8","#a8c77a","#f39c6b","#8b9cff","#d58acb","#9baec7"];
let sessions = loadSessions();
let chart;

function loadSessions(){try{return JSON.parse(localStorage.getItem(STORAGE_KEY))||[]}catch{return []}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(sessions))}
function minutesLabel(n){return `${Math.floor(n/60)}h ${n%60}m`}
function dateObj(s){return new Date(s+"T00:00:00")}
function startOfWeek(d=new Date()){const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-(x.getDay()+6)%7);return x}
function inRange(s,range){const d=dateObj(s.date),now=new Date();if(range==="week")return d>=startOfWeek()&&d<=now;if(range==="month")return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear();return true}
function totals(list){const map={};list.forEach(s=>map[s.subject]=(map[s.subject]||0)+s.minutes);return map}
function updateStats(){
 const total=sessions.reduce((a,s)=>a+s.minutes,0),week=sessions.filter(s=>inRange(s,"week")).reduce((a,s)=>a+s.minutes,0);
 document.getElementById("totalTime").textContent=minutesLabel(total);
 document.getElementById("weekTime").textContent=minutesLabel(week);
 document.getElementById("sessionCount").textContent=sessions.length;
 document.getElementById("subjectCount").textContent=Object.keys(totals(sessions)).length;
}
function updateChart(){
 const range=document.getElementById("chartRange").value, data=totals(sessions.filter(s=>inRange(s,range)));
 const labels=Object.keys(data), values=Object.values(data), empty=document.getElementById("emptyChart");
 empty.style.display=labels.length?"none":"flex";
 if(chart)chart.destroy();
 if(!labels.length){document.getElementById("chartLegend").innerHTML="";return}
 chart=new Chart(document.getElementById("studyChart"),{type:"doughnut",data:{labels,datasets:[{data:values,backgroundColor:labels.map((_,i)=>palette[i%palette.length]),borderColor:"#172438",borderWidth:4,hoverOffset:7}]},options:{responsive:true,maintainAspectRatio:false,cutout:"62%",plugins:{legend:{display:false},tooltip:{callbacks:{label:c=>` ${c.label}: ${minutesLabel(c.raw)} (${Math.round(c.raw/values.reduce((a,b)=>a+b,0)*100)}%)`}}}}});
 const total=values.reduce((a,b)=>a+b,0);
 document.getElementById("chartLegend").innerHTML=labels.map((l,i)=>`<div class="legend-item"><span class="legend-name"><i class="dot" style="background:${palette[i%palette.length]}"></i>${escapeHtml(l)}</span><span class="legend-time">${minutesLabel(values[i])} · ${Math.round(values[i]/total*100)}%</span></div>`).join("");
}
function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function updateFilter(){
 const el=document.getElementById("historyFilter"),current=el.value,subjects=[...new Set(sessions.map(s=>s.subject))].sort();
 el.innerHTML='<option value="all">All subjects</option>'+subjects.map(s=>`<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join("");
 el.value=subjects.includes(current)?current:"all";
}
function renderHistory(){
 updateFilter();const filter=document.getElementById("historyFilter").value;
 const list=sessions.filter(s=>filter==="all"||s.subject===filter).sort((a,b)=>b.date.localeCompare(a.date)||b.createdAt-a.createdAt);
 const root=document.getElementById("sessionList");
 if(!list.length){root.innerHTML='<div class="empty-list">No sessions yet. Add your first session above.</div>';return}
 root.innerHTML=list.map(s=>`<div class="session-row"><div><div class="session-title">${escapeHtml(s.subject)}</div>${s.note?`<div class="session-note">${escapeHtml(s.note)}</div>`:""}</div><div><div class="session-duration">${minutesLabel(s.minutes)}</div><div class="session-date">${dateObj(s.date).toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"})}</div></div><button class="delete-btn" data-id="${s.id}" aria-label="Delete session">Delete</button></div>`).join("");
}
function render(){updateStats();updateChart();renderHistory()}
document.getElementById("sessionForm").addEventListener("submit",e=>{
 e.preventDefault();const h=Number(document.getElementById("hours").value),m=Number(document.getElementById("minutes").value),mins=h*60+m;
 if(!Number.isInteger(h)||!Number.isInteger(m)||h<0||h>24||m<0||m>59||mins<1){document.getElementById("formMessage").textContent="Enter a valid duration greater than zero.";return}
 sessions.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),subject:document.getElementById("subject").value,minutes:mins,date:document.getElementById("studyDate").value,note:document.getElementById("note").value.trim(),createdAt:Date.now()});
 save();document.getElementById("hours").value="0";document.getElementById("minutes").value="0";document.getElementById("note").value="";document.getElementById("formMessage").textContent="Study session added!";
 render();
});
document.getElementById("sessionList").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(!b)return;sessions=sessions.filter(s=>s.id!==b.dataset.id);save();render()});
document.getElementById("historyFilter").addEventListener("change",renderHistory);
document.getElementById("chartRange").addEventListener("change",updateChart);
document.getElementById("clearAll").addEventListener("click",()=>{if(sessions.length&&confirm("Delete all study records from this browser?")){sessions=[];save();render()}});
document.getElementById("exportBtn").addEventListener("click",()=>{if(!sessions.length){alert("There are no study records to export yet.");return}const rows=[["Subject","Date","Minutes","Hours","Note"],...sessions.map(s=>[s.subject,s.date,s.minutes,(s.minutes/60).toFixed(2),s.note])];const csv=rows.map(r=>r.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="study-tracker.csv";a.click();URL.revokeObjectURL(a.href)});
document.getElementById("todayLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});
document.getElementById("studyDate").value=new Date().toISOString().slice(0,10);
render();
