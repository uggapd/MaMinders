const pageIcons={home:'House',calendar:'CalendarDays',new:'Plus',library:'Library',all:'ListChecks'};
let weekly=false;
function navBar(){
  let keys=cfg.nav.slice();keys.splice(2,0,'new');
  nav.innerHTML=keys.map(a=>btn(ic(pageIcons[a])+(a==='new'?'':'<span>'+(a==='all'?'Semua agenda':titles[a])+'</span>'),a,'nbtn '+(a==='new'?'plus':tab===a?'on':''),'aria-label="'+(titles[a]||'Tambah agenda')+'" title="'+(titles[a]||'Tambah agenda · tahan untuk opsi lain')+'"'+(a===tab?' aria-current="page"':''))).join('');
  nav.innerHTML+='<small class="byUgga">'+byline+'</small>';
  if(!$('logo').firstChild)$('logo').innerHTML=logo();setAccent($('accentPicker')?accentChosen:readAccent());
}
function row(t){
  const n=t.checks.length,f=t.checks.filter(x=>x.ok).length;
  const meta=[groupText(t),kind(t)?.name,t.seriesId?'Berulang':'',n?f+'/'+n+' selesai':''].filter(Boolean).join(' · ');
  let state=t.done?'Selesai':t.cancel?'Batal':overdue(t)?'Terlambat':t.priority==='high'?'Penting':'';
  return taskBtn(t,(badge(groupBy(t.group))||'<span class="groupico">'+ic(t.due?'Bell':'Layers')+'</span>')+
   '<span class="grow"><strong>'+(t.pinned?'★ ':'')+safe(t.title)+'</strong><small>'+safe(meta)+'</small>'+(n?bar(f,n):'')+'</span><span class="clocktxt">'+
   (t.due?(t.due.startsWith(TODAY)?'':sdate(t.due)+'<br>')+time(t.due):'')+(state?'<span>'+state+'</span>':'')+'</span>','detail','task '+(overdue(t)?'late':''));
}
function rows(list,empty='Tidak ada agenda pada tanggal ini.'){return '<div class="rows">'+(list.length?list.map(row).join(''):'<p class="empty">'+empty+'</p>')+'</div>'}
function bar(n,m){return '<div class="bar"><span style="width:'+Math.round(n*100/(m||1))+'%"></span></div>'}
function card(title,body,extra=''){return '<section class="card">'+(title?'<div class="sectionhead"><h2>'+title+'</h2>'+extra+'</div>':'')+body+'</section>'}
function hero(t){
  if(!t)return '<section class="feature emptyhero"><div class="text"><span class="tag">'+ic('Bell')+' MaMinders</span><h2>Belum ada jadwal</h2><p>Catat tugas atau atur pengingat.</p>'+btn(ic('Plus')+' Tambah agenda','new','mini')+'</div><div class="paper"><span>'+fmt(NOW,{month:'short'}).toUpperCase()+'</span><b>'+Number(TODAY.slice(-2))+'</b></div></section>';
  return '<section class="feature"><div class="text"><span class="tag">'+ic('Clock3')+' '+remain(t)+'</span><h2>'+safe(t.title)+'</h2><p class="groupLine">'+badge(groupBy(t.group),true)+safe(groupText(t))+' · '+shortDue(t)+'</p><div class="heroAct">'+taskBtn(t,overdue(t)?'Atur ulang':'Lihat agenda',overdue(t)?'edit':'detail','mini')+taskBtn(t,'Selesai','done','heroSecond')+'</div></div><div class="paper"><span>'+fmt(instant(t.due),{month:'short'}).toUpperCase()+'</span><b>'+Number(t.due.slice(8,10))+'</b></div></section>';
}
function permissionBanner(){
 const p=JSON.parse(Device.accessStatus());
 if(!nativeMode)return '';
 if(!p.error&&p.exact&&p.notifications&&(!cfg.board||p.board))return '';
 const txt=p.error?'Jadwal perlu diperiksa':!p.notifications?'Notifikasi belum aktif':!p.exact?'Alarm bisa terlambat':'Notifikasi agenda aktif diblokir';
 return '<div class="between quietbox block"><b class="hint">'+txt+'</b>'+btn('Periksa','permissions','link')+'</div>';
}
function weekStrip(list){
 return '<div class="week">'+Array.from({length:7},(_,i)=>day(dateOf(TODAY)+i*D)).map(d=>btn('<span>'+fmt(dateOf(d),{weekday:'short'}).replace('.','')+'</span><b>'+Number(d.slice(-2))+'</b>'+(list.some(t=>t.due.startsWith(d))?'<i></i>':''),'pickday','day '+(d===focusDay?'active':''),'aria-label="'+sdate(d)+'" data-date="'+d+'"')).join('')+'</div>';
}
function summaryLine(){return dayLabels[cfg.weekDay-1]+' · '+cfg.weekTime.replace(':','.')+(cfg.localWeek?' setempat':' WIB')}
function home(){
 let all=active(),pending=tasks.filter(t=>!t.done&&!t.cancel);
 let late=pending.filter(overdue).sort((a,b)=>b.due.localeCompare(a.due)),next=all[0]||late[0];
 const items=pending.filter(t=>t!==next),tomorrow=day(dateOf(TODAY)+D),soon=all.find(t=>t!==next&&!t.due.startsWith(TODAY))?.due.slice(0,10);
 const total=tasks.filter(t=>t.due.startsWith(TODAY)&&!t.cancel),n=total.filter(t=>t.done).length;
 const used=new Set(),views={hero:hero(next),week:card(blocks.week,weekStrip(all)+(focusDay===TODAY?'':'<hr class="divider"><h3>'+dateLabel(focusDay)+'</h3>'+rows(all.filter(t=>t.due.startsWith(focusDay)))),icoBtn('CalendarDays','Kalender','calendar','close')),
  timer:studyCard(),todo:toDoCard(),reading:readingCard(),
  stats:total.length?card(blocks.stats,bar(n,total.length)+hint(n+' dari '+total.length+' agenda selesai'),btn('Statistik','stats','link')):'',
  summary:nativeMode&&cfg.week?btn(ic('CalendarRange')+' Ringkasan '+summaryLine(),'prefEdit','link tiny','data-val="summaries"'):''};
 for(const key of ['late','pins','today','next']){
  if(!cfg.blocks.includes(key))continue;
  let list=key==='late'?late.filter(t=>t!==next):key==='pins'?items.filter(t=>t.pinned):all.filter(t=>t!==next&&t.due.startsWith(key==='today'?TODAY:soon||'x'));
  list=list.filter(t=>!used.has(t.id));for(const t of list)used.add(t.id);
  if(!list.length)continue;
  const title=key==='late'?'<span class="danger">Terlambat</span>':key==='next'?(soon!==tomorrow?'Berikutnya':'Besok'):blocks[key];
  views[key]=card(title,rows(list.slice(0,4)),list.length>4?btn('Lihat semua','showList','link','data-val="'+(key==='next'||key==='today'?'active':key)+'"'):'');
 }
 if(!views.stats)views.stats=card('Progres hari ini',hint('Belum ada agenda hari ini.'),btn('Statistik','stats','link'));
 const keys=liveKeys().filter(key=>views[key]);
 const content=keys.map(k=>'<div class="unit'+(Array.isArray(cfg.wideUnits)&&cfg.wideUnits.includes(k)?' isWide':'')+'" data-unit="'+k+'">'+views[k]+'</div>').join('');
 return permissionBanner()+'<div class="deskGrid">'+(content||card('Beranda kosong',btn('Pilih isi beranda','arrange','link')))+'</div>';
}
function listByDay(ts){
 const days=new Map();ts.forEach(t=>{const d=t.due.slice(0,10);if(!days.has(d))days.set(d,[]);days.get(d).push(t)});
 return ts.length?[...days].map(([d,ls])=>card(d?dateLabel(d):'Tanpa jadwal',rows(ls))).join(''):card('',rows([],'Belum ada agenda di sini.'));
}
function calendarView(){
 const tabs='<div class="chips calTabs">'+chip('Bulan','calMode','month',!weekly)+chip('Minggu','calMode','week',weekly)+'</div>';
 if(weekly){
  let first=dateOf(focusDay)-((new Date(dateOf(focusDay)).getUTCDay()+6)%7)*D;
  return tabs+card('','<div class="between">'+icoBtn('ChevronLeft','Pekan lalu','prevWeek')+'<h2>'+sdate(day(first))+' – '+sdate(day(first+6*D))+'</h2>'+icoBtn('ChevronRight','Pekan depan','nextWeek')+'</div>')+listByDay(active().filter(t=>dateOf(t.due.slice(0,10))>=first&&dateOf(t.due.slice(0,10))<first+7*D));
 }

 const start=new Date(dateOf(month+'-01')),offset=(start.getUTCDay()+6)%7,count=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0)).getUTCDate();
 let list=tasks.filter(t=>t.due&&!t.cancel).sort((a,b)=>a.due.localeCompare(b.due));
 let days=dayLabels.map(x=>'<span class="wd">'+x.slice(0,3)+'</span>').join('')+'<span></span>'.repeat(offset);
 for(let i=1;i<=count;i++){let d=month+'-'+String(i).padStart(2,'0');days+=btn(i+(list.some(t=>t.due.startsWith(d))?'<i></i>':''),'pickday','monthbtn '+(d===focusDay?'active ':'')+(d===TODAY?'today':''),'data-date="'+d+'" aria-label="'+sdate(d)+'"')}
 return tabs+card('','<div class="sectionhead">'+icoBtn('ChevronLeft','Bulan sebelumnya','prevmonth')+'<h2>'+fmt(start,{month:'long',year:'numeric'})+'</h2>'+icoBtn('ChevronRight','Bulan berikutnya','nextmonth')+'</div><div class="month">'+days+'</div>')+card(dateLabel(focusDay),rows(list.filter(t=>t.due.startsWith(focusDay))),btn('Tambah','new','link'));
}
const filters={active:'Aktif',late:'Terlambat',inbox:'Tanpa jadwal',done:'Selesai',cancel:'Batal',pins:'Disematkan',every:'Semua'};
function filtered(){
 let filtered=tasks.filter(t=>{
  if(gf&&t.group!==gf||pf&&t.priority!==pf||![t.title,groupText(t),kind(t)?.name,t.notes,t.place,...t.checks.map(c=>c.name)].join(' ').toLowerCase().includes(query.toLowerCase()))return false;
  return mode==='every'||(mode==='done'?t.done:mode==='cancel'?t.cancel:!t.done&&!t.cancel&&(mode==='inbox'?!t.due:mode==='late'?overdue(t):mode==='pins'?t.pinned:!!t.due));
 }).sort((a,b)=>(mode==='done'?-1:1)*a.due.localeCompare(b.due));
 return listByDay(filtered);
}
function allView(){
 return '<div class="stack searchbar"><input id="query" class="field" type="search" placeholder="Cari judul, catatan, lokasi…" value="'+safe(query)+'">'+
 '<div class="chips">'+Object.entries(filters).map(([k,l])=>chip(l,'filter',k,k===mode)).join('')+'</div>'+
 pair(select('gf','Kelompok',{'':'Semua',...Object.fromEntries(catalog.map(g=>[g.id,g.name]))},gf),select('pf','Prioritas',{'':'Semua',...colors},pf))+'</div><div id="result" class="screen">'+filtered()+'</div>';
}
function render(){
 if(typeof accessReady!=='undefined'&&accessReady){

  syncAppearance();
 }
 tick();root.classList.toggle('dark',cfg.theme==='dark'||cfg.theme==='system'&&matchMedia('(prefers-color-scheme:dark)').matches);
 root.style.fontSize=cfg.scale+'px';root.classList.toggle('compact',!!cfg.compact);navBar();
 if(tab==='library'){app.innerHTML=libraryView();paintBatch();return}
 const subtitle=tab==='week'?'Tujuh hari ke depan':tab==='all'?'Cari dan kelola':fmt(NOW,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
 const head='<div class="intro"><div class="headingPart">'+(tab==='home'?welcomeLine():'<p class="meta">'+subtitle+'</p>')+'<h1>'+(tab==='home'?'Hari ini':titles[tab])+'</h1></div>'+
 (tab==='home'?'<div class="headTools">'+btn(cfg.focus?'Fokus aktif':'Fokus','focus','chip','aria-pressed="'+!!cfg.focus+'"')+btn(ic('Adjust')+'Atur','arrange','chip manageDesk','aria-label="Atur beranda"')+'</div>':tab==='calendar'?btn('Hari ini','calendar','link'):btn('Statistik','stats','link'))+'</div>';
 app.innerHTML=head+(tab==='home'?home():'<div class="screen">'+(tab==='calendar'?calendarView():tab==='all'?allView():listByDay(active().filter(t=>dateOf(t.due.slice(0,10))<dateOf(TODAY)+7*D)))+'</div>');
}
function stats(fromData=false){
 const items=tasks.filter(t=>!t.cancel&&t.due&&t.due.slice(0,10)>=day(NOW-6*D)&&t.due.slice(0,10)<=TODAY);
 const done=items.filter(t=>t.done),late=items.filter(overdue),delays=items.reduce((n,t)=>n+t.history.filter(x=>x.text.includes('Ditunda')).length,0);
 openSheet((fromData?backTitle('Statistik','prefMenu','data'):sheetTitle('Statistik'))+hint('Agenda dengan tenggat dalam tujuh hari terakhir, termasuk hari ini.')+
 '<div class="quietbox"><h2>'+done.length+' dari '+items.length+' selesai</h2>'+bar(done.length,items.length)+'</div>'+
 '<p>'+late.length+' terlambat · '+delays+' kali ditunda</p>'+[...new Set(items.map(groupText))].map(g=>'<div class="between"><b>'+safe(g)+'</b><span>'+done.filter(t=>groupText(t)===g).length+' / '+items.filter(t=>groupText(t)===g).length+'</span></div>').join(''));
}
