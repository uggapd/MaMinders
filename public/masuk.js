import {configured,connect} from './akun.js';
const $=id=>document.getElementById(id),go=$('google'),note=$('note'),change=$('change'),local=$('local');
let installPrompt;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;$('install').hidden=false});
$('install').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;$('install').hidden=true}};
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
function refreshTheme(){
 let colour='#28664d';
 try{colour=localStorage.getItem('maminders-accent')||colour}catch{}
 document.body.style.setProperty('--c',themeInk(colour));paintBrand(colour)
}
refreshTheme();
window.addEventListener('pageshow',refreshTheme);
window.addEventListener('storage',refreshTheme);
if(location.protocol!=='file:')configured().then(async cfg=>{
 if(!cfg)return;
 const provider=await connect(cfg);
 const refresh=()=>{
  const user=provider.session.currentUser;
  go.hidden=false;go.textContent=user?'Buka akun saya →':'Masuk dengan Google';
  change.hidden=!user;
  local.className='link';local.textContent='Gunakan mode lokal';
  note.textContent=user?'Masuk sebagai '+user.email:'Nama, agenda, dan to-do tersinkron setelah masuk. Hubungkan Drive di Library untuk berbagi berkas.'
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
