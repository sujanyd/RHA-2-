/* Calendar logic — events stored in localStorage; seeded once */
const CATS = [
  {key:'food', label:'Food Drive',     color:'#e07100', chip:'cat-food'},
  {key:'edu',  label:'Education',      color:'#2b6cff', chip:'cat-edu'},
  {key:'med',  label:'Medical Camp',   color:'#c0392b', chip:'cat-med'},
  {key:'tree', label:'Tree Plantation',color:'#0e7a3a', chip:'cat-tree'},
  {key:'blood',label:'Blood Donation', color:'#d62828', chip:'cat-blood'},
  {key:'meet', label:'Volunteer Meet', color:'#7a3fff', chip:'cat-meet'},
];

function seedEvents(){
  const existing = JSON.parse(localStorage.getItem('rha_events')||'null');
  if (existing) return existing;
  const today = new Date();
  const y = today.getFullYear(), m = today.getMonth();
  const mk = (d,cat,name,loc,slots,time) => ({
    id:`ev_${y}_${m}_${d}_${cat}`, date:new Date(y,m,d).toISOString().slice(0,10),
    cat, name, loc, slots, going:Math.max(0,40-slots), time, desc:`Join us for ${name} at ${loc}. Reporting time: ${time}.`
  });
  const seed = [
    mk(2,'food','Sunday Food Drive','Connaught Place, Delhi',24,'9:00 AM'),
    mk(5,'edu','Robin Hood Academy Class','Hauz Khas Slum',12,'4:00 PM'),
    mk(8,'food','Restaurant Pickup Drive','Khan Market',18,'10:00 AM'),
    mk(10,'tree','Tree Plantation Drive','Lodi Garden',30,'7:00 AM'),
    mk(12,'med','Free Medical Camp','Govt Hospital, Saket',8,'9:30 AM'),
    mk(15,'food','Independence Day Mega Drive','India Gate',60,'8:00 AM'),
    mk(17,'meet','Volunteer Orientation','RHA HQ',15,'6:00 PM'),
    mk(19,'food','Sunday Food Drive','Karol Bagh',20,'9:00 AM'),
    mk(22,'blood','Blood Donation Camp','Apollo Hospital',25,'10:00 AM'),
    mk(24,'edu','Mission Admission Scouting','Bhalswa',10,'11:00 AM'),
    mk(26,'food','Sunday Food Drive','Lajpat Nagar',22,'9:00 AM'),
    mk(28,'tree','Mangrove Plantation','Yamuna Bank',16,'6:30 AM'),
  ];
  // also add some for next month
  const nm = new Date(y,m+1,1);
  seed.push({id:'ev_next_1',date:new Date(nm.getFullYear(),nm.getMonth(),3).toISOString().slice(0,10),cat:'food',name:'Sunday Food Drive',loc:'Saket',slots:24,going:16,time:'9:00 AM',desc:'Join our weekly Sunday drive.'});
  seed.push({id:'ev_next_2',date:new Date(nm.getFullYear(),nm.getMonth(),10).toISOString().slice(0,10),cat:'edu',name:'Robin Hood Academy',loc:'Yamuna Bank',slots:14,going:6,time:'4:00 PM',desc:'Teach our kids — every story matters.'});
  localStorage.setItem('rha_events',JSON.stringify(seed));
  return seed;
}

const events = seedEvents();
let active = new Date();
let activeCats = new Set(CATS.map(c=>c.key));
let view = 'month';
let search = '';

// --- Filters ---
const fl = document.getElementById('filterList');
CATS.forEach(c=>{
  const l = document.createElement('label');
  l.innerHTML = `<input type="checkbox" checked data-cat="${c.key}"><span class="dot" style="background:${c.color}"></span> ${c.label}`;
  fl.appendChild(l);
});
fl.addEventListener('change',(e)=>{
  if (e.target.matches('input[type=checkbox]')){
    const k = e.target.dataset.cat;
    if (e.target.checked) activeCats.add(k); else activeCats.delete(k);
    render();
  }
});

// --- View toggle ---
document.querySelectorAll('.vbtn').forEach(b=>b.addEventListener('click',()=>{
  document.querySelectorAll('.vbtn').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');
  view = b.dataset.view;
  document.getElementById('monthView').style.display = view==='month'?'block':'none';
  document.getElementById('listView').style.display  = view==='list' ?'flex' :'none';
  render();
}));

// --- Nav ---
document.getElementById('prevM').onclick = ()=>{ active.setMonth(active.getMonth()-1); render(); };
document.getElementById('nextM').onclick = ()=>{ active.setMonth(active.getMonth()+1); render(); };
document.getElementById('todayBtn').onclick = ()=>{ active = new Date(); render(); };
document.getElementById('searchEv').addEventListener('input',(e)=>{ search = e.target.value.toLowerCase(); render(); });

// --- Modal ---
const modal = document.getElementById('evModal');
document.getElementById('evClose').onclick = ()=> modal.style.display='none';
modal.addEventListener('click',(e)=>{ if(e.target===modal) modal.style.display='none'; });

function openEv(ev){
  const cat = CATS.find(c=>c.key===ev.cat);
  document.getElementById('mCat').textContent = cat.label;
  document.getElementById('mCat').style.background = cat.color+'22';
  document.getElementById('mCat').style.color = cat.color;
  document.getElementById('mName').textContent = ev.name;
  document.getElementById('mMeta').textContent = `📍 ${ev.loc} · 📅 ${new Date(ev.date).toDateString()} · ⏰ ${ev.time}`;
  document.getElementById('mDesc').textContent = ev.desc;
  document.getElementById('mSlots').textContent = ev.slots;
  document.getElementById('mGoing').textContent = ev.going;
  document.getElementById('mBook').href = `../volunteer-book.html?event=${ev.id}`;
  modal.style.display='grid';
}

// --- Render ---
function filtered(){
  return events.filter(e=>activeCats.has(e.cat) && (!search || e.name.toLowerCase().includes(search) || e.loc.toLowerCase().includes(search)));
}
function eventsOn(d){
  const iso = d.toISOString().slice(0,10);
  return filtered().filter(e=>e.date===iso);
}
function render(){
  const monthName = active.toLocaleString('en',{month:'long',year:'numeric'});
  document.getElementById('monthLabel').textContent = monthName;
  // Stats
  const y=active.getFullYear(),m=active.getMonth();
  const all = filtered();
  const inMonth = all.filter(e=>{const d=new Date(e.date);return d.getFullYear()===y && d.getMonth()===m;});
  const now = new Date(); now.setHours(0,0,0,0);
  document.getElementById('qsTotal').textContent = all.length;
  document.getElementById('qsUp').textContent = all.filter(e=>new Date(e.date)>=now).length;
  document.getElementById('qsDone').textContent = all.filter(e=>new Date(e.date)<now).length;
  document.getElementById('qsMon').textContent = inMonth.length;

  if (view==='month'){
    const grid = document.getElementById('calGrid');
    grid.innerHTML='';
    const first = new Date(y,m,1);
    const startOffset = first.getDay();
    const daysInMonth = new Date(y,m+1,0).getDate();
    const totalCells = Math.ceil((startOffset+daysInMonth)/7)*7;
    const today = new Date(); today.setHours(0,0,0,0);
    for (let i=0;i<totalCells;i++){
      const d = new Date(y,m,1-startOffset+i);
      const cell = document.createElement('div');
      cell.className='cell';
      const otherMonth = d.getMonth()!==m;
      if (otherMonth) cell.classList.add('other');
      if (d.getTime()===today.getTime()) cell.classList.add('today');
      const num = document.createElement('div'); num.className='daynum'; num.textContent=d.getDate();
      cell.appendChild(num);
      eventsOn(d).forEach(ev=>{
        const c = CATS.find(x=>x.key===ev.cat);
        const chip = document.createElement('div');
        chip.className=`evchip ${c.chip}`;
        chip.textContent = `${ev.time.split(' ')[0]} ${ev.name}`;
        chip.title = ev.name;
        chip.onclick = (e)=>{ e.stopPropagation(); openEv(ev); };
        cell.appendChild(chip);
      });
      grid.appendChild(cell);
    }
  } else {
    const lv = document.getElementById('listView');
    lv.innerHTML='';
    const upcoming = filtered().filter(e=>new Date(e.date)>=new Date(new Date().setHours(0,0,0,0))).sort((a,b)=>new Date(a.date)-new Date(b.date));
    if (!upcoming.length){ lv.innerHTML='<p style="color:#777;text-align:center;padding:2rem">No upcoming events match your filters.</p>'; return; }
    upcoming.forEach(ev=>{
      const d = new Date(ev.date);
      const item = document.createElement('div');
      item.className='list-item';
      item.innerHTML = `
        <div class="li-date">
          <b>${d.getDate()}</b><span>${d.toLocaleString('en',{month:'short'})}</span>
        </div>
        <div class="li-body">
          <h4>${ev.name}</h4>
          <p>📍 ${ev.loc} · ⏰ ${ev.time} · ${ev.slots} slots left</p>
        </div>
        <a class="li-cta" href="../volunteer-book.html?event=${ev.id}">Book</a>`;
      item.addEventListener('click',(e)=>{ if(!e.target.closest('.li-cta')) openEv(ev); });
      lv.appendChild(item);
    });
  }
}
render();
