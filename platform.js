'use strict';
const nativeMode=!!window.Device?.load;
const hosted=!nativeMode&&/^[0-9a-f]{64}$/.test(HOST_ACCOUNT);
const scopeKey='mm1.'+(hosted?HOST_ACCOUNT:nativeMode?'mobile':'portable')+'.';
const fetchLocal=(k,fallback=null)=>{try{return JSON.parse(localStorage.getItem(scopeKey+k))??fallback}catch{return fallback}};
const writeLocal=(k,data)=>{try{localStorage.setItem(scopeKey+k,JSON.stringify(data));return true}catch{return false}};
const cachedClock=nativeMode?JSON.parse(Device.clock()||'{}'):fetchLocal('clock',{});
function storeClock(c){
 if(nativeMode)Device.clockSave(JSON.stringify(c));
 else if(!writeLocal('clock',c))notify('Browser ini membatasi penyimpanan.');
}
if(!nativeMode){
 const blank='{"tasks":[]}';
 const readState=()=>localStorage.getItem(scopeKey+'state')||blank;
 const toLocal=s=>new Date(s).getTime(),stamp=t=>new Date(t-new Date(t).getTimezoneOffset()*60000).toISOString().slice(0,16);
 function schedule(t,c,all=false){
  if(!t.due||t.done||t.cancel)return [];
  const events=[],due=toLocal(t.due);
  function add(key,at,label,sound=false){
   if(!Number.isFinite(at)||!all&&at<=Date.now())return;
   const date=stamp(at),clock=date.slice(11);
   const quiet=!!(sound&&!t.override&&(c.focus&&t.priority!=='high'||c.quiet&&(c.from<c.to?clock>=c.from&&clock<c.to:clock>=c.from||clock<c.to)));
   events.push({key,at:date,epoch:at,label,sound:sound&&!quiet,quiet});
  }
  add('due',due,'Tenggat',!!t.rules?.last);
  for(const m of t.rules?.a||[])add('a'+m,due-m*60000,'Alarm',true);
  for(const m of t.rules?.v||[])add('v'+m,due-m*60000,'Pengingat');
  if(t.trip)add('t'+t.trip,due-t.trip*60000,'Berangkat');
  if(t.prep)add('p'+t.prep,due-(t.prep+(t.trip||0))*60000,'Persiapan');
  if(t.begin)add('begin',toLocal(t.begin),'Mulai mengerjakan');
  if(t.snooze)add('later',t.snooze,'Pengingat lanjutan',t.laterSound);
  (t.checks||[]).forEach((q,i)=>{if(q.due&&!q.ok)add('c'+i,toLocal(q.due),'Ceklis · '+q.name)});
  return events.sort((a,b)=>a.epoch-b.epoch)
 }
 function roll(data){
  const today=Date.parse(stamp(Date.now()).slice(0,10)+'T12:00Z'),DAY=86400000;
  const dt=s=>Date.parse(s+'Z'),str=t=>new Date(t).toISOString().slice(0,16);
  let changed=false;
  for(const r of data.series||[]){
   const seed=r.seed,base=dt(seed.due),every=Math.max(1,Math.min(365,+r.every||1));
   let last=dt(r.last+'T12:00');
   for(let i=0;last<=today+45*DAY&&i<4096;i++){
    let next=last,step=every;
    if(r.freq==='days'){
     do{next+=DAY}while(!String(r.days).includes(String(new Date(next).getUTCDay()||7))&&next<last+7*DAY);
    }else if(['end','monthly'].includes(r.freq)){
     const date=new Date(last),yr=date.getUTCFullYear(),mo=date.getUTCMonth()+step;
     const end=new Date(Date.UTC(yr,mo+1,0)).getUTCDate();
     next=Date.UTC(yr,mo,r.freq==='end'?end:Math.min(end,new Date(base).getUTCDate()),12);
    }else next+=step*(r.freq==='weekly'?7:1)*DAY;
    const day=str(next).slice(0,10);if(r.until&&day>r.until)break;
    const el=JSON.parse(JSON.stringify(seed)),shift=s=>s?str(dt(s)+next-dt(seed.due.slice(0,10)+'T12:00')):'';
    el.due=shift(seed.due);el.begin=shift(seed.begin);
    el.checks.forEach(q=>{q.ok=false;q.due=shift(q.due)});
    Object.assign(el,{id:r.id+'_'+day,seriesId:r.id,slot:day,history:[],done:false,cancel:false});
    for(const k of ['snooze','doneAt','laterSound','linkId'])delete el[k];
    if(!data.tasks.some(t=>t.id===el.id))data.tasks.push(el);
    r.last=day;last=next;changed=true
   }
  }
  return changed
 }
 let blocked=false;
 try{const obj=JSON.parse(readState());if(roll(obj))localStorage.setItem(scopeKey+'state',JSON.stringify(obj))}catch{blocked=true}
 window.Device={
  load(){try{return readState()}catch{return blank}},
  save(prev,raw){try{
   if(readState()!==prev)return 'STALE';
   const s=JSON.parse(raw);roll(s);raw=JSON.stringify(s);localStorage.setItem(scopeKey+'state',raw);return raw
  }catch{return ''}},
  preview:(a,b)=>JSON.stringify(schedule(JSON.parse(a),JSON.parse(b))),
  accessStatus:()=>JSON.stringify({notifications:window.Notification?.permission==='granted',board:true,exact:true,full:true}),
  permission:async()=>{try{await Notification.requestPermission();permissions()}catch{notify('Notifikasi tidak didukung di sini. Buka versi web melalui HTTPS.');}},
  test:()=>{activateChime();setTimeout(()=>alertUser('Pengingat uji','Suara dan notifikasi MaMinders',true),1200);return true},
  calendar:()=> 'unavailable',sound:()=>notify('Nada khusus tersedia di Android.'),
  speak(){const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech)return notify('Gunakan mikrofon pada papan ketik.');
   const r=new Speech();r.lang='id-ID';r.onresult=e=>gotVoice(e.results[0][0].transcript);r.onerror=()=>notify('Suara tidak terbaca. Periksa izin mikrofon.');r.start()},
  share:async text=>{try{if(navigator.share)await navigator.share({text});else{await navigator.clipboard.writeText(text);notify('Disalin.')}}catch{notify('Berbagi dibatalkan.')}},open:u=>{if(/^https?:\/\//i.test(u))window.open(u,'_blank','noopener')},
  pickFile:()=>notify('Pilih berkas melalui Library.')
 };
 function alertUser(title,body,bell,id){
  if(bell)playChime();
  if(window.Notification?.permission==='granted')try{const n=new Notification(title,{body,tag:id});n.onclick=()=>{window.focus();if(id&&find(id))detail(find(id))}}catch{}
  notify(title+' · '+body)
 }
 let lastBeat=Date.now()-15000,expanded='';
 function checkReminders(){
  const now=Date.now(),prev=lastBeat;lastBeat=now;
  if(stamp(now).slice(0,10)!==expanded){expanded=stamp(now).slice(0,10);if(roll(db)&&persist())render()}
  for(const t of tasks){
   for(const e of schedule(t,cfg,true)){
    if(e.epoch<=prev||e.epoch>now||e.epoch<now-3600000||e.epoch<Number(t.scheduledAt||0))continue;
    const key=t.id+'_'+e.key+'_'+e.epoch;
    if(fetchLocal('seen',[]).includes(key))continue;
    writeLocal('seen',[...fetchLocal('seen',[]).slice(-220),key]);
    alertUser(e.label,t.title,e.sound,t.id);
   }
  }
 }
 setInterval(checkReminders,10000);
 window.addEventListener('storage',e=>{if(e.key===scopeKey+'state')window.deviceRefresh()});
 document.addEventListener('pointerdown',()=>activateChime(),{once:true});
 if(blocked)setTimeout(()=>notify('Penyimpanan lokal terblokir. Izinkan penyimpanan sebelum mengisi data.'),1000);
}
