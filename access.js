const accessReady=true,loggedIn=true,byline="Developed By Ugga TM'25053";
const localFiles=new Set();
const isPinned=id=>localFiles.has(id),isDisconnected=()=>false;
let storageReady=false;
function openStorage(){
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open(scopeKey+'library',1);
  request.onupgradeneeded=()=>{request.result.createObjectStore('bytes');request.result.createObjectStore('meta')};
  request.onblocked=()=>reject(new Error('Penyimpanan sedang dipakai.'));
  request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);
 })
}
const fileDb=openStorage();
async function transaction(table,mode,fn){
 const db=await fileDb;
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(table,mode),st=tx.objectStore(table);
  let result;try{result=fn(st)}catch(e){tx.abort();reject(e);return}
  tx.oncomplete=()=>resolve(result?.result);tx.onerror=tx.onabort=()=>reject(tx.error||Error('Penyimpanan tidak tersedia.'))
 })
}
async function storeFiles(files){
 for(const f of files)if(!(f.bytes instanceof Blob)||!validId(f.id))throw Error('Berkas tidak valid.');
 await transaction('bytes','readwrite',st=>{for(const f of files)st.put(f.bytes,f.id)});
 for(const f of files)localFiles.add(f.id);
}
async function discardBytes(ids){
 if(!ids.length)return;
 await transaction('bytes','readwrite',st=>{for(const id of ids)st.delete(id)});
 for(const id of ids)localFiles.delete(id);
}
async function fileBytes(id){
 const f=doc(id);if(!f)return;
 try{
  let blob=await transaction('bytes','readonly',st=>st.get(id));
  if(blob)return blob;
  notify('Berkas tidak ada di browser ini. Buka cadangan lengkap atau unggah ulang.');
 }catch(e){notify('Berkas belum bisa dibuka. Periksa izin dan ruang penyimpanan browser.')}
}
async function restoreStored(){
 try{
  const ids=await transaction('bytes','readonly',s=>s.getAllKeys());storageReady=true;
  for(const id of ids)localFiles.add(id);
  render();
 }catch{notify('Penyimpanan berkas tidak tersedia. Izinkan data situs di browser.')}
}
function updatePinnedPage(){}
function showAbout(){
 openSheet(sheetTitle('Tentang MaMinders')+'<div class="brandIntro">'+logo()+'<h2>MaMinders</h2>'+hint('Manage &amp; Reminders')+'<span class="byline">'+byline+'</span></div>'+
 hint('MaMinders · 0.7.0 alfa 1 · '+(nativeMode?'Android':hosted?'Web pribadi':'Web lokal'))+hint('Pembaca PDF menggunakan Mozilla PDF.js, Apache License 2.0.')+btn('Tutup','close','primary'));
}
function syncAppearance(){
 const b=document.querySelector('.tools [data-act=account]');
 if(b){b.setAttribute('aria-label','Akun dan perangkat');b.title='Akun dan perangkat';b.classList.toggle('pendingSync',!!cloudKey&&syncStatus!=='Tersinkron')}
}
function accountPanel(){
 const count=libraryFiles().filter(d=>isPinned(d.id)).length;
 openSheet(sheetTitle('Akun & perangkat')+'<div id="connection" class="accountBox">'+ic(hosted?'Cloud':'Monitor')+'<div style="min-width:0;overflow-wrap:anywhere"><b>'+safe(shownName()||(hosted?firebaseSession.name:'Mode lokal'))+'</b>'+(shownName()?hint(safe(hosted?firebaseSession.name:'Mode lokal')):'')+hint('<span id="syncMessage">'+safe(hosted?syncStatus:'Disimpan di browser ini')+'</span>')+'</div></div>'+
 (hosted?hint('Nama, agenda, kelompok, profil pengingat dan to-do disinkronkan. Hubungkan Drive di Library untuk membuka berkas lintas perangkat.')+btn('Sinkronkan sekarang','syncNow','primary'):hint('Mode lokal terpisah dari akun Google. Unduh cadangan sebelum memindahkan data.'))+
 menuRow('Download','Tersedia offline',count+' berkas di browser ini','openOffline')+
 menuRow('BriefcaseBusiness','Cadangan & pemulihan','Pindahkan agenda, to-do, dan berkas','backup')+
 '<a class="appReturn" href="./index.html">Kembali ke halaman awal</a>'+
 (hosted?btn('Keluar dari akun','signOutHere','link danger'):'')+
 hint('Gunakan perangkat pribadi. Keluar tidak menghapus salinan di browser.'));
}
