function external(url,body){
 try{const u=new URL(url);if(!['https:','http:'].includes(u.protocol))return '';return '<a class="external" href="'+safe(u.href)+'" target="_blank" rel="noopener noreferrer">'+body+ic('Arrow')+'</a>'}catch{return ''}
}
function linkRow(x){
 let host;try{host=new URL(x.url).hostname}catch{return ''}
 return external(x.url,'<span class="linkBadge">'+ic('Link')+'</span><span class="grow"><strong>'+safe(x.label||host)+'</strong><small>'+safe(x.label?host:x.url)+'</small></span>');
}
function detail(t,keep=false){
 if(!t)return;openedFrom=t.id;
 const past=t.done||t.cancel,urls=t.urls||[],files=t.files||[],checks=t.checks||[];
 const material=files.map(x=>{
   const f=doc(x.id);return !f?(nativeMode&&x.uri?btn(ic('Paperclip')+' '+safe(x.name),'openFile','secondary',valAttr(files.indexOf(x))+' data-id="'+safe(t.id)+'"'):''):docRow(f,'readDoc','data-id="'+t.id+'"',f.library?'':btn(ic('Library'),'saveAttached','iconbtn',valAttr(f.id)+' aria-label="Simpan ke Library"'));
 }).join('');
 const labels=Object.entries(t.extra||{}).filter(([k,v])=>v).map(([k,v])=>'<p>'+safe(k)+' · '+safe(v)+'</p>').join('');
 const date=t.due?(t.due.startsWith(TODAY)?'Hari ini':sdate(t.due))+' · '+time(t.due):'Tanpa jadwal';
 const resources=(files.length||urls.length?'<section class="resources">'+caption('Berkas & tautan',past?'':taskBtn(t,ic('Plus')+' Tambah','editMaterials','link'))+material+urls.map(linkRow).join('')+'</section>':past?'':taskBtn(t,ic('Paperclip')+' Tambahkan berkas atau tautan','editMaterials','secondary'));
 openSheet(sheetTitle(t.title)+'<div class="agendaMeta"><div class="row">'+badge(groupBy(t.group),true)+'<b>'+safe([groupText(t),kind(t)?.name].filter(Boolean).join(' · '))+'</b></div>'+
 '<div class="between"><span>'+ic('CalendarDays')+' '+date+'</span><b>'+safe(t.done?'Selesai':t.cancel?'Dibatalkan':t.due?remain(t):'Tanpa jadwal')+'</b></div></div>'+
 (t.target?'<div class="goal">'+ic('Flag')+'<span>'+safe(t.target)+'</span></div>':'')+
 resources+
 (t.place?external('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(t.place),ic('Pin')+'<span class="grow">'+safe(t.place)+'</span>'):'')+
 labels+
 (checks.length?'<div class="steps">'+caption('Ceklis','<span class="hint">'+checks.filter(x=>x.ok).length+'/'+checks.length+' selesai</span>')+
 checks.map((x,i)=>'<label class="check"><input type="checkbox" data-task="'+t.id+'" data-idx="'+i+'" '+(x.ok?'checked':'')+(past?' disabled':'')+'><span class="'+(x.ok?'done':'')+'">'+safe(x.name)+(x.due?' · '+safe(x.due.replace('T',' ')):'')+'</span></label>').join('')+'</div>':'')+
 taskBtn(t,ic('More')+' Opsi lainnya','moreTask','link moreTask')+
 (past?taskBtn(t,'Pulihkan','restore','primary'):'<div class="actions">'+taskBtn(t,!t.due||overdue(t)?'Atur jadwal':'Ubah','edit')+taskBtn(t,'Selesai','done','primary')+'</div>'),keep);
}
function taskOptions(t){
 const past=t.done||t.cancel,series=db.series.find(x=>x.id===t.seriesId),list=preview(t);
 openSheet(managerHeading('Opsi lainnya','detail','data-id="'+t.id+'"')+hint(safe(t.title)+' · '+colors[t.priority])+
 (t.notes?'<div class="quietbox"><b>Catatan</b><p class="noteText">'+safe(t.notes)+'</p></div>':'')+
 (!past?taskBtn(t,t.notes?'Ubah catatan':'Tambah catatan','editNotes','secondary'):'')+
 (series?hint('Ulangi · '+frequency[series.freq]+(series.until?' hingga '+safe(series.until):'')):'')+
 (!past&&t.due?section('Pengingat',hint(safe(profile(t.profile).name))+
 (t.snooze&&t.snooze>Date.now()?hint('Ditunda hingga '+new Date(t.snooze).toLocaleString('id-ID')):'')+
 list.map(x=>'<div class="between hint"><span>'+safe(x.label)+(x.quiet?' · hening':'')+'</span><b>'+sdate(x.at)+' · '+time(x.at)+'</b></div>').join('')+
 taskBtn(t,'Ingatkan lagi…','postpone')+(t.study&&t.files?.length?taskBtn(t,'Lihat pengingat belajar','demoNotice'):'')+taskBtn(t,'Atur pengingat','editAlarm')):'')+
 '<div class="listActions">'+taskBtn(t,t.pinned?'Lepas sematan':'Sematkan','pin')+taskBtn(t,'Duplikat','duplicate')+taskBtn(t,'Kirim salinan','share')+
 (nativeMode&&t.due&&!t.cancel?taskBtn(t,'Kalender & bersama','sync'):'')+'</div>'+
 ((db.links||[]).some(x=>x.task===t.id)?taskBtn(t,'Putus sinkronisasi otomatis','unlink','link'):'')+
 section('Riwayat aktivitas',t.history.length?[...t.history].reverse().map(e=>'<div>'+hint(safe(e.when.replace('T',' ')))+safe(e.text)+'</div>').join(''):hint('Belum ada perubahan.'))+
 (!past?taskBtn(t,'Batalkan agenda','cancel','link danger'):'')+(series?taskBtn(t,'Hentikan seri setelah tanggal ini','stopSeries','link danger'):''));
}
function materialsEditor(d){
 const remove=(action,i)=>btn(ic('X'),action,'close',valAttr(i)+' aria-label="Lepas"');
 return '<div class="materialEdit">'+d.files.map((f,i)=>'<div class="row">'+fileIcon(f)+'<span class="grow">'+safe(f.name)+'</span>'+remove('removeFile',i)+'</div>').join('')+
 d.urls.map((x,i)=>'<div class="row">'+ic('Link')+'<span class="grow">'+safe(x.label||x.url)+'</span>'+remove('removeURL',i)+'</div>').join('')+'</div>'+
 btn(ic('Library')+' Pilih dari Library','toPane','secondary',valAttr('pick'))+btn(ic('Upload')+' Lampirkan dari '+deviceName,'uploadAttachment','secondary')+
 '<div class="stack urlFields">'+input('linkUrl','Tautan',d.newLink||'','text','placeholder="https://…" inputmode="url"')+
 input('linkLabel','Nama tautan (opsional)',d.newLabel||'','text','maxlength="90" placeholder="Mis. Ruang diskusi"')+
 btn(ic('Plus')+' Tambah tautan','addURL','link')+'</div>';
}
function addUrl(d){
 let url=d.newLink?.trim();
 if(!url){notify('Tempel tautan terlebih dahulu.');return false}
 if(!url.includes('://')&&!url.includes(':'))url='https://'+url;
 try{const p=new URL(url);if(!/^https?:$/.test(p.protocol)||!p.hostname.includes('.'))throw Error();url=p.href}catch{notify('Gunakan tautan lengkap berawalan https://.');return false}
 if(!d.urls.some(v=>v.url===url))d.urls.push({url,label:d.newLabel?.trim()||''});d.newLabel=d.newLink='';return true;
}
function pickFromLibrary(d){
 return '<input type="search" id="pickSearch" class="field" aria-label="Cari di Library" placeholder="Cari berkas atau folder">'+
 '<div id="pickList">'+libraryFiles().map(f=>'<label class="pickItem" data-match="'+safe((f.name+' '+pathOf(f.folder)).toLowerCase())+'">'+fileIcon(f)+'<span class="grow"><b>'+safe(f.name)+'</b><small>'+safe(pathOf(f.folder)||'Library')+'</small></span><input type="checkbox" data-pick="'+f.id+'" '+(d.files.some(x=>x.id===f.id)?'checked':'')+'></label>').join('')+'</div>';
}
function scheduleStudy(id){
 const f=doc(id);
 if(!f)return;
 edit();const g=groupFor(f.folder);
 Object.assign(draft,{title:'Belajar '+f.name.replace(/\.[^.]+$/,'').slice(0,96),study:true,date:day(NOW+D),time:cfg.morning,files:[{id:f.id,name:f.name}],group:g,read:true});
 useProfile(chooseProfile(draft));form();
}
function studyReminder(t){
 openSheet(sheetTitle('Lihat pengingat belajar')+hint('Jadwal belajar tersimpan. Materi bisa dibuka dari detail agenda.')+
 '<section class="sampleNotice"><div class="row">'+logo()+'<b>MaMinders</b><small>'+shortDue(t)+'</small></div><h3>'+safe(t.title)+'</h3>'+
 (t.target?'<p>'+safe(t.target)+'</p>':'')+
 btn('Buka materi','readDoc','link',valAttr(t.files[0].id)+' data-id="'+t.id+'"')+taskBtn(t,'Buka agenda','detail','link')+'</section>');
}
function quickMenu(){
 openSheet(sheetTitle('Tambah')+menuRow('CalendarDays','Agenda','Tentukan jadwal dan pengingat','new')+menuRow('ListChecks','Buat to do list','Dengan atau tanpa jam','todoNew')+menuRow('Stopwatch','Timer belajar','Hitung mundur dan Pomodoro','openClock')+menuRow('Upload','Berkas','Simpan ke Library','upload')+menuRow('Pencil','Catatan','Simpan sebagai agenda tanpa jadwal','createNote'));
}
let longPress=0;
function stopPress(){clearTimeout(longPress);longPress=0}
nav.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.plus'))return;
 stopPress();suppressAdd=false;
 longPress=setTimeout(()=>{suppressAdd=true;quickMenu();setTimeout(()=>suppressAdd=false,650)},530);
});
for(const ev of ['pointerup','pointercancel','pointerleave'])nav.addEventListener(ev,stopPress);
nav.addEventListener('contextmenu',e=>{if(e.target.closest('.plus')){e.preventDefault();stopPress();quickMenu()}});
nav.addEventListener('keydown',e=>{if(e.target.closest('.plus')&&e.shiftKey&&e.key==='Enter'){e.preventDefault();quickMenu()}});
document.addEventListener('input',e=>{
 const x=e.target;
 if(x.id==='customColor')sheet.querySelector('.colorfree [type=radio]').checked=true;
 if(x.id==='libSearch'){libSearch=x.value;$('libContent').innerHTML=libraryContent();clearPicked()}
 if(x.id==='pickSearch')sheet.querySelectorAll('[data-match]').forEach(el=>el.hidden=!el.dataset.match.includes(x.value.toLowerCase()));
 if(x.dataset.pick){
  const id=x.dataset.pick;if(x.checked){const f=doc(id);draft.files.push({id,name:f.name})}
  else draft.files=draft.files.filter(f=>f.id!==id)
 }
});
const libActions={
 about:showAbout,
 shelf:v=>{libMode=v;libFolder='';libSearch='';render()},openOffline:()=>{goFolder('');libMode='offline';render()},
 calMode:v=>{weekly=v==='week';render()},prevWeek:()=>{focusDay=day(dateOf(focusDay)-7*D);month=focusDay.slice(0,7);render()},nextWeek:()=>{focusDay=day(dateOf(focusDay)+7*D);month=focusDay.slice(0,7);render()},
 folder:goFolder,libMode:v=>{libMode=v;render()},newFolder,createFolder,account:accountPanel,
 upload:()=>uploadPanel(false),uploadAttachment:()=>uploadPanel(true),chooseFiles:()=>$('deviceFiles').click(),
 commitFiles:v=>commitFiles(v),resumeMaterials:()=>form(),fileOptions,moveDoc,moveDone:id=>{
 const f=doc(id);if(f.library&&tab==='library'){const target=val('folderTarget');closeSheet();return transferDoc(id,target)}f.folder=val('folderTarget');f.library=true;if(persist()){updatePinnedPage(f);const t=openedFrom&&find(openedFrom);render();if(t)detail(t);else goFolder(f.folder)}
 },saveAttached:id=>moveDoc(id),
 readDoc:(id,b)=>readDoc(id,b.dataset.id||''),download:downloadDoc,study:scheduleStudy,linkTask,attachTask,
 removeURL:i=>{capture();draft.urls.splice(+i,1);form()},addURL:()=>{capture();if(addUrl(draft))form()},
 moreTask:(_,b,t)=>taskOptions(t),editMaterials:(_,b,t)=>{edit(t);goPage('materials')},
 editNotes:(_,b,t)=>{edit(t);goPage('notes')},editAlarm:(_,b,t)=>{edit(t);goPage('alarm')},
 demoNotice:(_,b,t)=>studyReminder(t),
 createNote:()=>{edit(null,true);goPage('notes')},
 pageBack:()=>showPage(pdfPage-1),pageNext:()=>showPage(pdfPage+1),pageJump:()=>showPage(+val('pageNo')),
 zoom:()=>{if($('paperBody'))$('paperBody').classList.toggle('zoom')},
 backDoc:()=>{const t=find(openedFrom);if(t)detail(t);else closeSheet()}
};
