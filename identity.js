// Unset means the name has never been offered. An empty string records a skip.
const formatAlias=raw=>typeof raw==='string'?raw.normalize('NFC').replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/gu,'').trim().replace(/\s+/gu,' ').slice(0,40):'';
const aliasValue=()=>hosted?db.alias:fetchLocal('profile.alias');
const shownName=()=>formatAlias(aliasValue());
let offered=false,accountLoaded=false;
function welcomeLine(){
 const n=shownName();
 return n?'<p class="helloName" dir="auto" title="'+safe(n)+'">Halo, '+safe(n)+'</p>':''
}
function profileEntry(){
 return btn('<span class="avatar">'+ic('Person')+'</span><span class="grow"><strong>'+safe(shownName()||'Nama tampilan')+'</strong><small>'+
  (shownName()?'Ubah nama':'Tambahkan nama')+(hosted?' · Akun Google':' · Profil lokal')+'</small></span>'+ic('ChevronRight'),'renameMe','profileEntry','aria-label="Ubah nama tampilan"')
}
icons.Person='<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 7 0 0 1 16 0v1"/>';
function namePanel(first=false){
 const description=hosted?'Nama ini hanya dipakai di MaMinders dan mengikuti akunmu di perangkat lain.':'Nama ini hanya dipakai untuk profil lokal di perangkat ini.';
 const title=first?'<div class="profileWelcome">'+logo()+'<h2 id="dialogtitle">Mau dipanggil apa?</h2></div>':managerHeading('Nama tampilan','settings');
 openSheet(title+'<form id="aliasForm" class="aliasForm">'+
 '<label><span class="labels">Nama panggilan</span><input class="field" maxlength="40" id="aliasText" placeholder="Contoh: Ugga" autocomplete="nickname" enterkeyhint="done" value="'+safe(shownName())+'"></label>'+
 '<div class="aliasInfo"><span>'+description+'</span><small id="charCount"></small></div>'+
 '<button class="primary" type="submit">Simpan nama</button>'+
 (first?btn('Lewati','skipName','link'):shownName()?btn('Hapus nama','clearName','link'):btn('Batal','settings','link'))+'</form>');
 const field=$('aliasText');
 const count=()=>{$('charCount').textContent=field.value.length+'/40';field.setCustomValidity('')};
 field.oninput=count;count();
 $('aliasForm').onsubmit=e=>{
  e.preventDefault();
  const value=formatAlias(field.value);
  if(!value){notify('Isi nama atau pilih opsi di bawah tombol simpan.');field.focus();return}
  finishName(value)
 }
}
function finishName(name){
 if(hosted){
  db.alias=name;
  if(!persist())return;
 }else if(!writeLocal('profile.alias',name))return notify('Penyimpanan lokal tidak tersedia.');
 offered=true;closeSheet();render();
 if(hosted)scheduleSync(0);
 notify(name?'Halo, '+name+'!':'Kamu bisa mengatur nama di Pengaturan.')
}
function offerAlias(){
 if(offered||!hosted||!accountLoaded||typeof aliasValue()==='string'||dlg.open||moving||document.hidden||tab!=='home')return;
 offered=true;namePanel(true)
}
dlg.addEventListener('close',()=>setTimeout(offerAlias,50));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)offerAlias()});
Object.assign(deskActions,{renameMe:()=>namePanel(false),skipName:()=>finishName(''),clearName:()=>finishName('')});
