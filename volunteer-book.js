// Get events from localStorage (seeded by calendar page), else create lightweight seed
let evs = JSON.parse(localStorage.getItem('rha_events')||'null');
if (!evs){
  const t = new Date(); const y=t.getFullYear(), m=t.getMonth();
  evs = []; for(let i=0;i<14;i++){const d=new Date(y,m,t.getDate()+i);evs.push({id:'sb_'+i,date:d.toISOString().slice(0,10),cat:'food',name:'Food Drive',loc:'Local Chapter',slots:20-Math.floor(Math.random()*15),going:5,time:'9:00 AM'})}
  localStorage.setItem('rha_events',JSON.stringify(evs));
}
const bookings = JSON.parse(localStorage.getItem('rha_bookings')||'[]');

let weekStart = new Date(); weekStart.setHours(0,0,0,0); weekStart.setDate(weekStart.getDate()-weekStart.getDay());
let selected = null;

function slotsLeft(ev){
  const booked = bookings.filter(b=>b.eventId===ev.id).reduce((s,b)=>s+b.qty,0);
  return Math.max(0, ev.slots - booked);
}

function renderWeek(){
  const end = new Date(weekStart); end.setDate(end.getDate()+6);
  document.getElementById('weekLabel').textContent = `${weekStart.toLocaleString('en',{month:'short',day:'numeric'})} – ${end.toLocaleString('en',{month:'short',day:'numeric'})}`;
  const dl = document.getElementById('dayList'); dl.innerHTML='';
  for(let i=0;i<7;i++){
    const d = new Date(weekStart); d.setDate(d.getDate()+i);
    const iso = d.toISOString().slice(0,10);
    const dayEvs = evs.filter(e=>e.date===iso);
    if (!dayEvs.length){
      const row = document.createElement('div'); row.className='day-row'; row.style.opacity='.45';
      row.innerHTML=`<div class="dr-date"><b>${d.getDate()}</b><span>${d.toLocaleString('en',{weekday:'short'})}</span></div><div class="dr-body"><h4>No drive scheduled</h4><p>Check next week or another date</p></div><span class="slot-pill full">—</span>`;
      dl.appendChild(row);
    } else {
      dayEvs.forEach(ev=>{
        const left = slotsLeft(ev);
        const row = document.createElement('div'); row.className='day-row';
        if (left===0) row.classList.add('full');
        if (selected && selected.id===ev.id) row.classList.add('selected');
        const pillCls = left===0?'full':(left<=5?'low':'');
        row.innerHTML = `<div class="dr-date"><b>${d.getDate()}</b><span>${d.toLocaleString('en',{weekday:'short'})}</span></div>
          <div class="dr-body"><h4>${ev.name}</h4><p>📍 ${ev.loc} · ⏰ ${ev.time}</p></div>
          <span class="slot-pill ${pillCls}">${left===0?'Full':left+' slots left'}</span>`;
        row.onclick = ()=>{ if(left===0) return; selected=ev; renderWeek(); showForm(); };
        dl.appendChild(row);
      });
    }
  }
}
function showForm(){
  if(!selected){ document.getElementById('noSel').style.display='block'; document.getElementById('bookForm').style.display='none'; return; }
  document.getElementById('noSel').style.display='none';
  document.getElementById('bookForm').style.display='block';
  document.getElementById('selInfo').innerHTML = `<b>${selected.name}</b><br>📅 ${new Date(selected.date).toDateString()} · ⏰ ${selected.time}<br>📍 ${selected.loc} · ${slotsLeft(selected)} slots left`;
}
document.getElementById('prevW').onclick=()=>{weekStart.setDate(weekStart.getDate()-7);renderWeek()};
document.getElementById('nextW').onclick=()=>{weekStart.setDate(weekStart.getDate()+7);renderWeek()};
document.getElementById('qm').onclick=()=>{const i=document.getElementById('bq');i.value=Math.max(1,parseInt(i.value)-1)};
document.getElementById('qp').onclick=()=>{const i=document.getElementById('bq');const max=slotsLeft(selected||{slots:1});i.value=Math.min(max,parseInt(i.value)+1)};

document.getElementById('bookForm').addEventListener('submit',(e)=>{
  e.preventDefault();
  const qty = parseInt(document.getElementById('bq').value);
  if (qty > slotsLeft(selected)){ alert('Not enough slots left!'); return; }
  const u = JSON.parse(localStorage.getItem('rha_user')||'null');
  bookings.push({eventId:selected.id,name:document.getElementById('bn').value,email:document.getElementById('be').value,phone:document.getElementById('bp').value,qty,note:document.getElementById('bnote').value,ts:Date.now(),user:u?u.email:null});
  localStorage.setItem('rha_bookings',JSON.stringify(bookings));
  document.getElementById('spMsg').textContent = `${qty} spot(s) reserved for ${selected.name} on ${new Date(selected.date).toDateString()}.`;
  document.getElementById('sp').classList.add('show');
  document.getElementById('bookForm').reset();
  document.getElementById('bq').value=1;
  renderWeek();
});

// auto-prefill if logged in
const user = JSON.parse(localStorage.getItem('rha_user')||'null');
if (user){ document.getElementById('bn').value=user.name||''; document.getElementById('be').value=user.email||''; }

// preselect event from URL
const evId = new URLSearchParams(location.search).get('event');
if (evId){ const ev = evs.find(e=>e.id===evId); if(ev){ selected=ev; weekStart = new Date(ev.date); weekStart.setDate(weekStart.getDate()-weekStart.getDay()); }}
renderWeek(); showForm();