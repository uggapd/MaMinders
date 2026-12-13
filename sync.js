// Share agenda and to-do data only. Each update checks the previous Firestore revision.
let cloudKey=hosted?HOST_ACCOUNT:nativeMode?fetchLocal('linked',''):'';
let syncStatus='Menunggu koneksi',syncingNow=false,snap=null,syncDelay=0,queued=false,loginKey='';
const collections=['catalog','profiles','tasks','series','todos','folders','docs'];
const keyForSnap=()=> 'current-'+cloudKey;
function syncText(text){
 syncStatus=text;syncAppearance();if($('syncMessage'))$('syncMessage').textContent=text;
}
function scheduleSync(delay=950){
 if(!cloudKey)return;
 if(syncingNow){queued=true;return}
 syncText('Menunggu sinkronisasi');clearTimeout(syncDelay);syncDelay=setTimeout(()=>syncCloud(),delay)
}
async function api(path,opts={}){
 if(nativeMode&&!hosted)return legacyAPI(path,opts);
 if(!firebaseSession||path!=='/state')throw Error('Layanan tidak tersedia.');
 const result=opts.method==='PUT'?await firebaseSession.write(opts.headers['X-Revision'],opts.body):await firebaseSession.read();
 return {json:async()=>result}
}
function sharedState(current){
 const state=cleanState(current);
 if(typeof state.identity?.name==='string'&&state.alias===undefined)state.alias=state.identity.name;
 // Local files, layout and preferences never leave this browser.
 const rows={};for(const k of ['catalog','profiles','tasks','series','todos'])rows[k]=state[k]||[];
 for(const t of [...rows.tasks,...rows.series.map(r=>r.seed)])t.files=[];
 return {...rows,folders:[],docs:[],cfg:{},...(typeof state.alias==='string'?{alias:formatAlias(state.alias),identity:{name:formatAlias(state.alias)}}:{})};
}
function cleanState(current){
 const data=clone(current);
 delete data.links;
 for(const arr of [data.tasks,data.series?.map(s=>s.seed)]){
  for(const t of arr||[]){
   delete t.linkId;delete t.snooze;delete t.laterSound;
   t.files=(t.files||[]).filter(f=>validId(f.id));
   if(t.rules?.tone?.startsWith('content:'))t.rules.tone='';
  }
 }
 for(const p of data.profiles||[])if(p.tone?.startsWith('content:'))p.tone='';
 return data;
}
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function mergeFields(base,here,there){
 if(same(here,base))return there;
 if(same(there,base)||same(here,there))return here;
 if(!base||!here||!there||[here,there,base].some(f=>typeof f!=='object'||Array.isArray(f)))return here;
 const out={};
 for(const k of new Set([...Object.keys(here),...Object.keys(there)])){
  if(k==='__proto__'||k==='constructor'||k==='prototype')continue;
  const merged=mergeFields(base[k],here[k],there[k]);if(merged!==undefined)out[k]=merged
 }
 return out
}
function mergeState(base,local,remote){
 if(!remote)return local;
 if(!base&&!local.tasks.length&&!local.todos.length&&!local.docs.length&&!local.folders.length)return remote;
 const result={};
 for(const key of collections){
  const byId=rows=>new Map((rows||[]).map(x=>[x.id,x]));
  const before=byId(base?.[key]),here=byId(local[key]),there=byId(remote[key]);
  const output=[];
  // Preserve a remote reorder unless this device also changed the order.
  const order=same([...before.keys()],[...here.keys()])?[...there.keys(),...here.keys()]:[...here.keys(),...there.keys()];
  for(const id of new Set(order)){
   const a=here.get(id),b=there.get(id),prior=before.get(id);
   const row=prior?mergeFields(prior,a,b):a&&b&&['profiles','catalog'].includes(key)?b:(a||b);
   if(row)output.push(row);
  }
  result[key]=output
 }
 result.cfg=base?mergeFields(base.cfg,local.cfg,remote.cfg):remote.cfg;
 return result
}
function restorePrivateFields(data,local,legacy=false){
 data=clone(data);data.links=local.links||[];
 if(!legacy){data.docs=local.docs;data.folders=local.folders;data.cfg=local.cfg;}
 for(const s of data.series){const prior=local.series.find(x=>x.id===s.id);if(!legacy)s.seed.files=prior?.seed.files||[]}
 const prior=new Map(local.tasks.map(t=>[t.id,t]));
 for(const t of data.tasks){
  const old=prior.get(t.id);if(!old)continue;
  if(old.linkId)t.linkId=old.linkId;
  if(old.snooze&&t.due===old.due){t.snooze=old.snooze;t.laterSound=old.laterSound}
  if(old.rules?.tone?.startsWith('content:'))t.rules.tone=old.rules.tone;
  if(!legacy)t.files=old.files||[];
 }
 for(const p of data.profiles){const old=local.profiles.find(x=>x.id===p.id);if(old?.tone?.startsWith('content:'))p.tone=old.tone}
 return data
}
function busyApp(){return gdBusy||moving||dlg.open&&!$('connection')||document.activeElement?.matches('input,textarea,select')}
async function syncCloud(force=false){
 if(nativeMode&&!hosted)return syncLegacy(force);
 if(!cloudKey||syncingNow)return;
 if(busyApp()){if(force)notify('Selesaikan isian terlebih dahulu.');scheduleSync(5000);return}
 syncingNow=true;clearTimeout(syncDelay);syncText('Menyinkronkan…');
 const owner=cloudKey,tag=keyForSnap();
 try{
  await window.filesReady;
  if(!snap)snap=await transaction('meta','readonly',s=>s.get(tag))||null;
  const server=await (await api('/state',{headers:snap?.hash?{'X-Revision':snap.hash}:{}})).json();
  if(owner!==cloudKey)return;
  if(busyApp()){queued=true;return}
  const remote=server.unchanged?snap.data:server.data;
  const old=baseline,local=sharedState(db);
  const result=mergeState(snap?.data,local,remote?sharedState(remote):null);
  // Merge the name independently so an agenda edit cannot revert a rename on another device.
  const localNameChanged=local.alias!==undefined&&local.alias!==snap?.data?.alias;
  const name=localNameChanged?local.alias:remote?.alias??local.alias;
  if(typeof name==='string'){result.alias=formatAlias(name);result.identity={name:result.alias}}
  else{delete result.alias;delete result.identity}
  let hash=server.hash;
  if(owner!==cloudKey)return;
  if(old!==baseline||old!==Device.load()||busyApp()){queued=true;return}
  const next=restorePrivateFields(result,db);
  if(!same(result,local)){
   const saved=Device.save(baseline,JSON.stringify(next));
   if(!saved||saved==='STALE')throw Error('Perubahan lokal belum disimpan.');
   load(saved);render();
  }
  if(!same(result,remote)){
   hash=(await (await api('/state',{method:'PUT',headers:{'X-Revision':hash||'new','Content-Type':'application/json'},body:JSON.stringify(result)})).json()).hash;
  }
  const updated={hash,data:result};
  await transaction('meta','readwrite',s=>s.put(updated,tag));snap=updated;
  accountLoaded=true;offerAlias();
  syncText('Tersinkron');if(force)notify('Data sudah tersinkron.');
 }catch(e){
  if(e.status===409)queued=true;
  // Do not prompt when an existing account's name could not be read.
  syncText(e.status===413?'Ukuran melebihi kapasitas sinkronisasi':e.status===403||e.status===401?'Masuk kembali untuk menyinkronkan':'Belum tersinkron · perubahan tersimpan lokal');
  if(force)notify('Sinkronisasi tertunda. Periksa koneksi dan sesi akun.')
 }finally{syncingNow=false;if(queued){queued=false;scheduleSync(2200)}}
}
Object.assign(deskActions,{
 syncNow:()=>syncCloud(true),
 signOutHere:async()=>{try{
  if(syncingNow)return notify('Tunggu sinkronisasi agenda selesai.');
  if(gdBusy)return notify('Tunggu proses Drive selesai.');
  await firebaseSession.signOut();if(!nativeMode)location.replace('./')
 }catch{notify('Gagal keluar. Periksa koneksi.')}},deleteFile:askDeleteFile,confirmDeleteFile:deleteFile
});
