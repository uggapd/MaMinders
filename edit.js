function defaultTime(){
 tick();let date=tab==='calendar'&&focusDay>=TODAY?focusDay:TODAY,clock=cfg.favorite;
 if(instant(date+'T'+clock)<=NOW){date=day(NOW+D);clock=cfg.morning}
 return date+'T'+clock;
}
function edit(t,inbox=false,dup=false){
 let due=t?.due||defaultTime(),s=t?.seriesId&&db.series.find(r=>r.id===t.seriesId);
 draft={id:'',title:'',group:'',type:'',profile:cfg.profile,rules:rules(profile(cfg.profile)),priority:'normal',checks:[],extra:{},files:[],urls:[],...clone(t||{}),
  inbox:inbox||!!t&&!t.due,date:due.slice(0,10),time:due.slice(11),scope:s?'one':'next',freq:s?.freq||'none',days:s?.days||'12345',every:s?.every||1,until:s?.until||'',series:!!s,page:"main",locked:!!t};
 if(dup){for(const k of ['seriesId','slot','linkId','history','snooze','doneAt','laterSound','scheduledAt'])delete draft[k];Object.assign(draft,{id:'',done:false,cancel:false,series:false,freq:'none',scope:'next',title:t.title+' (salinan)'});draft.checks.forEach(q=>{q.ok=false;q.due=''});if(instant(due)<=NOW){draft.date=defaultTime().slice(0,10);draft.time=defaultTime().slice(11);draft.begin=''}}
 if(t&&overdue(t)&&!dup){draft.date=defaultTime().slice(0,10);draft.time=defaultTime().slice(11);draft.begin=''}
 formMsg='';form();
}
function parseLine(raw){
 tick();
 let text=raw.replace(/\bmalem\b/gi,'malam').replace(/\bnanti\s+(pagi|siang|sore|malam)\b/gi,'hari ini $1').replace(/\b(?:sebentar|ntar)\s+malam\b/gi,'malam ini').replace(/\b(jam|pukul)\s*(\d+)\s*(?:malam|malem)\s+ini\b/gi,'hari ini $1 $2 malam').replace(/\b(jam|pukul)\s*(\d+)\s*(?:am|pm)\b/gi,(m,h,n)=>h+' '+n+(/pm/i.test(m)?' malam':' pagi'));
 text=text.replace(/\b(besok|lusa|hari ini)\s+(\d{1,2})\s+(pagi|siang|sore|malam)\b/gi,'$1 jam $2 $3');
 let extra=/[, ]+(?:ingatkan|ingetin|alarm)(?: aku| saya)?\s+(\d+)\s*(menit|jam)\s+(lagi|sebelum(?:nya)?)/i.exec(text);
 if(extra)text=text.replace(extra[0],'');
 let r=parseSpokenAgenda(text,visible(catalog),draft.group,NOW);
 r.title=r.title.replace(/^Untuk /,'').replace(/\s+(?:nanti|sebelum)$/i,'').trim();
 if(extra){let minutes=Number(extra[1])*(extra[2].toLowerCase()==='jam'?60:1);if(extra[3].toLowerCase()==='lagi')r.begin=new Date(NOW+minutes*M).toISOString().slice(0,16);else r.alarm=minutes}
 const ambiguous=r.time&&/^0[1-9]:|^1[012]:/.test(r.time)&&/\b(?:jam|pukul)\s+(?:[1-9]\b|1[012]\b|[a-z])/i.test(text)&&!/(pagi|siang|sore|malam|menit lagi|jam lagi)/i.test(text);
 if(ambiguous)r.alt=[String(+r.time.slice(0,2)%12).padStart(2,'0')+r.time.slice(2),String(+r.time.slice(0,2)%12+12)+r.time.slice(2)];
 return r;
}
function applyLine(){
 capture();let r=parseLine(draft.title);if(!draft.title.trim())return notify('Masukkan satu kalimat terlebih dahulu.');
 draft.alt=r.alt;draft.title=r.title||draft.title;
 if(r.group){draft.group=r.group;draft.type=''}if(r.type)draft.type=r.type;repairDraft();
 if(!draft.locked)useProfile(chooseProfile(draft));
 if(r.date||r.time){draft.inbox=false;draft.date=r.date||TODAY;if(r.time)draft.time=r.time;}
 if(r.begin)draft.begin=r.begin;
 if(r.alarm){draft.rules.a=[r.alarm];draft.locked=true}
 draft.read=true;
 formMsg=!r.time?'Jam belum dikenali. Pilih waktu atau simpan tanpa jadwal.':r.alt?'Pilih pagi atau malam untuk memastikan jamnya.':'Periksa judul dan jam sebelum menyimpan.';
 form();
}
window.gotVoice=(words,msg)=>{if(!words)return notify(msg||'Belum ada ucapan.');if(!$('form'))edit();if(!$('name'))return;$('name').value=words;applyLine()};
window.gotFile=(uri,name)=>{if($('form')){capture();(draft.files??=[]).push({uri,name});form(true)}};
window.gotSound=uri=>{if($('sound')){$('sound').innerHTML=choices({'':'Bawaan HP',bell:'Bel MaMinders',[uri]:'Nada pilihan HP'},uri)}};
function useProfile(p){draft.rules=rules(p);draft.profile=p.id;draft.savedAlarms=null}
// Render only the current step. The draft is committed only from the main sheet.
const editorPages={
 main:['Tambah agenda'],when:['Tanggal & jam','main'],group:['Kelompok & jenis','main'],
 alarm:['Pengingat','main'],more:['Opsi lainnya','main'],notes:['Catatan','more'],materials:['Berkas & tautan','main'],pick:['Pilih dari Library','materials'],
 place:['Lokasi','more'],checks:['Ceklis','more'],travel:['Persiapan & perjalanan','more'],
 repeat:['Ulangi agenda','more'],extra:['Kolom tambahan','more']
};
function capture(){
 if(!$('form')||!draft)return;
 const d=draft;
 if($('linkUrl')){d.newLink=val('linkUrl');d.newLabel=val('linkLabel')}
 if($('studyTarget'))d.target=val('studyTarget');
 if($('name'))d.title=val('name');
 for(const k of ['date','time','begin','place','url','notes','priority','freq','scope','until'])if($(k))d[k]=val(k);
 for(const k of ['trip','prep','every'])if($(k))d[k]=+val(k);
 for(const k of ['pinned','override'])if($(k))d[k]=$(k).checked;
 if($('weekdays'))d.days=Array.from(sheet.querySelectorAll('[name=weekday]:checked')).map(e=>e.value).join('');
 if(d.page==='checks')d.checks=Array.from(sheet.querySelectorAll('[data-checkname]')).map((e,i)=>({name:e.value,ok:d.checks[i]?.ok||false,due:val('checktime'+i)}));
 sheet.querySelectorAll('[data-extra]').forEach(e=>{d.extra[e.dataset.extra]=e.value});
 if($('a'))d.rules=readRules();
}
function goPage(key,done=false){
 tick();
 const d=draft;
 if(!d||!Object.hasOwn(editorPages,key))return;
 const bad=d.page==='when'&&!done?null:sheet.querySelector('input:invalid');
 if(bad){if(bad.closest('details'))bad.closest('details').open=true;bad.focus();return notify(bad.type==='url'?'Masukkan tautan lengkap dengan https://.':'Periksa kembali isian yang ditandai.')}
 capture();
 if(d.page==='materials'&&d.newLink?.trim()&&!addUrl(d))return;
 if(d.page==='when'){
  if(!done){d.date=d.previousTime.date;d.time=d.previousTime.time}
  else{
  if(!d.date||!d.time||instant(d.date+'T'+d.time)<=NOW)return notify('Pilih tanggal dan jam yang akan datang.');
  d.inbox=false;d.alt=null;d.read=true;formMsg='';
  }
 }
 if(key==='when')d.previousTime={date:d.date,time:d.time};
 if(d.page==='place'&&d.url&&!/^https?:\/\//i.test(d.url))return notify('Awali tautan dengan https:// atau http://.');
 if(d.page==='repeat'&&d.scope!=='one'&&d.freq==='days'&&!d.days)return notify('Pilih setidaknya satu hari.');
 d.page=key;form();
}
function quickDue(v){
 if(v==='tomorrow')return day(NOW+D)+'T'+cfg.morning;
 if(v==='fav')return TODAY+'T'+cfg.favorite;
 return new Date(NOW+Number(v)*M).toISOString().slice(0,16);
}
function shortcutButtons(full=false){
 const list=parseOffsets(cfg.quick).reverse();
 const opts=full?list:[...list.filter(n=>n>=30),...list.filter(n=>n<30)].slice(0,2).sort((a,b)=>a-b);
 if(full&&instant(quickDue('fav'))>NOW)opts.push('fav');
 opts.push('tomorrow');
 return '<div class="chips '+(full?'':'rapid')+'">'+opts.map(n=>{
  const text=n==='fav'?'Hari ini '+cfg.favorite.replace(':','.'):n==='tomorrow'?'Besok '+cfg.morning.replace(':','.'):durationLabel(n)+' lagi';
  return chip(text,'quick',n,!draft.inbox&&quickDue(n)===draft.date+'T'+draft.time);
 }).join('')+'</div>';
}
function editorRow(icon,text,page,aside=''){
 return btn(ic(icon)+'<span class="grow">'+safe(text)+'</span>'+aside+ic('ChevronRight'),'toPane','editorRow','data-val="'+page+'"');
}
function dueText(d){
 const today=d.date===TODAY,tmr=d.date===day(NOW+D);
 if(d.inbox)return 'Tanpa jadwal';
 return (today?'Hari ini':tmr?'Besok':fmt(dateOf(d.date),{weekday:'short',day:'numeric',month:'short',...(d.date.slice(0,4)!==TODAY.slice(0,4)?{year:'numeric'}:{})}))+', '+d.time.replace(':','.');
}
function mainEditor(d){
 const category=[groupText(d),kind(d)?.name].filter(Boolean).join(' · ');
 const extras=[d.priority==='high'?'Penting':'',!d.inbox&&d.freq!=='none'?frequency[d.freq]:'',d.checks.length?d.checks.length+' langkah':'',d.pinned?'Disematkan':''].filter(Boolean);
 return '<div class="micfield"><input id="name" class="field quicktitle" placeholder="Nama agenda" aria-label="Nama agenda" enterkeyhint="done" autocomplete="off" maxlength="500" value="'+safe(d.title)+'">'+icoBtn('Mic','Isi dengan suara','voice')+'</div>'+
 '<div id="parseNote" '+(!formMsg?'hidden':'')+'>'+hint(safe(formMsg))+
 (d.alt?'<div class="chips">'+d.alt.map(x=>chip(x.replace(':','.'),'chooseTime',x)).join('')+'</div>':'')+'</div>'+
 btn('Baca waktu dari judul','parse','link parseLink','id="readLine" hidden')+
 (!d.inbox?shortcutButtons():'')+
 '<div class="editorList">'+editorRow('CalendarDays',dueText(d),'when')+
 editorRow('Layers','Kelompok','group','<span class="choice">'+safe(category)+'</span>')+
 (!d.inbox?'<div id="preview"></div>':'')+
 editorRow('Paperclip','Berkas & tautan','materials',d.files.length+d.urls.length?'<span class="choice">'+(d.files.length+d.urls.length)+' item</span>':'')+
 (d.study?input('studyTarget','Target belajar (opsional)',d.target,'text','placeholder="Mis. Pahami bab 2" maxlength="180"'):'')+
 editorRow('Settings2','Opsi lainnya','more',extras.length?'<span class="choice">'+safe(extras.slice(0,2).join(' · '))+'</span>':'')+'</div>';
}
function dateEditor(d){
 return pair(input('date','Tanggal',d.date,'date','required min="'+TODAY+'"'),input('time','Jam',d.time,'time','required'))+
 '<div><span class="labels">Pilih cepat</span>'+shortcutButtons(true)+'</div>'+
 btn('Tanpa jadwal','inbox','link','data-val="yes"');
}
function extraFields(d){
 return [...new Set([...(kind(d)?.fields||'').split(',').map(x=>x.trim()).filter(Boolean),...Object.keys(d.extra)])];
}
function moreEditor(d){
 const link=(icon,title,sub,page)=>menuRow(icon,title,sub,'toPane',page);
 const fields=extraFields(d);
 return '<div class="menu">'+
 (fields.length?link('BookOpen','Kolom tambahan',fields.join(', '),'extra'):'')+
 link('Pencil','Catatan',d.notes?'Ada catatan':'','notes')+
 link('Flag','Lokasi',d.place,'place')+
 link('ListChecks','Ceklis',d.checks.length?d.checks.length+' langkah':'','checks')+
 (!d.inbox?link('CalendarRange','Ulangi agenda',d.freq==='none'?'':frequency[d.freq],'repeat')+link('Clock3','Persiapan & perjalanan',d.begin?d.begin.replace('T',' '):'','travel'):'')+'</div>'+
 '<div class="settingsRow priority"><span>Prioritas</span><select id="priority" class="field" aria-label="Prioritas">'+choices(colors,d.priority)+'</select></div>'+toggle('pinned','Sematkan di beranda',d.pinned);
}
function repeatEditor(d){
 return (d.series?select('scope','Ubah jadwal untuk',{one:'Kali ini saja',next:'Kali ini dan berikutnya',all:'Seluruh seri yang belum selesai'},d.scope):'')+
 (d.series&&d.scope==='one'?hint('Pilih cakupan lain jika ingin mengubah pola pengulangan.') :
 select('freq','Seberapa sering?',frequency,d.freq)+
 (d.freq==='days'?'<div id="weekdays" class="chips">'+dayLabels.map((l,i)=>'<label class="check"><input type="checkbox" name="weekday" value="'+(i+1)+'" '+(d.days.includes(String(i+1))?'checked':'')+'>'+l+'</label>').join('')+'</div>':'')+
 (d.freq!=='none'?(d.freq!=='days'?input('every','Setiap berapa '+({weekly:'minggu',daily:'hari'}[d.freq]||'bulan')+'?',d.every,'number','required min="1" max="365"'):'')+input('until','Berakhir pada (opsional)',d.until,'date','min="'+d.date+'"')+hint('Jadwal pertama mengikuti tanggal agenda.'):''));
}
function checkEditor(d){
 return d.checks.map((x,i)=>'<div class="quietbox stack tight"><div class="row"><input class="field" data-checkname maxlength="120" aria-label="Langkah '+(i+1)+'" placeholder="Langkah '+(i+1)+'" value="'+safe(x.name)+'">'+btn(ic('X'),'removeCheck','close','data-val="'+i+'" aria-label="Hapus langkah"')+'</div>'+(!d.inbox?input('checktime'+i,'Ingatkan langkah (opsional)',x.due,'datetime-local'):'')+'</div>').join('')+btn('+ Tambah langkah','addCheck');
}
function pageBody(d){
 switch(d.page){
  case 'main':return mainEditor(d);
  case 'when':return dateEditor(d);
  case 'group':return pickers();
  case 'more':return moreEditor(d);
  case 'repeat':return repeatEditor(d);
  case 'checks':return checkEditor(d);
  case 'travel':return input('begin','Mulai mengerjakan',d.begin,'datetime-local')+pair(input('prep','Bersiap (menit)',d.prep||'','number','min="0" max="10080"'),input('trip','Perjalanan (menit)',d.trip||'','number','min="0" max="10080"'))+hint('Waktu berangkat dan bersiap dihitung mundur dari jam agenda.');
  case 'alarm':return select('profile','Profil pengingat',profileOptions(),d.profile)+btn('Kelola jenis profil','manageFromAlarm','link')+alarmForm(d.rules)+
   btn('Simpan sebagai bawaan profil ini','saveFromAlarm','secondary')+hint('Simpan agar agenda berikutnya memakai pengaturan ini saat kamu memilih profil yang sama. Pilih Selesai saja untuk mengubah agenda ini.')+toggle('override','Tetap bunyi saat fokus atau jam tenang',d.override);
  case 'extra':return extraFields(d).map((name,i)=>input('ex'+i,safe(name),d.extra[name]||'','text','data-extra="'+safe(name)+'" maxlength="200"')).join('');
  case 'place':return input('place','Lokasi (opsional)',d.place);
  case 'materials':return materialsEditor(d);
  case 'pick':return pickFromLibrary(d);
  case 'notes':return '<label><span class="labels">Catatan</span><textarea id="notes" class="field" rows="4" maxlength="4000">'+safe(d.notes||'')+'</textarea></label>';
 }
}
function form(keep=false){
 tick();const d=draft,main=d.page==='main',[name,parent]=editorPages[d.page];
 const heading=main?sheetTitle(d.id?'Ubah agenda':name):backTitle(name,'toPane',parent);
 const label=main?(d.inbox?'Simpan tanpa jadwal':d.id?'Simpan perubahan':'Simpan agenda'):d.page==='when'?'Gunakan waktu ini':d.page==='pick'?'Gunakan pilihan':'Selesai';
 openSheet(heading+'<form id="form" class="pane-'+d.page+'" novalidate>'+pageBody(d)+
 '<div class="bottomAction"><div id="formError" role="status" class="hint danger"></div>'+submit(label)+'</div></form>',keep);
 if(main)updatePreview();
}
function asTask(d){
 const t={};for(const k of ['title','group','type','rules','profile','priority','pinned','override','begin','trip','prep','url','urls','target','study','notes','place','checks','extra','files','seriesId','slot','history','linkId','snooze','laterSound','scheduledAt'])if(d[k]!=null)t[k]=clone(d[k]);
 t.id=d.id||createId();t.title=d.title.trim();t.done=false;t.cancel=false;t.due=d.inbox?'':d.date+'T'+d.time;t.alarm=t.rules.a.length>0;
 t.checks=t.checks.filter(x=>x.name.trim());
 if(d.inbox){t.begin='';t.trip=t.prep=0;t.checks.forEach(x=>x.due='')}
 return t;
}
function updatePreview(){
 if(!$('preview')||!draft||draft.page!=='main'||draft.inbox)return;
 try{
  capture();tick();const t=asTask(draft),timeLeft=instant(t.due)-NOW;
  const arr=preview(t),sound=arr.filter(q=>q.sound),enabled=t.rules.a.length>0;
  const at=s=>(s.at.slice(0,10)!==t.due.slice(0,10)?sdate(s.at)+' ':'')+time(s.at);
  let message=sound.length?'Alarm '+sound.slice(0,2).map(at).join(' · ')+(sound.length>2?' +'+(sound.length-2):''):'Tanpa alarm',opt='';
  if(!(timeLeft>0))opt=hint('Pilih jam yang akan datang.');
  else if(!sound.length&&enabled){
   if(arr.some(q=>q.quiet))message='Alarm diheningkan';
   else{
    message='Waktu alarm sudah lewat';
    const mins=Math.floor((timeLeft-15000)/M);
    if(mins>0){const before=Math.min(mins,Math.max(1,Math.ceil(timeLeft/M)-3));opt='<div class="chips">'+chip('Bunyikan '+when(instant(t.due)-before*M),'adapt',before)+chip('Tanpa bunyi','adapt',0)+'</div>'}
    else message='Hanya notifikasi tenggat';
   }
  }
  const same=tasks.find(x=>x.id!==t.id&&!x.done&&!x.cancel&&x.due===t.due);
  const content='<div class="alarmLine">'+editorRow('AlarmClock',message,'alarm')+
  '<input class="switch" type="checkbox" role="switch" id="useAlarm" aria-label="Gunakan alarm" '+(enabled?'checked':'')+'></div>'+opt+
  (same?'<p class="hint danger">Bersamaan dengan '+safe(same.title)+'</p>':'');
  const box=$('preview');if(box._content!==content){box.innerHTML=content;box._content=content}
  $('formError').textContent='';
 }catch(e){$('formError').textContent=e.message}
}
function scheduleKey(t){
 const r=t.rules||{};
 return JSON.stringify([t.due,[...(r.a||[])].sort((a,b)=>a-b),[...(r.v||[])].sort((a,b)=>a-b),t.begin||'',t.prep||0,t.trip||0]);
}
function hasTimeWords(s){return /\b(?:jam|pukul|besok|lusa|hari ini|menit lagi|malam ini|\d{1,2}[:.]\d{2})\b/i.test(s)}
function saveForm(){
 capture();tick();const d=draft;
 if(!d.title.trim()){$('name').focus();return notify('Isi nama agenda.');}
 if(!d.inbox&&!d.read&&!d.id&&hasTimeWords(d.title)){applyLine();return}
 if(d.title.length>120)return notify('Ringkas judul hingga 120 karakter.');
 if(!d.inbox&&d.alt)return notify('Pilih jam pagi atau malam terlebih dahulu.');
 const t=asTask(d),prior=find(t.id);
 if(prior&&(prior.done||prior.cancel))return notify('Status sudah berubah. Buka kembali agenda ini.');
 if(!d.inbox){
 if(!(instant(t.due)>NOW))return notify('Pilih tenggat setelah waktu sekarang.');
 if(t.begin&&t.begin>=t.due)return notify('Waktu mulai harus sebelum tenggat.');
 if(t.checks.some(x=>x.due&&x.due>=t.due))return notify('Atur pengingat ceklis sebelum tenggat.');
 if((!prior||scheduleKey(prior)!==scheduleKey(t))&&t.rules.a.length&&instant(t.due)-NOW<=Math.min(...t.rules.a)*M&&instant(t.due)-NOW>75000)return notify('Semua alarm sudah lewat. Pilih waktu pengganti atau Tanpa bunyi.');
 if(d.freq==='days'&&!d.days&&d.scope!=='one')return notify('Pilih minimal satu hari.');
 if(d.freq!=='none'&&d.scope!=='one'&&d.until&&d.until<d.date)return notify('Tanggal akhir pengulangan terlalu awal.');
 }
 if(t.url&&!/^https?:\/\//i.test(t.url))return notify('Periksa angka dan tautan. Awali tautan dengan https://');
 if(!prior||scheduleKey(prior)!==scheduleKey(t)){t.scheduledAt=Date.now();delete t.snooze;delete t.laterSound}
 log(t,prior?prior.due!==t.due?'Dijadwalkan ulang · '+shortDue(t):'Agenda diubah':'Dibuat');
 if(d.series&&d.scope!=='one'&&!d.inbox){
   const old=db.series.find(x=>x.id===d.seriesId);
   if(d.scope==='all'&&old){
      for(const x of tasks)if(x.seriesId===d.seriesId&&!x.done&&!x.cancel&&x.slot<d.slot){
        x.title=t.title;x.group=t.group;x.type=t.type;x.profile=t.profile;x.priority=t.priority;x.rules=clone(t.rules);x.due=x.due.slice(0,11)+d.time;x.notes=t.notes;x.place=t.place;x.url=t.url;
      }
   }
   db.series=db.series.filter(x=>x.id!==d.seriesId);
   db.tasks=tasks=tasks.filter(x=>x.seriesId!==d.seriesId||x.slot<=d.slot||x.done||x.cancel);
   for(const x of tasks)if(x.seriesId===d.seriesId)delete x.seriesId;
   delete t.seriesId;delete t.slot;
 }
 if(!d.inbox&&d.freq!=='none'&&d.scope!=='one'){
  let id=createId();t.seriesId=id;t.slot=d.date;
  db.series.push({id,seed:clone(t),freq:d.freq,every:d.every,days:d.days,until:d.until,last:d.date});
 }
 let pos=tasks.findIndex(x=>x.id===t.id);if(pos<0)tasks.push(t);else tasks[pos]=t;
 if(!persist())return;
 closeSheet();render();if(t.study&&t.due&&t.files.length){return studyReminder(t)}notify(t.due?'Tersimpan · '+shortDue(t):'Agenda tanpa jadwal tersimpan.');
}
function editAction(a,v){
 if(a==='toPane')return goPage(v);
 if(a==='voice'){Device.speak();return}
 if(a==='parse'){applyLine();return}
 capture();let d=draft;
 if(a==='quick'){
  tick();let due=quickDue(v);d.inbox=false;d.page='main';
  d.date=due.slice(0,10);d.time=due.slice(11);d.alt=null;d.read=true;formMsg='';
 }
 if(a==='chooseTime'){d.time=v;d.alt=null;formMsg=''}
 if(a==='group'){if(d.group!==v)d.type='';d.group=v;if(!v||!visible(groupBy(v)?.types||[]).length)d.page='main'}
 if(a==='kind'){d.type=v;d.page='main'}
 if((a==='group'||a==='kind')&&!d.locked)useProfile(chooseProfile(d));
 if(a==='inbox'){d.inbox=v==='yes';d.page='main';formMsg='';d.alt=null}
 if(a==='adapt'){d.rules.a=Number(v)?[+v]:[];d.locked=true}
 if(a==='attach'){Device.pickFile(30);return}
 if(a==='removeFile')d.files.splice(+v,1);
 if(a==='addCheck')d.checks.push({name:'',ok:false,due:''});
 if(a==='removeCheck')d.checks.splice(+v,1);
 form(d.page!=='main');if(a==='addCheck')sheet.querySelectorAll('[data-checkname]')[d.checks.length-1]?.focus()
}
function closeTask(t,action){
 if(!t)return;
 const before=clone(t);
 if(action==='restore'){t.done=false;t.cancel=false;delete t.doneAt;log(t,'Dipulihkan')}
 else{t.done=action==='done';t.cancel=!t.done;t.doneAt=Date.now();delete t.snooze;log(t,t.done?'Selesai':'Dibatalkan')}
 if(!persist())return;
 closeSheet();render();undoData=before;notify(action==='restore'?'Dipulihkan.':action==='done'?'Agenda selesai.':'Agenda dibatalkan.',true)
}
function postpone(t){
 const d=new Date(wallClock()+cfg.snooze*M).toISOString().slice(0,16);
 openSheet(sheetTitle('Ingatkan lagi')+hint('Tenggat tetap '+shortDue(t)+'.')+'<div class="chips">'+[...new Set([5,10,15,30,60,cfg.snooze])].map(x=>chip(x+' mnt','delay',x)).join('')+'</div>'+input('later','Waktu pilihan',d,'datetime-local')+toggle('beep','Bunyikan alarm',true)+'<p class="danger hint" id="delayWarn"></p>'+taskBtn(t,'Jadwalkan pengingat','delaySave','primary'));
 $('later').onchange=()=>{$('delayWarn').textContent=val('later')>=t.due?'Pengingat ini akan melewati tenggat.':''};$('later').onchange()
}
