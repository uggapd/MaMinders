// Keep the access token only in the active page. Drive is the source for file metadata and content.
const gdBase='https://www.googleapis.com',gdFolder='application/vnd.google-apps.folder';
const gdFields='id,name,description,parents,mimeType,size,modifiedTime,version,trashed,explicitlyTrashed,properties,webViewLink,ownedByMe,shared,capabilities(canEdit,canShare,canTrash,canAddChildren,canDownload)';
let driveView='',gdHere='',gdToken='',gdBusy=false,gdList=[],gdQuery='',gdTrash=false,gdError='',gdLoaded=false;
const gdBy=id=>gdList.find(x=>x.id===id),gdParent=f=>f?.parents?.[0]||'',gdIsDir=f=>f?.mimeType===gdFolder;
const gdRoot=()=>gdList.find(x=>x.ownedByMe&&x.properties?.root==='1'&&!x.trashed&&gdIsDir(x));
const gdStyle=f=>({name:f.name,tint:f.properties?.tint,symbol:f.properties?.symbol,note:f.description});
function gdPath(f){
 const path=[],seen=new Set();
 while(f&&!seen.has(f.id)&&!f.properties?.root){seen.add(f.id);path.unshift(f);f=gdBy(gdParent(f))}
 return path
}
const gdInside=(f,id)=>gdPath(f).some(x=>x.id===id);
const gdAcademic=f=>gdPath(f).some(x=>x.properties?.space==='1');
const gdHidden=f=>gdPath(f).some(x=>x.trashed);
const gdWritable=f=>gdIsDir(f)&&f.capabilities?.canAddChildren&&!gdHidden(f);
const gdDirs=()=>gdList.filter(f=>gdWritable(f)&&!f.properties?.root);
function gdRefreshUI(){if(tab==='library')render()}
async function driveJob(work){
 if(gdBusy)return notify('Tunggu proses Drive selesai.');
 gdBusy=true;gdError='';gdRefreshUI();
 try{await work()}catch(e){
  gdError=e.message==='Failed to fetch'?'Drive tidak terjangkau. Periksa internet, lalu muat ulang.':e.message||'Coba hubungkan kembali.';
  notify(gdError)
 }finally{gdBusy=false;gdRefreshUI()}
}
async function gdCall(path='',method='GET',body=null,mode='json'){
 if(!gdToken)throw Error('Hubungkan Drive lebih dulu.');
 const url=path.startsWith('https:')?new URL(path):new URL(gdBase+'/drive/v3/files'+path);
 if(url.origin!==gdBase)throw Error('Alamat unggah tidak valid.');
 const headers={Authorization:'Bearer '+gdToken};
 if(body instanceof Blob){if(body.type)headers['Content-Type']=body.type}
 else if(body){headers['Content-Type']='application/json; charset=UTF-8';body=JSON.stringify(body)}
 const r=await fetch(url,{method,body,headers,credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok){
  const data=await r.json().catch(()=>({})),reason=data.error?.errors?.[0]?.reason;
  if(r.status===401){gdToken='';gdLoaded=false;throw Error('Sesi Drive habis. Hubungkan kembali.')}
  if(reason==='accessNotConfigured'||data.error?.details?.some(x=>x.reason==='SERVICE_DISABLED'))throw Error('Aktifkan Google Drive API pada proyek Firebase MaMinders.');
  if(reason==='storageQuotaExceeded')throw Error('Ruang Drive penuh.');
  throw Error(({403:'Izin Drive tidak cukup atau kuota terlampaui.',404:'Berkas tidak ditemukan atau aksesnya sudah dicabut.',429:'Terlalu banyak permintaan. Coba lagi nanti.'})[r.status]||'Permintaan Drive gagal ('+r.status+'). Coba muat ulang.')
 }
 if(mode==='location')return r.headers.get('Location');
 if(mode==='bytes')return r.blob();
 return r.status===204?null:r.json()
}
async function gdLoad(){
 const rows=[];let page='';
 do{
  const q=new URLSearchParams({q:"properties has { key='maminders' and value='v7' }",spaces:'drive',pageSize:'1000',fields:'nextPageToken,files('+gdFields+')'});
  if(page)q.set('pageToken',page);
  const result=await gdCall('?'+q);
  rows.push(...(result.files||[]).filter(f=>/^[a-z0-9_-]+$/i.test(f.id)));page=result.nextPageToken
 }while(page);
 gdList=rows;gdLoaded=true;
 if(!gdBy(gdHere)||gdHidden(gdBy(gdHere)))gdHere=''
}
async function gdConnect(){
 if(!hosted)return accountPanel();
 if(!gdToken)gdToken=await firebaseSession.driveToken();
 await gdLoad()
}

function storageTabs(){
 return '<div class="gdTabs" role="group" aria-label="Penyimpanan">'+[['','Perangkat'],['mine','Drive Saya'],['space','Drive Akademik Ugga']].map(([id,label])=>chip(label,'driveTab',id,id===driveView)).join('')+'</div>'
}
function driveTab(id){
 if(gdBusy)return notify('Tunggu proses Drive selesai.');
 driveView=id;gdHere='';gdQuery='';gdTrash=false;gdError='';gdRefreshUI();
 if(id&&gdToken)driveJob(gdLoad)
}
function gdGo(id){
 gdHere=id;gdTrash=false;gdQuery='';if(dlg.open)closeSheet();gdRefreshUI();window.scrollTo(0,0)
}
function driveBack(){
 if(gdBusy)return;
 if(gdTrash||gdQuery)return gdGo(gdHere);
 if(!gdHere)return driveTab('');
 const parent=gdBy(gdParent(gdBy(gdHere)));
 gdGo(parent&&!parent.properties?.root?parent.id:'')
}
function gdTile(f){
 const directory=gdIsDir(f),style=gdStyle(f);
 const info=[f.shared?'Dibagikan':'',directory?style.note||(f.properties?.inboxFor?'Kotak kiriman':'Folder'):formatSize(+f.size||0),!directory&&isPinned('gd'+f.id)?'Salinan lokal':''].filter(Boolean).join(' · ');
 return '<div class="folderWrap">'+btn((directory?folderBadge(style):fileIcon(f))+'<span><strong>'+safe(f.name)+'</strong><small>'+safe(info)+'</small></span>',gdTrash?'gdMenu':directory?'gdGo':'gdRead','folderCard',valAttr(f.id)+(directory&&!gdTrash?' data-dest="'+safe(f.id)+'"':''))+btn(ic('More'),'gdMenu','iconbtn folderMenu',valAttr(f.id)+' aria-label="Opsi '+safe(f.name)+'"')+'</div>'
}
function gdRows(){
 const root=gdRoot(),space=driveView==='space',term=gdQuery.toLocaleLowerCase('id').trim();
 const list=gdList.filter(f=>{
  if(f.properties?.root)return false;
  if(gdTrash)return f.explicitlyTrashed;
  if(gdHidden(f)||gdAcademic(f)!==space)return false;
  if(term)return (!gdHere||f.id!==gdHere&&gdInside(f,gdHere))&&(f.name+' '+(f.description||'')).toLocaleLowerCase('id').includes(term);
  if(gdHere)return gdParent(f)===gdHere;
  return space?f.properties?.space==='1'||!gdBy(gdParent(f)):gdParent(f)===root?.id||!gdBy(gdParent(f))||!!gdBy(gdParent(f))?.properties?.root
 }).sort((a,b)=>Number(gdIsDir(b))-Number(gdIsDir(a))||a.name.localeCompare(b.name,'id'));
 return list.length?'<div class="folderGrid gdGrid">'+list.map(gdTile).join('')+'</div>':hint(term?'Tidak ada hasil.':gdTrash?'Sampah Drive MaMinders kosong.':space&&!gdHere?'Buat ruang pertama untuk menyusun materi lintas angkatan.':'Folder kosong. Tambahkan folder atau unggah berkas.')
}
function cloudView(){
 const here=gdBy(gdHere),space=driveView==='space',top=space&&!here;
 const ready=gdToken&&gdLoaded,canAdd=!here||gdWritable(here);
 const status=(gdBusy?'<p class="gdStatus" role="status">Memproses Drive…</p>':'')+(gdError?'<p class="gdStatus" role="alert">'+safe(gdError)+'</p>':'');
 const head='<div class="intro"><div><h1>Library</h1>'+btn(ic('Cloud')+' '+safe(hosted?firebaseSession.name:'Profil lokal'),'account','cloudLink')+'</div>'+(ready?btn('Perbarui','gdReload','secondary'):'')+'</div>'+storageTabs()+status;
 if(!ready)return head+'<section class="gdWelcome">'+ic(space?'BookOpen':'Cloud')+'<h2>'+(space?'Drive Akademik Ugga':'Drive Saya')+'</h2>'+hint(space?'Susun materi per semester, undang pengelola dan bagikan tautan baca. Ruang baru bersifat pribadi.':'Unggah dari HP dan buka di laptop dengan akun yang sama. Hanya berkas yang diberi akses ke MaMinders yang bisa dibaca aplikasi.')+btn(hosted?'Hubungkan Google Drive':'Masuk dengan Google',hosted?'gdReload':'account','primary')+hint('Berkas lama tetap di Perangkat. Pilih ⋯ lalu Salin ke Drive untuk memindahkannya ke cloud tanpa menghapus sumber.')+'</section>';
 return head+'<div class="gdBar">'+(here||gdTrash?btn(ic('ChevronLeft')+' Kembali','driveBack','link'):'')+'<h2>'+safe(gdTrash?'Sampah Drive':here?gdPath(here).map(x=>x.name).join(' / '):space?'Drive Akademik Ugga':'MaMinders')+'</h2>'+(here&&!gdTrash?btn(ic('More'),'gdMenu','iconbtn',valAttr(gdHere)+' aria-label="Opsi folder aktif"'):'')+'</div>'+
 (!gdTrash?'<label class="searchDoc">'+ic('Search')+'<input id="gdQuery" type="search" autocomplete="off" placeholder="Cari di '+(here?'folder ini':space?'Drive Akademik Ugga':'Drive Saya')+'" value="'+safe(gdQuery)+'"></label>'+
 '<div class="gdBar">'+(canAdd?btn(ic('Plus')+(top?' Buat ruang':' Folder'),'gdNew','secondary')+(!top?btn(ic('Upload')+' Unggah','gdUpload','primary'):''):'')+btn('Sampah','gdBin','link')+'</div>'+
 (here?.shared?hint('Folder ini dibagikan. Berkas baru dapat diakses oleh penerima izin folder.'):top?hint('Ruang baru bersifat pribadi hingga kamu memilih Bagikan.'):!here?hint('Hanya file MaMinders. Unduhan tersimpan di Perangkat.'):''):'')+
 '<div id="gdRows">'+gdRows()+'</div>'
}
document.addEventListener('input',e=>{if(e.target.id==='gdQuery'){gdQuery=e.target.value;$('gdRows').innerHTML=gdRows();clearPicked()}});
async function gdCreate(meta){
 const f=await gdCall('?fields='+gdFields,'POST',{...meta,properties:{maminders:'v7',...meta.properties}});
 gdList.push(f);return f
}
async function gdEnsure(){
 if(gdRoot())return gdRoot().id;
 return (await gdCreate({name:'MaMinders',mimeType:gdFolder,properties:{root:'1'}})).id
}
function gdNewDir(style,parent,extra={}){
 return gdCreate({name:style.name,description:style.note||'',parents:[parent],mimeType:gdFolder,properties:{tint:folderTint(style.tint),symbol:style.symbol||'Folder',...extra}})
}
async function gdDone(msg){
 if(dlg.open)closeSheet();await gdLoad();notify(msg)
}
function gdEdit(id=''){
 const f=gdBy(id),space=!f&&!gdHere&&driveView==='space';
 openSheet(sheetTitle(f?'Sesuaikan':space?'Buat ruang di Drive Akademik Ugga':'Buat folder')+
  (f&&!gdIsDir(f)?input('editFolderName','Nama berkas',f.name,'text','maxlength="180"'):folderFields(f?gdStyle(f):{name:'',symbol:space?'BookOpen':'Folder'}))+
  (space?hint('Ruang baru dibuat di folder MaMinders di Drive. Periksa akses folder induk sebelum menambahkan materi.'):'')+btn('Simpan','gdSave','primary',valAttr(id)))
}
async function gdSave(id){
 const style=folderValues(),f=gdBy(id);
 if(!style.name)throw Error('Isi nama terlebih dahulu.');
 if(f)await gdCall('/'+id,'PATCH',{name:style.name,...(gdIsDir(f)?{description:style.note,properties:{tint:style.tint,symbol:style.symbol}}:{})});
 else await gdNewDir(style,gdHere||await gdEnsure(),!gdHere&&driveView==='space'?{space:'1'}:{});
 await gdDone('Tersimpan di Drive.')
}
async function gdPut(file,blob,parent){
 if(!blob?.size||blob.size>67108864)throw Error('Pilih berkas berisi data, maksimal 64 MB.');
 const meta={name:file.name,parents:[parent],properties:{maminders:'v7'},mimeType:blob.type||'application/octet-stream'};
 const upload=gdBase+'/upload/drive/v3/files?fields='+gdFields+'&uploadType=';
 if(blob.size<=5*1024*1024){
  const b='mm'+crypto.randomUUID();
  const payload=new Blob(['--'+b+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n'+JSON.stringify(meta)+'\r\n--'+b+'\r\nContent-Type: '+meta.mimeType+'\r\n\r\n',blob,'\r\n--'+b+'--\r\n'],{type:'multipart/related; boundary='+b});
  return gdCall(upload+'multipart','POST',payload)
 }
 const loc=await gdCall(upload+'resumable','POST',meta,'location');
 if(!loc||!loc.startsWith(gdBase+'/upload/'))throw Error('Sesi unggah tidak tersedia. Coba ulangi.');
 return gdCall(loc,'PUT',blob)
}
function gdDest(skip=''){
 return select('gdTarget','Tujuan',{'':'Drive Saya / MaMinders',...Object.fromEntries(gdDirs().filter(x=>!skip||!gdInside(x,skip)).map(x=>[x.id,gdPath(x).map(y=>y.name).join(' / ')+(x.shared?' (dibagikan)':'')]))},'')+
 hint('Penerima izin folder tujuan juga bisa mengakses isinya. Saat dipindah, izin dari induk lama bisa hilang dan izin langsung bisa tetap berlaku.')
}
async function gdCopyPrompt(id,dir){
 if(!hosted)return openSheet(sheetTitle('Masuk dengan Google')+hint('Jika memakai profil lokal, ekspor cadangan terlebih dahulu. Impor di profil Google atau unggah berkas aslinya setelah masuk.')+btn('Akun dan perangkat','account','primary'));
 if(!gdToken||!gdLoaded)await gdConnect();
 openSheet(sheetTitle('Salin ke Drive')+hint(safe((dir?folder(id):doc(id)).name)+(dir?' beserta isi lokalnya.':'')+' Salinan lama di perangkat tetap ada.')+gdDest()+btn('Salin','gdCopy','primary',valAttr((dir?'d':'f')+id)))
}
async function gdCopy(key){
 const id=key.slice(1),dest=val('gdTarget')||await gdEnsure(),seen=new Set();let n=0;
 async function copyFile(f,parent){
  const blob=await fileBytes(f.id);if(!blob)throw Error('Unduh berkas lokal lebih dulu.');
  await gdPut(f,blob,parent);n++
 }
 async function copyDir(dir,parent){
  if(seen.has(dir.id))throw Error('Struktur folder berulang.');seen.add(dir.id);
  const next=await gdNewDir(dir,parent);
  for(const f of allDocs().filter(x=>x.library&&x.folder===dir.id))await copyFile(f,next.id);
  for(const f of folders().filter(x=>x.parent===dir.id))await copyDir(f,next.id)
 }
 try{
  if(key[0]==='d')await copyDir(folder(id),dest);else await copyFile(doc(id),dest)
 }catch(e){throw Error(n+' berkas tersalin. Periksa Drive sebelum mengulang. '+e.message)}
 await gdDone(n+' berkas disalin ke Drive.')
}
async function gdSend(direct=false){
 const files=direct?[...pendingFiles]:Array.from($('gdFiles').files);
 if(!files.length||files.some(f=>!f.size||f.size>67108864))throw Error('Pilih berkas berisi data, maksimal 64 MB per berkas.');
 if(direct)await gdConnect();
 const parent=(!direct&&($('gdFiles').dataset.to??gdHere))||await gdEnsure();let n=0;
 try{for(const f of files){await gdPut(f,f,parent);n++}}
 catch(e){throw Error(n+' berkas berhasil. Muat ulang sebelum mencoba lagi. '+e.message)}
 if(direct){pendingFiles=[];driveView='mine';gdHere='';gdTrash=false;gdQuery=''}
 await gdDone(n+' berkas diunggah.')
}
async function gdDownload(id,open){
 const f=gdBy(id),key='gd'+id;
 if(!f.size||+f.size>67108864||!validId(key))return gdLinkPanel(id);
 const old=doc(key);
 if(!old||!old.library||!isPinned(key)||old.driveVersion!==f.version){
  const blob=await gdCall('/'+id+'?alt=media','GET',null,'bytes');
  if(blob.size!==+f.size)throw Error('Ukuran berubah. Muat ulang Drive.');
  await storeFiles([{id:key,bytes:blob.slice(0,blob.size,f.mimeType)}]);
  const record={id:key,name:f.name,type:f.mimeType,size:blob.size,library:true,device:'Drive',driveVersion:f.version,folder:old?.folder||''};
  if(old){Object.assign(old,record);delete old.deletedAt;delete old.page;delete old.total}else db.docs.unshift(record);
  if(!persist())return
 }
 if(dlg.open)closeSheet();
 if(open)await readDoc(key);else notify('Salinan tersedia di Perangkat → Offline.')
}
function gdMenu(id){
 const f=gdBy(id);if(!f)return;
 const c=f.capabilities||{},dir=gdIsDir(f);
 const line=(label,action,icon='Folder',sub='')=>menuRow(icon,label,sub,action,id);
 openSheet(sheetTitle(f.name)+(gdTrash?line('Pulihkan','gdRestore','Folder'):
 (f.description?hint(safe(f.description)):'')+
 (!dir&&c.canDownload?line('Simpan offline','gdPin','Download','Salinan tersimpan di Perangkat'):'')+
 (c.canEdit?line(dir?'Sesuaikan folder':'Ubah nama','gdEdit','Pencil'):'')+
 (c.canEdit&&!f.properties?.space&&!f.properties?.inboxFor?line('Pindahkan','gdMove'):'')+
 (c.canShare?line('Bagikan dan kelola akses','gdShare','Person','Tautan dan undangan email'):'')+
 line('Buka di Google Drive','gdOpen','Arrow')+
 (f.ownedByMe&&dir&&!f.properties?.inboxFor?line('Kotak kiriman','gdInbox','Upload','Tinjau materi sebelum dimasukkan ke folder'):'')+
 (f.ownedByMe&&c.canShare?line('Serah terima','gdHandover','UsersRound','Usulkan pemilik baru melalui email'):'')+
 (c.canTrash?line('Pindahkan ke Sampah','gdDrop','BoxBin'):''))
 )
}
async function gdMoveTo(id,target){
 const f=gdBy(id),to=gdBy(target);
 if(!f||target&&(!gdWritable(to)||gdInside(to,id)))throw Error('Tujuan tidak valid.');
 const parent=target||await gdEnsure();
 if(parent===gdParent(f))throw Error('Pilih tujuan lain.');
 const query=new URLSearchParams({addParents:parent});
 if(gdParent(f))query.set('removeParents',gdParent(f));
 await gdCall('/'+id+'?'+query,'PATCH',{});
 await gdDone('Dipindahkan.')
}
async function gdTrashSet(id,trashed){
 await gdCall('/'+id,'PATCH',{trashed});
 await gdDone(trashed?'Dipindahkan ke Sampah Drive.':'Dipulihkan.')
}
Object.assign(deskActions,{
 driveTab,driveBack,gdGo,gdMenu,gdEdit,gdNew:()=>gdEdit(''),gdReload:()=>driveJob(gdConnect),
 gdSave:id=>driveJob(()=>gdSave(id)),
 gdBin:()=>{gdHere='';gdTrash=true;gdQuery='';gdRefreshUI()},
 gdUpload:dest=>openSheet(sheetTitle('Unggah ke Drive')+hint('Tujuan · '+safe(gdBy(dest||gdHere)?.name||'MaMinders')+'. Maksimal 64 MB per berkas. Izin folder tujuan berlaku pada unggahan.')+
 '<input class="field" type="file" id="gdFiles" multiple aria-label="Pilih berkas">'+btn('Unggah','gdSend','primary')),
 gdDirect:()=>driveJob(async()=>{
  const commit=$('commit'),direct=$('gdDirect');commit.disabled=direct.disabled=true;
  try{await gdSend(true)}finally{commit.disabled=direct.disabled=false}
 }),
 gdSend:()=>driveJob(gdSend),gdPin:id=>driveJob(()=>gdDownload(id,false)),gdRead:id=>driveJob(()=>gdDownload(id,true)),
 sendFile:id=>driveJob(()=>gdCopyPrompt(id,false)),sendFolder:id=>driveJob(()=>gdCopyPrompt(id,true)),gdCopy:key=>driveJob(()=>gdCopy(key)),
 gdMove:id=>openSheet(sheetTitle('Pindahkan')+hint(safe(gdBy(id).name))+gdDest(id)+btn('Pindahkan','gdMoveSave','primary',valAttr(id))),
 gdMoveSave:id=>driveJob(()=>gdMoveTo(id,val('gdTarget'))),
 gdDrop:id=>openSheet(sheetTitle('Pindahkan ke Sampah Drive?')+hint(safe(gdBy(id).name)+' dan isinya akan masuk ke Sampah di Google Drive. Salinan lokal tetap ada.')+btn('Pindahkan ke Sampah','gdDelete','primary',valAttr(id))+btn('Batal','close')),
 gdDelete:id=>driveJob(()=>gdTrashSet(id,true)),gdRestore:id=>driveJob(()=>gdTrashSet(id,false))
});
