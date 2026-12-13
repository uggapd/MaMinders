const settingSections={
 agenda:['Agenda & kelompok','Layers','Pintasan waktu dan jenis kegiatan'],
 alarms:['Alarm & suara','AlarmClock','Profil, nada, tunda dan jam tenang'],
 alerts:['Notifikasi','Bell','Agenda di panel HP dan ringkasan'],
 look:['Tampilan','Palette','Tema, ukuran teks dan urutan menu'],
 data:['Data & kalender','BriefcaseBusiness','Cadangan, sinkronisasi dan statistik']
};
function settings(){
 setAccent(readAccent());
 const p=JSON.parse(Device.accessStatus());
 const help=!p.notifications?'Izinkan notifikasi':!p.exact?'Aktifkan alarm tepat waktu':p.error||cfg.board&&!p.board?'Periksa izin pengingat':'Periksa izin dan coba bunyi alarm';
 const rows=Object.entries(settingSections).filter(([k])=>nativeMode||k!=='alerts').map(([key,[title,icon,sub]])=>menuRow(icon,title,sub,'prefMenu',key));
 rows.unshift(menuRow('Palette','Warna aplikasi',(Object.keys(accents).find(k=>accents[k]===readAccent())||readAccent().toUpperCase())+' · Di perangkat ini','palettePanel'),menuRow('Adjust','Atur beranda','Pindahkan kartu atau atur visibilitas','arrange'),menuRow('Stopwatch','Timer belajar','Hitung mundur dan Pomodoro','openClock'));
 const test=menuRow('Music',nativeMode?'Izin & uji alarm':'Notifikasi browser',nativeMode?help:'Pengingat selama halaman terbuka','permissions');
 if(!nativeMode||p.notifications&&p.exact&&!p.error&&(!cfg.board||p.board))rows.push(test);else rows.unshift(test);
 openSheet(sheetTitle('Pengaturan')+profileEntry()+'<div class="menu settingsMenu">'+rows.join('')+'</div><p class="version">'+btn('Tentang MaMinders','about','link')+'</p>');
}
function prefMenu(key){
 const item=(icon,title,hint,key)=>menuRow(icon,title,hint,'prefEdit',key);
 const status=x=>x?'Aktif':'Nonaktif';
 const pages={
  agenda:()=>item('Clock3','Pintasan waktu','Hari ini '+cfg.favorite.replace(':','.')+' · Besok '+cfg.morning.replace(':','.'),'shortcuts')+
   menuRow('Layers','Kelompok & jenis kegiatan','Nama, ikon dan kolom tambahan','manage'),
  alarms:()=>menuRow('AlarmClock','Profil pengingat','Bawaan · '+profile(cfg.profile).name,'profiles')+
   item('Clock3','Tunda alarm',durationLabel(cfg.snooze),'snooze')+
   item('Bell','Fokus & jam tenang',cfg.focus?'Fokus aktif':cfg.quiet?cfg.from+' – '+cfg.to:'Nonaktif','quiet'),
  alerts:()=>item('Bell','Agenda di panel notifikasi',cfg.board?'Mulai '+durationLabel(cfg.lead)+' sebelumnya':'Nonaktif','board')+
   (cfg.board?item('Settings2','Isi & tombol panel','Hitung mundur, Selesai dan Tunda','buttons')+
   item('Clock3','Pengulangan & keterlambatan','Atur sampai kapan agenda tampil','late'):'')+
   item('CalendarRange','Ringkasan agenda','Malam · '+status(cfg.night)+' / Mingguan · '+status(cfg.week),'summaries')+
   item('Pencil','Teks & privasi',cfg.private?'Judul disamarkan saat terkunci':'Gaya pesan dan layar kunci','privacy'),
  look:()=>item('Palette','Tema & ukuran teks',({system:'Ikuti perangkat',light:'Terang',dark:'Gelap'})[cfg.theme]+' · '+cfg.scale+' px','style')+
   item('House','Isi beranda','Pilih dan urutkan bagian beranda','blocks')+
   item('Layers','Navigasi','Ubah urutan tombol','nav'),
  data:()=>menuRow('Cloud','Akun & perangkat','Sinkronisasi dan berkas offline','account')+menuRow('BriefcaseBusiness','Cadangan data','Simpan atau pulihkan agenda','backup')+
   (nativeMode?menuRow('CalendarDays','Kalender & kerja bersama','Ambil agenda dari kalender HP','calList'):'')+
   menuRow('ListChecks','Statistik','Progres tujuh hari terakhir','dataStats')
 };
 openSheet(managerHeading(settingSections[key][0],'settings')+'<div class="menu">'+pages[key]()+'</div>');
}
function permissions(){
 if(!nativeMode){
  const enabled=window.Notification?.permission==='granted';
  return openSheet(managerHeading('Notifikasi browser','settings')+hint('Pengingat dan suara web memerlukan tab tetap terbuka. Untuk alarm saat layar terkunci, gunakan aplikasi Android.')+
   (enabled?hint('Notifikasi diizinkan.'):btn('Izinkan notifikasi','permission','secondary',valAttr('notifications')))+btn('Uji pengingat','testAlarm','primary'));
 }
 const p=JSON.parse(Device.accessStatus());
 function line(s,k){return '<div class="settingsRow"><b>'+s+'</b>'+btn(p[k]?'Diizinkan':'Aktifkan','permission','chip','data-val="'+k+'" '+(p[k]&&k!=='notifications'?'disabled':''))+'</div>'}
 openSheet(managerHeading('Izin & uji alarm','settings')+'<div id="permissions">'+line('Notifikasi','notifications')+line('Mikrofon','microphone')+line('Alarm tepat waktu','exact')+line('Alarm layar penuh','full')+'</div>'+
 hint('Nyalakan izin dan periksa volume alarm. Ketuk tombol di bawah, lalu kunci layar selama satu menit.')+
 btn('Uji alarm 1 menit','testAlarm','primary',p.exact&&p.notifications?'':'disabled')+
 (p.error?'<p class="warning">Android belum menerima jadwal. Periksa izin lalu buka ulang aplikasi.</p>':'')+hint('Penghematan daya dan pengaturan layar kunci HP dapat memengaruhi pengingat.'));
}
function profileList(){
 openSheet((draft?.page==='alarm'?managerHeading('Profil pengingat','returnAlarm'):backTitle('Profil pengingat','prefMenu','alarms'))+hint('Pilih profil untuk mengubah waktu, nada atau getaran.')+
 '<div class="manageList">'+profiles.map(p=>btn('<span class="grow"><strong>'+safe(p.name)+(p.id===cfg.profile?' · Bawaan':'')+'</strong><small>'+p.a.length+' alarm · '+(p.v.length+1)+' notifikasi</small></span>'+ic('Pencil'),'profileEdit','manageRow','data-val="'+p.id+'"')).join('')+'</div>'+btn('+ Profil baru','profileNew','primary'));
}
function profileEditor(id,dup=false){
 let p=id?profile(id):{...basic,name:''};
 const key=dup||!id?'':id,count=tasks.filter(t=>t.profile===key&&!t.done&&!t.cancel).length;
 openSheet(managerHeading('Atur profil','profiles')+'<form id="profileEdit" data-key="'+key+'">'+input('pname','Nama profil',p.name+(dup?' (salinan)':''),'text','required maxlength="48"')+alarmForm(p)+toggle('primaryProfile','Gunakan sebagai bawaan',cfg.profile===key)+
 (count?toggle('bulk','Terapkan juga ke '+count+' agenda aktif, termasuk yang diatur sendiri',false):'')+(count?hint('Biarkan pilihan ini mati agar agenda lama tetap sama.'):'')+'<div class="bottomAction">'+submit('Simpan profil')+'</div>'+'</form>'+
 (key?'<div class="actions">'+btn('Gandakan','profileCopy','secondary','data-val="'+key+'"')+(profiles.length>1?btn('Hapus','profileDelete','link danger','data-val="'+key+'"'):'')+'</div>':''));
}
function saveProfile(el){
 const k=el.dataset.key,n=val('pname').trim();if(!n||profiles.some(p=>p.id!==k&&p.name.toLowerCase()===n.toLowerCase()))return notify('Pakai nama profil yang unik.');
 const p={id:k||createId(),name:n,...readRules()};
 if(k)profiles[profiles.findIndex(x=>x.id===k)]=p;else profiles.push(p);
 if($('primaryProfile').checked)cfg.profile=p.id;
 if($('bulk')?.checked)for(const t of [...tasks,...db.series.map(s=>s.seed)])if(t.profile===k&&!t.done&&!t.cancel){t.rules=rules(p);delete t.snooze;log(t,'Profil diperbarui');t.scheduledAt=Date.now()}
 if(persist()){
  render();
  if(draft?.page==='alarm'){
   useProfile(profile(p.id));draft.locked=true;form();return
  }
  profileList()
 }
}
function removeProfile(id){
 if(profiles.length<2)return;
 profiles.splice(profiles.findIndex(p=>p.id===id),1);
 if(cfg.profile===id)cfg.profile=profiles[0].id;
 for(const g of catalog)for(const x of [g,...g.types])if(x.profile===id)x.profile='';
 if(persist()){
  render();
  if(draft?.page==='alarm'){
   if(!profiles.some(x=>x.id===draft.profile))useProfile(profile(cfg.profile));

  }
  profileList()
 }
}
// A preset or an explicit value in a human-friendly unit.
function durationChoice(id,title,n,list,max,zero=''){
 const options=Object.fromEntries(list.map(x=>[x,x?durationLabel(x):zero]));
 options.custom='Atur sendiri';
 const custom=!list.includes(n),unit=n&&n%1440===0?1440:n&&n%60===0?60:1;
 return '<div class="durationChoice" data-field="'+id+'" data-max="'+max+'"><label><span class="labels">'+title+'</span>'+
 '<select class="field" id="'+id+'" data-duration>'+choices(options,custom?'custom':n)+'</select></label>'+
 '<div class="customTimeFields" '+(custom?'':'hidden')+'><input type="text" inputmode="numeric" class="field" id="'+id+'Amount" aria-label="Jumlah" maxlength="6" value="'+(n?n/unit:1)+'">'+
 '<select class="field" id="'+id+'Unit" aria-label="Satuan">'+choices({1:'menit',60:'jam',1440:'hari'},unit)+'</select></div></div>';
}
function reveal(id,label,body){
 return '<div class="reveal">'+toggle(id,label,cfg[id])+'<div class="stack" '+(cfg[id]?'':'hidden')+'>'+body+'</div></div>';
}
function sorted(arr,labels,check){
 return arr.map(k=>'<div data-block="'+k+'" class="between reorder"><label class="check">'+(check?'<input type="checkbox" '+(cfg.blocks.includes(k)?'checked':'')+'>':'')+labels[k]+'</label><div>'+btn('↑','up','close','aria-label="Naik"')+btn('↓','down','close','aria-label="Turun"')+'</div></div>').join('');
}
function prefEdit(key){
 if(key==='blocks')return arrangeDesk();
 const panels={
  shortcuts:['agenda','Pintasan waktu',()=>offsetPicker('quick','Pilihan waktu relatif',parseOffsets(cfg.quick))+
    hint('Hingga dua pintasan muncul di awal. Durasi mulai dari 30 menit didahulukan. Ketuk tanggal untuk pilihan lainnya.')+
    pair(input('favorite','Hari ini',cfg.favorite,'time','required'),input('morning','Besok',cfg.morning,'time','required'))+
    hint('Jika jam hari ini terlewat, agenda baru memakai jam besok.')],
  snooze:['alarms','Tunda alarm',()=>durationChoice('snooze','Ingatkan lagi setelah',cfg.snooze,[5,10,15,30,60],1440)+hint('Tombol Tunda memakai waktu ini. Tenggat agenda tetap sama.')],
  quiet:['alarms','Fokus & jam tenang',()=>toggle('focus','Mode fokus',cfg.focus)+hint('Hanya agenda penting dan yang dikecualikan dapat berbunyi.')+
   reveal('quiet','Jadwalkan jam tenang',pair(input('from','Mulai',cfg.from,'time','required'),input('to','Sampai',cfg.to,'time','required'))+
    hint('Semua alarm hening, kecuali untuk agenda yang diizinkan tetap berbunyi.'))],
  board:['alerts','Agenda di panel notifikasi',()=>reveal('board','Tampilkan agenda terdekat',
   durationChoice('lead','Mulai tampil sebelum tenggat',cfg.lead,[30,60,180,360,720,1440,4320,10080],525600)+
   hint('Agenda berikutnya muncul setelah yang ini selesai. Android dapat mengizinkan usapan saat layar terbuka. Mengusap tidak menyelesaikan agenda.'))],
  buttons:['alerts','Isi & tombol panel',()=>toggle('allDay','Sertakan agenda hari ini',cfg.allDay)+toggle('countdown','Tampilkan hitung mundur',cfg.countdown)+
   toggle('boardDone','Tombol Selesai',cfg.boardDone)+reveal('boardDelay','Tombol Tunda',toggle('boardSound','Bunyikan alarm setelah ditunda',cfg.boardSound))],
  late:['alerts','Pengulangan & keterlambatan',()=>durationChoice('repeatBoard','Ulangi notifikasi sebelum tenggat',cfg.repeatBoard||0,[0,5,15,30,60,180],10080,'Jangan ulangi')+
   reveal('keepLate','Tetap tampil jika terlambat',durationChoice('lateFor','Sembunyikan setelah',cfg.lateFor||0,[0,30,60,180,1440,4320],525600,'Sampai ditangani'))],
  summaries:['alerts','Ringkasan agenda',()=>reveal('night','Setiap malam',input('nightTime','Jam setempat',cfg.nightTime,'time','required'))+
   reveal('week','Setiap minggu',pair(select('weekDay','Hari',Object.fromEntries(dayLabels.map((s,i)=>[i+1,s])),cfg.weekDay),input('weekTime','Jam',cfg.weekTime,'time','required'))+
   toggle('localWeek','Ikuti zona waktu HP',cfg.localWeek)+hint('Jika dimatikan, ringkasan mingguan menggunakan WIB.'))],
  privacy:['alerts','Teks & privasi',()=>select('tone','Gaya pesan',{normal:'Ringkas',soft:'Lembut',firm:'Tegas'},cfg.tone)+
   toggle('private','Samarkan judul saat HP terkunci',cfg.private)+hint('Layar alarm penuh dan widget tetap menampilkan judul.')],
  style:['look','Tema & ukuran teks',()=>select('theme','Tema',{system:'Ikuti perangkat',light:'Terang',dark:'Gelap'},cfg.theme)+
   select('scale','Ukuran teks',{14:'Kecil',16:'Normal',18:'Besar',20:'Ekstra besar'},cfg.scale)+toggle('compact','Ringkas kartu agenda',cfg.compact)],
  nav:['look','Navigasi',()=>hint('Tombol tambah tetap di tengah.')+'<div id="navOrder">'+sorted(cfg.nav,titles,false)+'</div>']
 };
 const [parent,title,body]=panels[key];
 openSheet(backTitle(title,'prefMenu',parent)+'<form id="prefs" data-parent="'+parent+'">'+body()+'<div class="bottomAction">'+submit('Simpan')+'</div></form>');
}
function savePrefs(el){
 const c=clone(cfg);
 for(const e of el.elements)if(e.name&&!e.closest('[hidden]'))c[e.name]=e.type==='checkbox'?e.checked:e.type==='number'||['weekDay','scale'].includes(e.name)?+e.value:e.value;
 for(const box of el.querySelectorAll('.durationChoice')){
  if(box.closest('[hidden]'))continue;
  const k=box.dataset.field,custom=val(k)==='custom',n=custom?Number(val(k+'Amount'))*Number(val(k+'Unit')):+val(k);
  if(custom&&(!/^\d+$/.test(val(k+'Amount'))||n<1||n>+box.dataset.max))return notify('Masukkan bilangan bulat positif hingga '+durationLabel(+box.dataset.max)+'.');
  c[k]=n;
 }
 if(c.repeatBoard>0&&c.repeatBoard<5)return notify('Pilih jeda minimal 5 menit atau Jangan ulangi.');
 if($('quick'))c.quick=parseOffsets(c.quick).reverse().join(',');
 if($('quiet')&&c.quiet&&c.from===c.to)return notify('Jam mulai dan berakhir harus berbeda.');
 if($('blocks'))c.blocks=[...$('blocks').children].filter(x=>x.querySelector('input').checked).map(x=>x.dataset.block);
 if($('navOrder'))c.nav=[...$('navOrder').children].map(x=>x.dataset.block);
 db.cfg=c;if(persist()){render();prefMenu(el.dataset.parent)}
}
function validId(v){return typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9_-]{0,120}$/.test(v)}
function validateRestore(o){
 const arr=Array.isArray,isDate=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(s)&&Number.isFinite(instant(s))&&new Date(instant(s)).toISOString().slice(0,16)===s;
 const rule=r=>r&&['a','v'].every(k=>arr(r[k])&&r[k].every(n=>Number.isInteger(n)&&(n>0||k==='a'&&n===0)&&n<=525600))&&['duration','last'].every(k=>Number.isInteger(r[k])&&r[k]>=0&&r[k]<=180);
 delete o.links;
 function task(t){
  if(!t||!validId(t.id)||typeof t.title!=='string'||!t.title||!rule(t.rules)||!arr(t.history)||!t.history.every(x=>typeof x.when==='string'&&typeof x.text==='string')||!arr(t.checks)||!t.checks.every(q=>typeof q.name==='string'&&(!q.due||isDate(q.due)))||!Object.hasOwn(colors,t.priority)||t.due!==''&&!isDate(t.due)||t.begin&&!isDate(t.begin)||t.seriesId&&!validId(t.seriesId))throw Error();
  if(t.extra&&typeof t.extra!=='object')throw Error();t.files=[];delete t.linkId;delete t.snooze;t.rules.tone=t.rules.tone==='bell'?'bell':'';t.scheduledAt=Date.now();
 }
 if(o.backupFormat!=='MaMinders-1'||!arr(o.tasks)||!arr(o.profiles)||!o.profiles.length||!arr(o.series)||!arr(o.catalog))throw Error();
 o.tasks.forEach(task);for(const s of o.series){if(!validId(s.id)||!isDate(s.last+'T12:00')||!s.seed.due||!Object.hasOwn(frequency,s.freq))throw Error();task(s.seed)}
 for(const g of o.catalog){if(!arr(g.types)||!Object.hasOwn(shapes,g.icon)||!Number.isInteger(g.color)||!autumn[g.color])throw Error();for(const k of [g,...g.types])if(!validId(k.id)||typeof k.name!=='string'||k.fields&&typeof k.fields!=='string')throw Error()}
 for(const p of o.profiles){if(!validId(p.id)||!rule(p)||typeof p.name!=='string')throw Error();if(p.tone!=='bell')p.tone=''}
 const c=o.cfg;
 if(!arr(c.nav)||[...c.nav].sort().join()!=='all,calendar,home,library'||!arr(c.blocks)||!c.blocks.every(k=>Object.hasOwn(blocks,k))||!Number.isInteger(c.weekDay)||c.weekDay<1||c.weekDay>7||!Number.isInteger(c.snooze)||c.snooze<1||c.snooze>1440||!Number.isInteger(c.lead)||![14,16,18,20].includes(c.scale)||!['from','to','weekTime','nightTime','favorite','morning'].every(k=>isDate('2026-01-01T'+c[k])))throw Error();
 c.quick=parseOffsets(c.quick).reverse().join(',');
 if(!c.quick||c.repeatBoard!=null&&!Number.isInteger(c.repeatBoard)||c.lateFor!=null&&!Number.isInteger(c.lateFor))throw Error();
 return o;
}
let syncing='',calendars=[],remoteRows=[],calId,autoPull=false;
function calendarCall(op,v={}){
 const out=Device.calendar(op,+calId||0,JSON.stringify(v));
 if(out==='permission'){notify('Izinkan akses kalender untuk melanjutkan.');return null}
 if(out==='error'){notify('Gagal mengakses kalender. Periksa izin dan hak edit.');return null}
 if(out==='unavailable')return null;return out==='ok'?true:JSON.parse(out);
}
function calList(){
 const list=calendarCall('list');if(!list)return;calendars=list;
 openSheet((syncing?sheetTitle('Pilih kalender tujuan'):backTitle('Ambil dari kalender','prefMenu','data'))+
 hint('Pilih kalender Android yang sudah terhubung, termasuk Google jika tersedia. Untuk kerja bersama gunakan kalender yang dapat diedit semua peserta.')+
 hint('Hanya judul, tenggat, status selesai dan ID penghubung yang dipertukarkan. Aktifkan sinkronisasi pada agenda yang sama di setiap HP agar perubahan ikut terbaca saat aplikasi dibuka. Perubahan pada Google mengikuti sinkronisasi kalender HP.')+
 (list.length?list.map(c=>btn(safe(c.name),'chooseCalendar','secondary','data-val="'+Number(c.id)+'"')).join(''):hint('Belum ada kalender dengan hak edit. Tambahkan akun kalender di pengaturan HP.')));
}
window.calendarReady=calList;
function compareCalendar(id){
 calId=id;const list=calendarCall('rows');if(!list)return;remoteRows=list;
 const t=find(syncing),remote=t?list.find(x=>x.key===(t.linkId||t.id)):null;
 const line=x=>'<div class="quietbox"><b>'+safe(x.title)+'</b>'+hint(safe(x.due.replace('T',' '))+' · '+(x.done?'Selesai':'Aktif'))+'</div>';
 openSheet(managerHeading('Tinjau kalender','goCals')+hint(safe(calendars.find(c=>String(c.id)===String(id))?.name||''))+
 toggle('autoCal','Sinkronkan saat aplikasi dibuka atau data berubah',(db.links||[]).some(x=>x.task===t?.id&&x.calendar===Number(id)))+
 hint('Jika diaktifkan, perubahan judul, tenggat dan status juga akan dikirim ke kalender pilihan ini. Saat kedua sisi berubah, pilih versi secara manual.')+
 (t?'<h3>Di HP ini</h3>'+line(t)+(remote?'<h3>Di kalender</h3>'+line(remote)+
 btn('Gunakan versi di kalender','pull','secondary','data-val="'+list.indexOf(remote)+'"'):'')+
 btn(remote?'Perbarui kalender dari HP':'Tambahkan ke kalender','push','primary')+hint('Acara 15 menit dimulai pada jam tenggat. Jika kalender dibagikan, peserta lain bisa melihat perubahan.'):
 hint('Pilih agenda MaMinders untuk diambil atau diperbarui di HP ini.')+(list.length?list.map((x,i)=>btn(safe(x.title)+' · '+safe(x.due.replace('T',' '))+(x.done?' · Selesai':''),'pull','secondary','data-val="'+i+'"')).join(''):hint('Belum ada agenda MaMinders di kalender ini.'))));
}
function pushCalendar(){
 const t=find(syncing),key=t.linkId||t.id,remote=remoteRows.find(x=>x.key===key);
 if(calendarCall('put',{key,title:t.title,due:t.due,done:t.done,event:remote?.event})){
  bindLink(t,$('autoCal').checked);log(t,'Dikirim ke kalender');if(persist()){closeSheet();notify('Agenda tersimpan di kalender HP.')}
 }
}
function pullCalendar(i,confirm=false){
 if(!confirm)autoPull=$('autoCal').checked;
 const r=remoteRows[i],prior=tasks.find(t=>(t.linkId||t.id)===r.key);
 if(!confirm&&prior)return openSheet(sheetTitle('Perbarui agenda lokal?')+hint('Judul, tenggat dan status akan mengikuti versi kalender.')+btn('Terapkan ke HP','confirmPull','primary','data-val="'+i+'"')+btn('Batal','close'));
 if(!r||!r.title.trim()||!validId(r.key)||!Number.isFinite(instant(r.due)))return notify('Agenda kalender tidak valid.');
 const t=prior||{id:createId(),linkId:r.key,group:'',type:'',profile:cfg.profile,rules:rules(profile(cfg.profile)),priority:'normal',checks:[],history:[]};
 receive(t,r);bindLink(t,autoPull);
 if(!prior)tasks.push(t);
 if(persist()){closeSheet();render();detail(find(t.id))}
}
// Links live only on this installation. A backup must never opt a device into sharing.
function signatureOf(t){return JSON.stringify([t.title,t.due,!!t.done])}
function linkSig(t,id){return {calendar:Number(id),last:signatureOf(t),key:t.linkId||t.id}}
let syncTimer,connecting=false;
function queueSync(){
 clearTimeout(syncTimer);
 if(!document.hidden&&(db.links||[]).length&&!connecting)syncTimer=setTimeout(refreshLinked,1000);
}
function bindLink(t,enabled){
 db.links=(db.links||[]).filter(x=>x.task!==t.id);
 if(enabled)db.links.push({task:t.id,...linkSig(t,calId)});
}
function removeLink(t){bindLink(t,false);if(persist()){detail(find(t.id));notify('Sinkronisasi otomatis dihentikan. Acara kalender tetap ada.')}}
function refreshLinked(){
 if(document.hidden||dlg.open||connecting||!(db.links||[]).length)return;
 connecting=true;
 try{
  const byCal=new Map();let altered=false,conflict=0,updated=0;
  for(const binding of db.links){
   const t=find(binding.task);if(!t||!t.due||t.cancel||binding.key!==(t.linkId||t.id))continue;
   const id=binding.calendar;
   if(!byCal.has(id)){
    let json=Device.calendar('autoRows',id,'{}');if(!json.startsWith('[')){conflict++;continue}
    byCal.set(id,JSON.parse(json))
   }
   const matches=byCal.get(id).filter(x=>x.key===binding.key);
   if(matches.length!==1){conflict++;continue}
   const r=matches[0],local=signatureOf(t),remote=signatureOf(r);
   if(local===remote){if(binding.last!==local){binding.last=local;altered=true}continue}
   if(binding.last!==remote&&binding.last!==local){conflict++;continue}
   if(binding.last===local){
    if(!r.title?.trim()||r.title.length>120||!Number.isFinite(instant(r.due))){conflict++;continue}
    receive(t,r);
   }else{
    const result=Device.calendar('autoPut',id,JSON.stringify({key:binding.key,title:t.title,due:t.due,done:t.done,event:r.event}));
    if(result!=='ok'){conflict++;continue}
    log(t,'Perubahan dikirim ke kalender');
   }
   binding.last=signatureOf(t);altered=true;updated++;
  }
  if(altered&&persist()){render();if(updated)notify(updated+' agenda disinkronkan.')}
  if(conflict)notify('Periksa '+conflict+' agenda tertaut melalui Kalender & bersama.');
 }catch(e){load(Device.load());render();notify('Periksa koneksi kalender di pengaturan.')}finally{connecting=false}
}
function receive(t,r){
 if(t.due!==r.due||r.done){delete t.snooze;delete t.laterSound}
 if(t.due!==r.due&&t.begin&&t.begin>=r.due)t.begin='';
 Object.assign(t,{title:r.title.slice(0,120),due:r.due,done:r.done,cancel:false,scheduledAt:Date.now()});
 log(t,'Diperbarui dari kalender');
}
