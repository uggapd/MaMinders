// Drive enforces permissions. Sharing a link never silently changes access.
function gdUrl(f){
 try{
  const u=new URL(f.webViewLink);
  if(u.protocol==='https:'&&['drive.google.com','docs.google.com'].includes(u.hostname))return u.href
 }catch{}
 return 'https://drive.google.com/'+(gdIsDir(f)?'drive/folders/':'file/d/')+encodeURIComponent(f.id)
}
function gdLinkPanel(id){
 openSheet(sheetTitle(gdBy(id).name)+hint('Buka dengan akun yang memiliki izin.')+btn('Buka di Google Drive','gdOpen','primary',valAttr(id)))
}
async function gdPerms(id){
 let page='',list=[];
 do{
  const q=new URLSearchParams({fields:'nextPageToken,permissions(id,type,role,emailAddress,displayName,pendingOwner,allowFileDiscovery)',pageSize:'100'});
  if(page)q.set('pageToken',page);
  const r=await gdCall('/'+id+'/permissions?'+q);
  list.push(...(r.permissions||[]));page=r.nextPageToken
 }while(page);
 return list
}
const gdPermName=p=>p.type==='anyone'?'Siapa saja dengan tautan':p.emailAddress||p.displayName||p.type;
const gdRole=p=>p.pendingOwner?'Menunggu penerimaan':({owner:'Pemilik',writer:'Editor',reader:'Pembaca',commenter:'Pemberi komentar'})[p.role]||p.role;
async function gdShare(id){
 const f=gdBy(id),perms=await gdPerms(id);
 const any=perms.find(p=>p.type==='anyone');
 openSheet(sheetTitle('Bagikan dan kelola akses')+hint(safe(f.name))+
  '<div class="stack">'+input('gdUrl','Tautan Drive',gdUrl(f),'url','readonly')+btn(nativeMode?'Bagikan tautan':'Salin tautan','gdLink','secondary',valAttr(id))+
  (any?hint('Tautan aktif · '+safe(gdRole(any))):hint('Menyalin tautan tidak mengubah izin.')+
  (!f.properties?.inboxFor?btn('Aktifkan tautan baca publik','gdPublic','secondary',valAttr(id)):''))+'</div>'+
  caption('Penerima akses')+perms.map(p=>'<div class="gdAccess"><span>'+safe(gdPermName(p))+' · '+safe(gdRole(p))+'</span>'+
  (p.role!=='owner'&&f.ownedByMe?btn('Cabut','gdRevoke','link danger',valAttr(id)+' data-perm="'+safe(p.id)+'" data-label="'+safe(gdPermName(p))+'"'):'')+'</div>').join('')+
  hint('Izin dari folder induk mungkin harus diubah di induknya. Salinan yang sudah diunduh tetap ada.')+
  caption('Undang melalui email')+input('gdEmail','Akun Google','','email','autocomplete="off" maxlength="254"')+
  select('gdRole','Peran',{reader:'Pembaca',writer:'Editor'},'reader')+
  hint('Editor bisa mengubah isi dan mungkin membagikannya lagi. Untuk meninjau materi lebih dulu, gunakan Kotak kiriman.')+
  btn('Tinjau undangan','gdInvite','primary',valAttr(id)))
}
function gdAsk(id,title,body,act,label,extra=''){
 openSheet(sheetTitle(title)+hint('<strong>'+safe(gdBy(id).name)+'</strong>')+hint(safe(body))+btn(label,act,'primary',valAttr(id)+' '+extra)+btn('Batal','close'))
}
function gdEmail(){
 const email=val('gdEmail').trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!$('gdEmail').checkValidity()||email===firebaseSession.name?.toLowerCase()){
  notify('Isi alamat email Google penerima yang berbeda.');return ''
 }
 return email
}
function gdInvite(id){
 const email=gdEmail();if(!email)return;
 const writer=val('gdRole')==='writer';
 gdAsk(id,'Kirim undangan?',email+' akan menerima akses '+(writer?'editor. Perubahan bisa langsung terlihat oleh pengguna lain.':'baca.'),'gdGrant','Kirim undangan','data-email="'+safe(email)+'" data-role="'+(writer?'writer':'reader')+'"')
}
async function gdGrant(id,email,role,transfer=false){
 const perms=await gdPerms(id);
 const existing=perms.find(p=>p.emailAddress?.toLowerCase()===email);
 if(existing?.role==='owner')throw Error('Penerima sudah menjadi pemilik.');
 if(existing?.pendingOwner&&!transfer)throw Error('Selesaikan serah terima di Google Drive lebih dulu.');
 const changes={role,...(transfer?{pendingOwner:true}:{})};
 const path='/'+id+'/permissions';
 if(existing)await gdCall(path+'/'+encodeURIComponent(existing.id),'PATCH',changes);
 else await gdCall(path+'?sendNotificationEmail=true','POST',{type:'user',emailAddress:email,...changes})
}
async function gdAfterAccess(id){
 await gdLoad();await gdShare(id);notify('Periksa daftar akses terbaru.')
}
async function gdInbox(id){
 const target=gdBy(id);
 let inbox=gdList.find(x=>x.ownedByMe&&x.properties?.inboxFor===id&&!gdHidden(x));
 if(!inbox){
  const root=await gdEnsure();
  if(gdRoot().shared)throw Error('Folder induk MaMinders dibagikan. Jadikan induk pribadi di Drive sebelum membuat kotak kiriman.');
  inbox=await gdNewDir({name:'Kiriman · '+target.name,symbol:'Upload'},root,{inboxFor:id})
 }
 driveView='mine';gdGo(inbox.id);
 openSheet(sheetTitle('Kotak kiriman')+hint('Folder terpisah untuk '+safe(target.name)+'. Undang pengirim sebagai editor di sini. Mereka dapat melihat dan mengubah kiriman satu sama lain.')+
 hint('Tinjau isinya lalu pindahkan materi yang disetujui ke folder tujuan. Gunakan Google Drive untuk kiriman dari luar MaMinders.')+
 btn('Kelola kontributor','gdShare','primary',valAttr(inbox.id))+btn('Buka di Google Drive','gdOpen','secondary',valAttr(inbox.id)))
}
function gdTransferList(id){
 return gdList.filter(x=>!gdHidden(x)&&gdInside(x,id)).sort((a,b)=>gdPath(b).length-gdPath(a).length)
}
function gdHandover(id){
 const rows=gdTransferList(id),mine=rows.filter(x=>x.ownedByMe);
 openSheet(sheetTitle('Serah terima kepemilikan')+hint(safe(gdBy(id).name))+
 hint('Khusus antar akun Google pribadi. '+mine.length+' item milikmu yang terlihat di MaMinders akan diusulkan satu per satu. '+(rows.length-mine.length)+' item milik orang lain dilewati. Periksa juga file di luar aplikasi dan kotak kiriman terpisah.')+
 hint('Penerima mendapat hak editor dan perlu menerima pengalihan di Google Drive. Untuk sekadar menambah pengelola, gunakan Bagikan dan pilih Editor.')+
 input('gdEmail','Email penerus','','email','maxlength="254"')+btn('Tinjau serah terima','gdReview','primary',valAttr(id)))
}
let gdPlan=null;
function gdReview(id){
 const email=gdEmail();if(!email)return;
 const items=gdTransferList(id).filter(x=>x.ownedByMe);
 gdPlan={id,email,items};
 openSheet(sheetTitle('Konfirmasi serah terima')+hint('Berikan izin editor dan ajukan kepemilikan kepada <strong>'+safe(email)+'</strong> untuk '+items.length+' item berikut. Setelah diterima, kendali ada pada pemilik baru.')+
 '<details><summary>Periksa daftar</summary>'+items.map(f=>hint(safe(f.name))).join('')+'</details>'+
 btn('Kirim permintaan','gdTransfer','primary',valAttr(id))+btn('Batal','close'))
}
async function gdTransfer(id){
 if(gdPlan?.id!==id)return;
 const {items,email}=gdPlan;gdPlan=null;
 const fail=[];let success=0;
 for(const f of items){
  if(f.id===id&&fail.length){fail.push(f.name+' (induk ditunda)');break}
  try{await gdGrant(f.id,email,'writer',true);success++}
  catch(e){fail.push(f.name+' · '+e.message)}
 }
 openSheet(sheetTitle('Status serah terima')+hint(success+' permintaan diproses untuk '+safe(email)+'. Cek penerimaan per item di Google Drive. Akses editor dapat tetap ada jika pengalihan belum diterima.')+
 (fail.length?hint('Belum berhasil')+fail.map(x=>hint(safe(x))).join(''):'')+btn('Buka Drive','gdOpen','secondary',valAttr(id)))
}
Object.assign(deskActions,{
 gdOpen:id=>Device.open(gdUrl(gdBy(id))),
 gdLink:async id=>{
  const url=gdUrl(gdBy(id));if(nativeMode)return Device.share(url);
  try{await navigator.clipboard.writeText(url);notify('Tautan disalin.')}catch{$('gdUrl').select();notify('Salin teks yang dipilih.')}
 },
 gdShare:id=>driveJob(()=>gdShare(id)),gdInvite,
 gdGrant:(id,b)=>driveJob(async()=>{await gdGrant(id,b.dataset.email,b.dataset.role);await gdAfterAccess(id)}),
 gdPublic:id=>gdAsk(id,'Aktifkan tautan publik?','Siapa saja yang menerima tautan dapat membaca dan mengunduh isi yang mewarisi izin ini tanpa masuk. Periksa apakah materi boleh dibagikan.','gdPublish','Aktifkan akses baca'),
 gdPublish:id=>driveJob(async()=>{
  await gdCall('/'+id+'/permissions','POST',{role:'reader',type:'anyone',allowFileDiscovery:false});await gdAfterAccess(id)
 }),
 gdRevoke:(id,b)=>gdAsk(id,'Cabut izin?',b.dataset.label+'. Izin lain yang masih berlaku tidak ikut dicabut.','gdRemove','Cabut akses','data-perm="'+safe(b.dataset.perm)+'"'),
 gdRemove:(id,b)=>driveJob(async()=>{await gdCall('/'+id+'/permissions/'+encodeURIComponent(b.dataset.perm),'DELETE');await gdAfterAccess(id)}),
 gdInbox:id=>gdAsk(id,'Buka kotak kiriman?','Buat atau buka folder terpisah di Drive Saya. Kamu bisa mengundang kontributor setelahnya.','gdInboxGo','Lanjutkan'),
 gdInboxGo:id=>driveJob(()=>gdInbox(id)),gdHandover,gdReview,gdTransfer:id=>driveJob(()=>gdTransfer(id))
});
