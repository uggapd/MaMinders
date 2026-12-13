// A clipboard contains references in one storage domain. Resolve them again at paste time.
let pickedKeys=new Set(),batchClip=null,batchScope='',batchSelecting=false,batchAnchor='';
const batchNodes=()=>[...app.querySelectorAll('[data-batch]')];
const batchVisible=()=>[...new Set(batchNodes().map(n=>n.dataset.batch))];
const batchActive=()=>tab==='library'&&!dlg.open&&!gdBusy&&!isDisconnected()&&(!driveView||gdLoaded&&gdToken&&!gdTrash);
function clearPicked(){
 pickedKeys.clear();batchSelecting=false;batchAnchor='';paintBatch()
}
function paintBatch(){
 const scope=JSON.stringify([driveView,driveView?gdHere:libFolder,driveView?gdQuery:libSearch,driveView?gdTrash:libMode]);
 if(batchScope!==scope){pickedKeys.clear();batchSelecting=false;batchScope=scope;batchAnchor=''}
 const host=$('gdRows')||$('libContent');
 if(!host||driveView&&gdTrash||isDisconnected())return;
 for(const n of host.querySelectorAll('.folderCard,.movable,.resumeCard,.recentSet .docButton')){
  n.dataset.batch=(n.dataset.dest!==undefined?'d':'f')+(n.dataset.fileKey||n.dataset.val)
 }
 const visible=batchVisible(),available=new Set(visible);
 for(const k of pickedKeys)if(!available.has(k))pickedKeys.delete(k);
 for(const n of batchNodes()){
  const yes=pickedKeys.has(n.dataset.batch);
  n.classList.toggle('batchMark',yes);
  (n.matches('button')?n:n.querySelector('.docButton')).setAttribute('aria-pressed',String(yes))
 }
 let bar=$('batchBar');
 if(!bar){bar=document.createElement('div');bar.id='batchBar';host.before(bar)}
 const count=pickedKeys.size,mode=batchSelecting||count;
 bar.classList.toggle('batchSticky',!!mode);
 const action=(s,a,cl='chip')=>btn(s,a,cl,gdBusy?'disabled':'');
 bar.innerHTML=(mode?'<b role="status">'+count+' dipilih</b>'+action('Semua','batchAll')+
 (count?action('Potong','batchCut')+action('Salin','batchCopy'):'')+action('Batal','batchCancel','link'):
 (visible.length?action('Pilih','batchSelect'):'')+
 (batchClip?action('Tempel '+batchClip.keys.length+' item','batchPaste','secondary')+action('Batal','batchForget','link'):
 visible.length?'<small>Tahan untuk memilih atau seret ke folder.</small>':''))
}
function batchToggle(k,range=false){
 const keys=batchVisible(),i=keys.indexOf(batchAnchor),j=keys.indexOf(k);
 if(range&&i>=0&&j>=0)keys.slice(Math.min(i,j),Math.max(i,j)+1).forEach(x=>pickedKeys.add(x));
 else if(pickedKeys.has(k))pickedKeys.delete(k);else pickedKeys.add(k);
 batchAnchor=k;batchSelecting=!!pickedKeys.size;paintBatch()
}
function batchBuffer(cut,keys=[...pickedKeys]){
 return {cut,keys,cloud:!!driveView}
}
function batchTake(cut){
 if(!pickedKeys.size)return;
 batchClip=batchBuffer(cut);clearPicked();notify('Buka folder tujuan, lalu pilih Tempel.')
}
document.addEventListener('click',e=>{
 const n=e.target.closest('[data-batch]');
 if(!n||!batchActive()||e.target.closest('.dots')||!(pickedKeys.size||batchSelecting||e.ctrlKey||e.metaKey||e.shiftKey))return;
 e.preventDefault();e.stopImmediatePropagation();batchToggle(n.dataset.batch,e.shiftKey)
},true);
document.addEventListener('keydown',e=>{
 if(!batchActive()||moving||e.target.closest('input,textarea,select,[contenteditable]'))return;
 if(e.key==='Escape'){if(pickedKeys.size||batchSelecting)clearPicked();else deskActions.batchForget();return}
 if(!e.ctrlKey&&!e.metaKey||e.altKey||e.repeat)return;
 const k=e.key.toLowerCase();
 if(!['a','c','x','v'].includes(k))return;
 if(k==='v'&&!batchClip)return;
 if(k==='x'||k==='c'){
  const n=e.target.closest('[data-batch]');
  if(!pickedKeys.size&&n)pickedKeys.add(n.dataset.batch);
  if(!pickedKeys.size)return
 }
 e.preventDefault();
 if(k==='a')deskActions.batchAll();else if(k==='v')deskActions.batchPaste();else batchTake(k==='x')
},true);
Object.assign(deskActions,{
 batchSelect:()=>{batchSelecting=true;paintBatch()},
 batchCancel:clearPicked,batchAll:()=>{pickedKeys=new Set(batchVisible());paintBatch()},
 batchCut:()=>batchTake(true),batchCopy:()=>batchTake(false),
 batchForget:()=>{batchClip=null;paintBatch()},
 batchPaste:()=>batchStart(batchClip,driveView?gdHere:libFolder),
 batchConfirm:()=>{const run=pendingBatch;pendingBatch=null;closeSheet();if(run)run()}
});
let pendingBatch=null;
function batchStart(clip,target){
 if(!clip||!batchActive())return;
 const cloud=!!driveView,space=driveView==='space'&&!target;
 if(clip.cloud!==cloud&&clip.cut)return notify('Antara Perangkat dan Drive, gunakan Salin agar sumber tetap aman.');
 if(space&&clip.keys.some(k=>k[0]==='f'))return notify('Buka ruang tujuan terlebih dahulu untuk menempelkan berkas.');
 const run=()=>driveJob(async()=>{
  const origin=baseline,sourceDb=db;
  if(clip.cloud||cloud)await gdLoad();
  if(target&&!(cloud?gdWritable(gdBy(target)):folder(target)))throw Error('Folder tujuan tidak tersedia atau hanya bisa dibaca.');
  const roots=batchRoots(clip,target,cloud);
  if(cloud)await batchDrive(clip,roots,target,space);
  else await batchLocal(clip,roots,target,origin,sourceDb);
  if(clip.cut&&clip===batchClip)batchClip=null;
  clearPicked();notify(roots.length+' item '+(clip.cut?'dipindahkan.':'disalin.'))
 });
 if(cloud&&((target?gdPath(gdBy(target)).some(x=>x.shared):gdRoot()?.shared)||clip.cloud&&clip.cut&&clip.keys.some(k=>gdPath(gdBy(k.slice(1))).some(x=>x.shared)))){
  pendingBatch=run;
  openSheet(sheetTitle('Periksa akses folder')+hint('Tujuan '+safe(gdBy(target)?.name||'MaMinders')+'. Penerima akses folder tujuan dapat melihat isinya. Memindahkan item bisa mengubah akses lama.')+btn('Lanjutkan','batchConfirm','primary')+btn('Batal','close'));return
 }
 run()
}
function batchRoots(clip,target,cloud){
 const drive=clip.cloud,dirs=new Set(clip.keys.filter(k=>k[0]==='d').map(k=>k.slice(1)));
 const roots=[];
 for(const k of clip.keys){
  const id=k.slice(1),dir=k[0]==='d',f=drive?gdBy(id):dir?folder(id):doc(id);
  if(!f||(drive?gdHidden(f)||gdIsDir(f)!==dir||f.properties?.root:!dir&&!f.library))throw Error('Pilihan sudah berubah. Pilih ulang.');
  if([...dirs].some(a=>a!==id&&(drive?gdInside(f,a):below(dir?f.parent:f.folder,a))))continue;
  if(dir&&drive===cloud&&target&&(drive?gdInside(gdBy(target),id):below(target,id)))throw Error('Folder tidak dapat masuk ke dirinya sendiri atau subfoldernya.');
  if(drive&&clip.cut&&(!f.capabilities?.canEdit||f.properties?.inboxFor))throw Error('Tidak bisa memindahkan '+f.name+'. Periksa izin atau gunakan Salin.');
  roots.push({dir,f})
 }
 if(!roots.length)throw Error('Pilih item kembali.');
 return roots
}
// Snapshot children before writing so new copies cannot become their own descendants.
function batchTree(drive){
 const children=new Map(),seen=new Set();
 function add(parent,f,dir){
  if(!children.has(parent))children.set(parent,[]);
  children.get(parent).push({f,dir})
 }
 if(drive){for(const f of gdList)if(!gdHidden(f))add(gdParent(f),f,gdIsDir(f))}
 else{
  for(const f of folders())add(f.parent,f,true);
  for(const f of allDocs())if(f.library)add(f.folder,f,false)
 }
 return id=>{
  if(seen.has(id))throw Error('Struktur folder berulang.');
  seen.add(id);return children.get(id)||[]
 }
}
async function batchLocal(clip,roots,target,origin,sourceDb){
 const kids=batchTree(clip.cloud),dirs=[],files=[],bytes=[],changes=[];
 const used=new Set(folders().map(x=>x.parent+'/'+x.name.toLowerCase()));
 async function visit({f,dir},parent){
  if(clip.cut){
   if((dir?f.parent:f.folder)===parent)return;
   if(dir){
    const k=parent+'/'+f.name.toLowerCase();
    if(used.has(k))throw Error('Nama folder sudah ada di tujuan. Ubah nama terlebih dahulu.');
    used.add(k)
   }
   changes.push(()=>{
    if(!dir)f.folder=parent;
    else if(f.isGroup){cfg.folderStyles??={};cfg.folderStyles[f.id]={...cfg.folderStyles[f.id],parent}}
    else f.parent=parent
   });return
  }
  const id=createId();
  if(dir){
   const style=clip.cloud?gdStyle(f):f;
   let name=f.name,i=1;
   while(used.has(parent+'/'+name.toLowerCase()))name=f.name.slice(0,60)+' (salinan '+(i++)+')';
   used.add(parent+'/'+name.toLowerCase());
   dirs.push({id,parent,name,note:style.note||'',symbol:style.symbol||'Folder',tint:folderTint(style.tint)});
   for(const child of kids(f.id))await visit(child,id)
  }else{
   if(clip.cloud&&(!+f.size||+f.size>67108864||f.capabilities?.canDownload===false))throw Error('Berkas tidak dapat diunduh atau melebihi 64 MB.');
   const blob=clip.cloud?await gdCall('/'+f.id+'?alt=media','GET',null,'bytes'):await fileBytes(f.id);
   if(!blob||blob.size!==+f.size)throw Error('Data '+f.name+' belum tersedia atau berubah.');
   const type=f.mimeType||f.type||blob.type;
   bytes.push({id,bytes:blob.slice(0,blob.size,type)});
   files.push({id,name:f.name,type,size:blob.size,library:true,folder:parent,device:deviceName})
  }
 }
 for(const item of roots)await visit(item,target);
 if(bytes.length)await storeFiles(bytes);
 try{
  if(origin!==baseline||sourceDb!==db)throw Error('Data berubah. Tempel kembali.');
  changes.forEach(fn=>fn());db.folders.push(...dirs);db.docs.unshift(...files);
  if(!persist())throw Error('Perubahan belum tersimpan.')
 }catch(e){await discardBytes(bytes.map(x=>x.id));throw e}
}
async function batchDrive(clip,roots,target,space){
 const kids=batchTree(clip.cloud),parent=target||await gdEnsure();
 let done=0;
 async function visit({f,dir},to,academic=false){
  if(clip.cut){
   const prior=gdParent(f),q=new URLSearchParams();
   if(prior!==to){q.set('addParents',to);if(prior)q.set('removeParents',prior)}
   const change=!!f.properties?.space!==academic;
   if(change||prior!==to)await gdCall('/'+f.id+'?'+q,'PATCH',change?{properties:{space:academic?'1':null}}:{});
  }else if(dir){
   const next=await gdNewDir(clip.cloud?gdStyle(f):f,to,academic?{space:'1'}:{});
   for(const child of kids(f.id))await visit(child,next.id)
  }else if(clip.cloud){
   await gdCall('/'+f.id+'/copy?fields='+gdFields,'POST',{name:f.name,parents:[to],properties:{maminders:'v7'}})
  }else{
   const blob=await fileBytes(f.id);if(!blob)throw Error('Berkas lokal belum tersedia.');
   await gdPut(f,blob,to)
  }
  done++
 }
 try{for(const item of roots)await visit(item,parent,space)}
 catch(e){await gdLoad().catch(()=>{});throw Error(done+' item selesai. Periksa tujuan sebelum mengulang. '+e.message)}
 await gdLoad()
}
