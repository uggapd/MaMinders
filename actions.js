function handleClick(b){
 const a=b.dataset.act,v=b.dataset.val,t=find(b.dataset.id);
 if(Object.hasOwn(deskActions,a)){deskActions[a](v,b);return}
 if(Object.hasOwn(libActions,a)){libActions[a](v,b,t);return}
 if(Object.hasOwn(managerActions,a)){managerActions[a](b);return}
 if(Object.hasOwn(titles,a)){if(a==='all'){query=gf=pf='';mode='active'}route(a);return}
 if(['offset','customOffset','addOffset'].includes(a))return changeOffset(a,b.dataset.key||v,v);
 if(['toPane','voice','parse','quick','chooseTime','group','kind','inbox','adapt','attach','removeFile','addCheck','removeCheck'].includes(a))return editAction(a,v);
 switch(a){
 case 'close':closeSheet();break;
 case 'new':if(!suppressAdd)edit();break;
 case 'inboxNew':edit(null,true);break;
 case 'voiceNew':edit();Device.speak();break;
 case 'detail':detail(t);break;
 case 'edit':edit(t);break;
 case 'duplicate':edit(t,false,true);break;
 case 'restore':case 'done':closeTask(t,a);break;
 case 'cancel':openSheet(sheetTitle('Batalkan agenda ini?')+hint('Pengingat untuk agenda ini akan dihentikan. Anda dapat memulihkannya melalui daftar Batal.')+taskBtn(t,'Ya, batalkan','cancelYes','primary')+taskBtn(t,'Kembali','detail'));break;
 case 'cancelYes':closeTask(t,'cancel');break;
 case 'undo':if(undoData){let i=tasks.findIndex(x=>x.id===undoData.id);if(i>=0){tasks[i]=undoData;undoData=null;if(persist()){render();notify('Tindakan diurungkan.')}}}break;
 case 'pin':t.pinned=!t.pinned;if(persist()){render();detail(find(t.id),true)}break;
 case 'stopSeries':openSheet(sheetTitle('Hentikan seri?')+hint('Jadwal berikutnya yang belum selesai akan dihapus. Riwayat dan agenda ini tetap ada.')+taskBtn(t,'Hentikan seri','stopYes','primary')+taskBtn(t,'Batal','detail'));break;
 case 'stopYes':db.series=db.series.filter(s=>s.id!==t.seriesId);db.tasks=tasks.filter(x=>x.seriesId!==t.seriesId||x.slot<=t.slot||x.done||x.cancel);{let sid=t.seriesId;for(const x of db.tasks)if(x.seriesId===sid)delete x.seriesId}if(persist()){closeSheet();render();notify('Seri dihentikan.')}break;
 case 'postpone':postpone(t);break;
 case 'delay':$('later').value=new Date(wallClock()+Number(v)*M).toISOString().slice(0,16);$('later').onchange();break;
 case 'delaySave':{
  let at=new Date(val('later')).getTime();if(!(at>Date.now()))return notify('Pilih waktu mendatang.');
  t.snooze=at;t.laterSound=$('beep').checked;log(t,'Ditunda hingga '+val('later').replace('T',' '));if(persist()){closeSheet();render();notify('Pengingat dijadwalkan.')}break;
 }
 case 'share':Device.share(t.title+(t.due?' · '+t.due.replace('T',' '):'')+(t.url?'\n'+t.url:''));break;
 case 'openURL':Device.open(t.url);break;
 case 'openFile':Device.open(t.files[+v].uri);break;
 case 'filter':mode=v;render();break;
 case 'showList':mode=filters[v]?v:'active';query=gf=pf='';route('all');break;
 case 'pickday':focusDay=b.dataset.date;render();break;
 case 'prevmonth':case 'nextmonth':{const dt=new Date(dateOf(month+'-01'));dt.setUTCMonth(dt.getUTCMonth()+(a==='prevmonth'?-1:1));month=day(dt).slice(0,7);focusDay=month+'-01';render();break}
 case 'settings':settings();break;
 case 'permissions':permissions();break;
 case 'permission':Device.permission(v);break;
 case 'testAlarm':notify(Device.test()?(nativeMode?'Uji alarm dijadwalkan satu menit lagi.':'Pengingat uji akan muncul sebentar lagi.'):'Izinkan alarm dan notifikasi terlebih dahulu.');break;
 case 'focus':cfg.focus=!cfg.focus;if(persist()){render();notify(cfg.focus?'Fokus aktif. Hanya agenda penting dan pengecualian yang berbunyi.':'Fokus nonaktif.')}break;
 case 'stats':stats();break;
 case 'manageFromAlarm':capture();profileList();break;
 case 'returnAlarm':form();break;
 case 'saveFromAlarm':{
  if(!$('form').reportValidity())return;
  capture();const target=profiles.find(p=>p.id===draft.profile);
  if(!target)return notify('Pilih profil yang masih tersedia.');
  Object.assign(target,clone(draft.rules));draft.locked=true;
  if(persist()){render();notify('Pengaturan profil '+target.name+' tersimpan. Agenda lama tetap sama.')}
  break
 }
 case 'profiles':profileList();break;
 case 'profileEdit':profileEditor(v);break;
 case 'profileCopy':profileEditor(v,true);break;
 case 'profileDelete':openSheet(managerHeading('Hapus profil?','profiles')+hint('Pengingat yang sudah tersimpan tetap berjalan.')+btn('Hapus profil','removeProfile','primary','data-val="'+v+'"')+btn('Kembali','profiles'));break;
 case 'removeProfile':removeProfile(v);break;
 case 'profileNew':profileEditor();break;
 case 'sound':Device.sound();break;
 case 'prefMenu':prefMenu(v);break;
 case 'prefEdit':prefEdit(v);break;
 case 'dataStats':stats(true);break;
 case 'up':case 'down':{const el=b.closest('.reorder');if(a==='up')el.previousElementSibling?.before(el);else el.nextElementSibling?.after(el);break}
 
 case 'export':Device.pickFile(31);break;
 case 'import':Device.pickFile(32);break;
 
 case 'unlink':removeLink(t);break;
 case 'sync':syncing=t.id;calList();break;
 case 'calList':syncing='';calList();break;
 case 'goCals':calList();break;
 case 'chooseCalendar':compareCalendar(v);break;
 case 'push':pushCalendar();break;
 case 'pull':case 'confirmPull':pullCalendar(+v,a==='confirmPull');break;
 }
}
function guarded(f){try{f()}catch(e){console.error(e);notify(e.message||'Periksa kembali isian.')}}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b)guarded(()=>handleClick(b))});
document.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&e.target.closest('.picker .customTimeFields')){e.preventDefault();e.target.closest('.customTimeFields').querySelector('button').click()}
});
document.addEventListener('submit',e=>{e.preventDefault();let el=e.target;guarded(()=>{
 if(el.id==='todoForm')return saveTodo(el);if(el.id==='clockSettings')return saveClockSettings();
 if(el.id==='form'){if(draft.page==='main')saveForm();else goPage(draft.page==='pick'?'materials':'main',true)}else if(el.id==='profileEdit')saveProfile(el);else if(el.id==='prefs')savePrefs(el);else if(['groupEditor','typeEditor'].includes(el.id))commitCatalog(el)
})});
document.addEventListener('input',e=>{let x=e.target;
 if(x.name==='label')x.setCustomValidity('');
 if(x.id==='query'){query=x.value;$('result').innerHTML=filtered();return}
 if(!$('form'))return;
 if(x.id==='name'){draft.read=false;draft.alt=null;formMsg='';$('parseNote').hidden=true;$('readLine').hidden=!hasTimeWords(x.value);return}
 if(['duration','last','sound','vibrate'].includes(x.id))draft.locked=true;
 
 
});
document.addEventListener('change',e=>guarded(()=>{
 const x=e.target;
 if(x.hasAttribute('data-duration')){x.closest('.durationChoice').querySelector('.customTimeFields').hidden=x.value!=='custom';return}
 if(x.matches('.reveal>.settingsRow>input')){const panel=x.closest('.reveal').querySelector('.stack');panel.hidden=!x.checked;panel.querySelectorAll('input,select').forEach(el=>el.disabled=!x.checked);return}
 if(x.id==='gf'||x.id==='pf'){gf=val('gf');pf=val('pf');$('result').innerHTML=filtered();return}
 if(x.dataset.task){const t=find(x.dataset.task),item=t.checks[+x.dataset.idx];item.ok=x.checked;log(t,(item.ok?'Dicentang · ':'Dibuka · ')+item.name);persist();render();detail(find(t.id),true);return}
 if(!$('form'))return;
 if(x.id==='useAlarm'){
   capture();draft.locked=true;
   if(x.checked)draft.rules.a=draft.savedAlarms?.length?draft.savedAlarms:profile(draft.profile).a.length?clone(profile(draft.profile).a):[60,15];
   else{draft.savedAlarms=draft.rules.a;draft.rules.a=[]}
   updatePreview();return;
 }
 if(x.id==='profile'){capture();useProfile(profile(x.value));draft.locked=true;form(true)}
 else if(['freq','scope'].includes(x.id)){capture();form(true)}
}));
let drag=null;
app.addEventListener('pointerdown',e=>{const b=e.target.closest('.task');if(b)drag={id:b.dataset.id,x:e.clientX,y:e.clientY,at:Date.now()}});
app.addEventListener('pointercancel',()=>drag=null);
app.addEventListener('pointerup',e=>{if(drag&&Date.now()-drag.at>=330&&Math.abs(e.clientX-drag.x)>55&&Math.abs(e.clientY-drag.y)<32){
 const t=find(drag.id);if(t&&!t.done&&!t.cancel){const skip=ev=>{ev.stopPropagation();ev.preventDefault()};app.addEventListener('click',skip,{once:true,capture:true});setTimeout(()=>app.removeEventListener('click',skip,true),350);closeTask(t,'done')}
}drag=null});
window.androidBack=()=>{if(dlg.open){if($('aliasForm')&&sheet.querySelector('[data-act=skipName]')){finishName('');return true}let prev=sheet.querySelector('.sheet-head button[aria-label="Kembali"]');if(prev)prev.click();else closeSheet();return true}if(tab==='library'&&pickedKeys.size){clearPicked();return true}if(tab==='library'&&driveView){driveBack();return true}if(tab==='library'&&(libFolder||libSearch||libMode!=='home')){goFolder(parentFolder(libFolder));return true}if(tab!=='home'){route('home');return true}return false};
window.deviceRefresh=()=>{
 const s=Device.load();if(s!==baseline){load(s);scheduleSync()}render();if($('permissions'))permissions();queueSync();
};
window.openAgenda=id=>{window.deviceRefresh();if(id==='_new'||id==='_voice'){edit();if(id==='_voice')Device.speak()}else if(id==='_study'){route('home');paintClock();clockSheet()}else if(id==='_week'){weekly=true;route('calendar')}else if(id==='_all')route('all');else if(id==='_home')route('home');else if(find(id))detail(find(id))};
dlg.addEventListener('cancel',e=>{e.preventDefault();window.androidBack()});
dlg.addEventListener('click',e=>{if(e.target===dlg){if(draft?.page==='alarm'&&!$('form'))return form();if($('aliasForm'))return;if($('form')&&draft?.page!=='main')window.androidBack();else if(!$('name')||!val('name').trim())closeSheet()}});
document.querySelector('[data-act=settings]').innerHTML=ic('Settings2');document.querySelector('[data-act=voiceNew]').innerHTML=ic('Mic');
document.addEventListener('visibilitychange',()=>{if(!document.hidden){window.deviceRefresh();paintClock()}});
setInterval(()=>{if(!moving&&!document.hidden&&!['libSearch','gdQuery','query'].includes(document.activeElement?.id)){render();if($('form'))updatePreview();else if(!dlg.open)queueSync()}},30000);
render();
queueSync();
