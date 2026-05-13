let mode='login';
const $=(id)=>document.getElementById(id);
const users = ()=>JSON.parse(localStorage.getItem('rha_users')||'[]');
const saveUsers=(u)=>localStorage.setItem('rha_users',JSON.stringify(u));
const setUser=(u)=>localStorage.setItem('rha_user',JSON.stringify(u));
const currentUser = ()=>JSON.parse(localStorage.getItem('rha_user')||'null');
function showError(m){const e=$('authErr');e.textContent=m;e.classList.add('show');setTimeout(()=>e.classList.remove('show'),4000)}
function logout(){localStorage.removeItem('rha_user');renderState()}
window.logout=logout;
function renderState(){
  const u = currentUser();
  $('loggedView').style.display = u?'block':'none';
  $('authView').style.display = u?'none':'block';
  if (u){ $('lvEmail').textContent = u.email; }
}
document.querySelectorAll('.auth-tab').forEach(t=>t.onclick=()=>{
  document.querySelectorAll('.auth-tab').forEach(x=>x.classList.remove('active'));
  t.classList.add('active'); mode=t.dataset.tab;
  $('nameFg').style.display = mode==='signup'?'flex':'none';
  $('confFg').style.display = mode==='signup'?'flex':'none';
  $('authBtn').textContent = mode==='signup'?'Create Account':'Login';
  $('authTitle').textContent = mode==='signup'?'Join the movement':'Welcome back';
  $('authLead').textContent = mode==='signup'?'Create your free Robin account.':'Log in to manage your bookings and check-ins.';
});
$('authForm').addEventListener('submit',(e)=>{
  e.preventDefault();
  const email=$('aemail').value.trim().toLowerCase(), pass=$('apass').value;
  if (!/.+@.+\..+/.test(email)) return showError('Please enter a valid email');
  if (pass.length<6) return showError('Password must be at least 6 characters');
  const list=users();
  if (mode==='signup'){
    const name=$('aname').value.trim(), conf=$('aconf').value;
    if (!name) return showError('Please enter your full name');
    if (pass!==conf) return showError('Passwords do not match');
    if (list.find(u=>u.email===email)) return showError('An account with this email already exists');
    const u = {name,email,pass,createdAt:Date.now()};
    list.push(u); saveUsers(list); setUser({name,email}); renderState();
  } else {
    const u = list.find(x=>x.email===email && x.pass===pass);
    if (!u) return showError('Invalid email or password');
    setUser({name:u.name,email:u.email}); renderState();
  }
});
renderState();