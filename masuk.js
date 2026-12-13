import {configured,connect} from './akun.js';
const $=id=>document.getElementById(id),go=$('google'),note=$('note'),change=$('change'),local=$('local');
let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});
$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
const colours={'Giok':'#28664d','Samudra':'#16627f','Nila':'#5152a3','Anggrek':'#8e477b','Terakota':'#a14630','Kopi':'#745239'};
function paint(c){
 if(!/^#[0-9a-f]{6}$/i.test(c||''))c=colours.Giok;
 const rgb=c.slice(1).match(/../g).map(n=>parseInt(n,16));
 const factor=Math.min(1,103/Math.max(1,.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]));
 document.body.style.setProperty('--c','rgb('+rgb.map(x=>Math.round(x*factor)).join(',')+')');
 document.querySelectorAll('.palette button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c===c)));
}
for(const [name,c] of Object.entries(colours)){
 const b=document.createElement('button');b.title=name;b.dataset.c=c;b.setAttribute('aria-label','Tema '+name);
 b.innerHTML='<i style="background:'+c+'"></i>';
 b.onclick=()=>{paint(c);try{localStorage.setItem('maminders-accent',c)}catch{}};
 document.querySelector('.palette').append(b)
}
try{paint(localStorage.getItem('maminders-accent'))}catch{paint()}
if(location.protocol!=='file:')configured().then(async cfg=>{
 if(!cfg)return;
 const provider=await connect(cfg);
 const refresh=()=>{
  const user=provider.session.currentUser;
  go.hidden=false;go.textContent=user?'Buka akun saya →':'Masuk dengan Google';
  change.hidden=!user;
  local.className='link';local.textContent='Gunakan mode lokal';
  note.textContent=user?'Masuk sebagai '+user.email:'Agenda dan to-do tersinkron setelah masuk. Berkas tetap di perangkat.'
 };
 provider.auth.onAuthStateChanged(provider.session,refresh);
 go.onclick=async()=>{
  go.disabled=true;
  try{
   if(!provider.session.currentUser)await provider.login();
   location.assign('./app.html?mode=google')
  }catch(e){
   note.textContent=e.code==='auth/unauthorized-domain'?'Daftarkan domain ini di Authorized domains Firebase.':e.code==='auth/popup-closed-by-user'?'Masuk dibatalkan.':'Masuk gagal. Periksa koneksi, pop-up dan pengaturan Google di Firebase.'
  }finally{go.disabled=false}
 };
 change.onclick=async()=>{await provider.signOut();refresh()}
}).catch(()=>{note.textContent='Layanan akun belum tersedia. Mode lokal tetap bisa dipakai.'})
