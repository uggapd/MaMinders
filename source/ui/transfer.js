// Portable container. 8-byte signature, little-endian manifest length, UTF-8 JSON, file payloads.
const signature='MMGIOK1\n';
let restoring=null,writing=false;
async function saveBlob(blob,name){
 name=name.replace(/[\\/:*?"<>|\u0000-\u001F]/g,'_').slice(0,170);
 if(!nativeMode){
  const el=document.createElement('a');el.download=name;el.href=URL.createObjectURL(blob);document.body.append(el);el.click();el.remove();setTimeout(()=>URL.revokeObjectURL(el.href),45000);return
 }
 if(writing)return notify('Tunggu proses sebelumnya.');
 writing=true;
 try{
  if(!Device.startDownload(name))throw Error();
  for(let i=0;i<blob.size;i+=196608){
   const bytes=new Uint8Array(await blob.slice(i,i+196608).arrayBuffer());let raw='';
   for(let p=0;p<bytes.length;p+=16384)raw+=String.fromCharCode(...bytes.subarray(p,p+16384));
   if(!Device.downloadPiece(btoa(raw)))throw Error();
  }
  Device.finishDownload()
 }catch{notify('Berkas gagal disiapkan. Periksa ruang kosong perangkat.')}
 finally{writing=false}
}
function portablePanel(){
 restoring=null;
 openSheet(sheetTitle('Cadangan & pemulihan')+
 hint('Simpan agenda, to-do, kelompok, pengaturan, dan berkas lokal dalam satu file .maminders. Berkas yang hanya ada di Drive dan izin berbagi tidak disertakan.')+
 btn('Unduh cadangan lengkap','fullExport','primary','id="fullExport"')+
 btn('Buka cadangan','fullImport','secondary')+
 '<input hidden type="file" id="restorePicker">'+
 hint('Cadangan berisi data pribadi tanpa kata sandi. Simpan di tempat aman. Izin kalender, nada dari HP, dan timer aktif tidak ditransfer.'));
 $('restorePicker').onchange=e=>readBackup(e.target.files[0]);
}
async function exportAll(){
 const b=$('fullExport');b.disabled=true;
 try{
  const data=cleanState(db),files=[];delete data.alias;delete data.identity;
  for(const [i,f] of data.docs.entries()){
   b.textContent='Menyiapkan berkas '+(i+1)+'/'+data.docs.length;
   const blob=await fileBytes(f.id);if(!blob||blob.size!==f.size)throw Error('Pulihkan dulu berkas '+f.name+'.');
   files.push(blob)
  }
  const manifest=new TextEncoder().encode(JSON.stringify({format:1,data})),len=new Uint8Array(4);
  new DataView(len.buffer).setUint32(0,manifest.length,true);
  await saveBlob(new Blob([signature,len,manifest,...files],{type:'application/octet-stream'}),'MaMinders-'+day(wallClock())+'.maminders');
 }catch(e){notify(e.message||'Cadangan belum berhasil dibuat.')}
 finally{b.disabled=false;b.textContent='Unduh cadangan lengkap'}
}
function checkedData(data){
 const s=clone(data);delete s.alias;delete s.identity;s.backupFormat='MaMinders-1';
 const c=s.cfg;
 if(!c)throw Error();
 if(c.nav?.includes('week'))c.nav=c.nav.map(v=>v==='week'?'library':v);
 if(c.blocks?.includes('inbox'))c.blocks=['hero','timer',...c.blocks.filter(k=>k!=='inbox'),'reading','summary','todo'];
 const from=[...s.tasks,...s.series.map(r=>r.seed)];
 const refs=from.map(t=>(t.files||[]).filter(f=>validId(f.id)).map(f=>({id:f.id,name:String(f.name)})));
 validateRestore(s);delete s.backupFormat;
 from.forEach((t,i)=>{t.files=refs[i];if(!Array.isArray(t.urls))t.urls=[];if(t.seriesId&&!validId(t.seriesId))throw Error()});
 for(const a of collections){
  s[a]??=[];
  if(!Array.isArray(s[a])||!s[a].every(x=>validId(x.id)))throw Error();
  if(new Set(s[a].map(x=>x.id)).size!==s[a].length)throw Error();
 }
 if(s.docs.some(f=>typeof f.name!=='string'||!Number.isSafeInteger(f.size)||f.size<0||f.folder&&!validId(f.folder)||f.page!=null&&!Number.isSafeInteger(f.page)||f.total!=null&&!Number.isSafeInteger(f.total)))throw Error();
 if(s.folders.some(f=>typeof f.name!=='string'||f.parent&&!validId(f.parent))||s.todos.some(t=>typeof t.name!=='string'||t.start&&(!/^\d\d:\d\d$/.test(t.start)||!/^\d\d:\d\d$/.test(t.end))))throw Error();
 if(c.deskOrder&&!Array.isArray(c.deskOrder))throw Error();
 return s
}
async function readBackup(file){
 if(!file)return;
 try{
  const pre=await file.slice(0,12).arrayBuffer(),dec=new TextDecoder();
  if(dec.decode(pre.slice(0,8))!==signature){
   if(file.size>8e6)throw Error();
   const old=JSON.parse(await file.text());if(old.backupFormat!=='MaMinders-1')throw Error();
   old.docs=[];old.folders=[];old.todos??=[];old.tasks.forEach(t=>t.files=[]);
   restoring={data:checkedData(old),blobs:[]}
  }else{
   const n=new DataView(pre).getUint32(8,true);if(!n||n>16000000||n+12>file.size)throw Error();
   const pack=JSON.parse(await file.slice(12,n+12).text());
   if(pack.format!==1)throw Error();
   const data=checkedData(pack.data),blobs=[];let at=12+n;
   for(const f of data.docs){blobs.push({id:f.id,bytes:file.slice(at,at+f.size,f.type||'application/octet-stream')});at+=f.size}
   if(at!==file.size)throw Error();
   restoring={data,blobs}
  }
  const d=restoring.data;
  openSheet(sheetTitle('Gabungkan cadangan?')+hint(d.tasks.length+' agenda, '+d.todos.length+' to-do, dan '+d.docs.length+' berkas. Data dengan ID yang sudah ada dipertahankan. Pengaturan diambil dari cadangan jika perangkat masih kosong.')+btn('Gabungkan','mergeBackup','primary')+btn('Batal','close'));
 }catch(e){restoring=null;notify('Cadangan tidak dikenali atau tidak lengkap.')}
}
async function mergeBackup(){
 if(!restoring)return;
 const {data,blobs}=restoring;restoring=null;
 const prev=baseline;
 try{
  const added=blobs.filter(b=>!isPinned(b.id)&&!doc(b.id));
  await storeFiles(added);
  if(prev!==baseline)throw Error();
  if(!tasks.length&&!db.todos.length&&!db.docs.length&&!db.folders.length){if(typeof db.alias==='string')data.alias=db.alias;db=data}
  else{
   for(const key of collections){const seen=new Set(db[key].map(x=>x.id));for(const obj of data[key])if(!seen.has(obj.id))db[key].push(obj)}
  }
  if(persist()){route('home');notify('Cadangan berhasil digabungkan.')}
 }catch{load(Device.load());render();notify('Pemulihan belum berhasil. Periksa ruang kosong lalu ulangi.')}
}
Object.assign(deskActions,{backup:portablePanel,fullExport:exportAll,fullImport:()=>$('restorePicker').click(),mergeBackup});
