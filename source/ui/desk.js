Object.assign(icons,{
 Adjust:'<rect x="3" y="3" width="7" height="8" rx="2"/><rect x="14" y="3" width="7" height="4" rx="1"/><rect x="14" y="11" width="7" height="10" rx="2"/><rect x="3" y="15" width="7" height="6" rx="1.5"/>',
 Tack:'<path d="m16 3 5 5-3 1-4 5-1 5-8-8 5-1 5-4zM9 15l-6 6"/>',
 Stopwatch:'<circle cx="12" cy="14" r="8"/><path d="M12 14l3-4M10 2h4m-2 0v4m6 2 2-2"/>',
 Run:'<path d="M7 4v16l13-8Z" fill="currentColor"/>',
 Pause:'<path d="M8 5v14m8-14v14" stroke-width="4"/>',
 Rewind:'<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
 EyeOpen:'<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
 EyeOff:'<path d="M3 3l18 18M9 5q8-1 13 7l-3 4M5 8l-3 4q5 9 13 7M10 10q-2 5 4 4"/>',
 Grip:[6,12,18].map(y=>[9,15].map(x=>'<circle cx="'+x+'" cy="'+y+'" r="1.5" fill="currentColor" stroke="none"/>').join('')).join(''),
 Up:'<path d="M5 12l7-7 7 7m-7-7v15"/>',Down:'<path d="M5 12l7 7 7-7m-7 7V4"/>',
 BoxBin:'<path d="M3 6h18M9 6V3h6v3m-10 0 1 15h12l1-15m-9 5v5m4-5v5"/>',
 CheckAll:'<path d="m3 6 2 2 4-4m3 2h9M3 12l2 2 4-4m3 2h9M3 18l2 2 4-4m3 2h9"/>',
 NextStep:'<path d="M5 5v14l10-7zM19 5v14"/>'
});
const deskActions={}, deskIcons={hero:'CalendarDays',timer:'Stopwatch',todo:'CheckAll',reading:'BookOpen',week:'CalendarRange',stats:'ListChecks',pins:'Tack',today:'Clock3',late:'AlarmClock',next:'CalendarDays',summary:'Bell'};
const baseOrder=Object.keys(blocks);
const rawOrder=()=>[...new Set([...(cfg.deskOrder||cfg.blocks),...baseOrder])].filter(k=>Object.hasOwn(blocks,k));
function liveKeys(){
 let keys=rawOrder().filter(k=>cfg.blocks.includes(k));
 if(cfg.todoPin&&keys.includes('todo'))keys=['todo',...keys.filter(k=>k!=='todo')];
 return keys
}
function visibility(k,enabled){
 cfg.deskOrder??=rawOrder();
 if(enabled){if(!cfg.blocks.includes(k))cfg.blocks.push(k)}else cfg.blocks=cfg.blocks.filter(x=>x!==k);
}
function jumpUnit(k,align='start'){
 const el=document.querySelector('[data-unit="'+k+'"]');
 if(!el)return;
 el.scrollIntoView({block:align,behavior:'instant'});
 el.classList.remove('shine');void el.offsetWidth;el.classList.add('shine');
}
let redoAction=null;
function undoNotice(text,fn){
 redoAction=fn;notify(text);toast.insertAdjacentHTML('beforeend',' '+btn('Urungkan','revertChange',''));
}
function miniIcon(icon,label,action,value='',cls='',extra=''){
 return btn(ic(icon),action,'jadeIcon '+cls,valAttr(value)+' aria-label="'+safe(label)+'" title="'+safe(label)+'" '+extra)
}
let finishedOpen=false,showAllTodos=false;
function taskLine(item){
 const when=item.start?'<small>'+ic('Clock3')+safe(item.start.replace(':','.'))+'–'+safe(item.end.replace(':','.'))+' '+safe(item.zone)+'</small>':'';
 return '<div class="todoLine'+(item.done?' marked':'')+'">'+btn(ic('Check'),'todoCheck','markDone',valAttr(item.id)+' role="checkbox" aria-checked="'+!!item.done+'" aria-label="'+safe(item.name)+'"')+
 btn('<span>'+safe(item.name)+'</span>'+when,'todoEdit','todoWords',valAttr(item.id)+' aria-label="Ubah '+safe(item.name)+'"')+
 miniIcon('More','Opsi '+item.name,'todoEdit',item.id,'rowEnd')+'</div>';
}
function toDoCard(){
 const done=db.todos.filter(t=>t.done),left=db.todos.filter(t=>!t.done);
 const counter=db.todos.length?'<span class="countBadge">'+done.length+'/'+db.todos.length+'</span>':'';
 const caption='<div class="sectionhead"><h2>To-Do List '+counter+'</h2>'+miniIcon('Tack',cfg.todoPin?'Lepas sematan':'Sematkan ke atas','todoPin','','pinTask','aria-pressed="'+!!cfg.todoPin+'"')+'</div>';
 return '<section class="card todoCard">'+caption+
 (db.todos.length?'<div class="progressLine" role="progressbar" aria-label="To-do selesai" aria-valuenow="'+done.length+'" aria-valuemin="0" aria-valuemax="'+db.todos.length+'"><i style="width:'+100*done.length/db.todos.length+'%"></i></div>':'')+
 (left.length?left.slice(0,showAllTodos?undefined:5).map(taskLine).join(''):hint(done.length?'Semua sudah selesai.':'Catat hal yang ingin kamu kerjakan.'))+
 (left.length>5?btn(showAllTodos?'Ringkas':'Lihat '+(left.length-5)+' lainnya','moreTodo','link'):'')+
 (done.length?btn(ic('ChevronRight')+'Selesai ('+done.length+')','todoFinished','seeDone','aria-expanded="'+finishedOpen+'"')+(finishedOpen?done.map(taskLine).join(''):''):'')+
 btn(ic('Plus')+' Buat to do list','todoNew','makeTodo')+'</section>';
}
function parsedLine(s){
 const m=s.trim().match(/^(.+?)\s+(?:jam\s+|pukul\s+)?(\d{1,2})[.:](\d{2})\s*(?:–|—|-|sampai|s\.?d\.?)\s*(\d{1,2})[.:](\d{2})\s*(WIB|WITA|WIT)?$/i);
 if(!m)return null;
 const hh=x=>x.padStart(2,'0');
 return {name:m[1].trim(),start:hh(m[2])+':'+m[3],end:hh(m[4])+':'+m[5],zone:m[6]?.toUpperCase()||'WIB'};
}
function formatTodo(t){return (t.start+'–'+t.end).replaceAll(':','.')+' '+t.zone}
function todoEditor(id){
 const t=db.todos.find(o=>o.id===id),on=!!t?.start;
 openSheet(sheetTitle(t?'Ubah to-do':'Buat to do list')+
 '<form id="todoForm" class="deskForm" data-key="'+safe(t?.id||'')+'">'+
 '<input class="field" id="todoName" required maxlength="220" placeholder="Apa yang ingin kamu kerjakan?" aria-label="Nama to-do" autocomplete="off" value="'+safe(t?.name||'')+'">'+
 '<div id="todoParse" aria-live="polite"></div>'+
 btn(ic('Clock3')+(on?' Hapus waktu':' Atur waktu <small>Opsional</small>'),'timeToggle','whenChip','aria-expanded="'+on+'"')+
 '<div id="times" '+(on?'':'hidden')+'>'+input('fromTodo','Mulai',t?.start||'13:00','time')+input('toTodo','Selesai',t?.end||'16:00','time')+select('todoZone','Zona',{WIB:'WIB',WITA:'WITA',WIT:'WIT'},t?.zone||'WIB')+'</div>'+
 submit(t?'Simpan perubahan':'Simpan')+
 (t?btn(ic('BoxBin')+' Hapus to-do','todoDelete','trash',valAttr(t.id)):'')+'</form>');
 for(const el of $('times').querySelectorAll('input,select'))el.oninput=()=>{const t=parsedLine(val('todoName'));if(t)$('todoName').value=t.name};
 $('todoName').oninput=previewTodo;
 previewTodo();$('todoName').focus();
}
function previewTodo(){
 const t=parsedLine(val('todoName'));
 if(t&&!$('times').hidden){
  $('fromTodo').value=t.start;$('toTodo').value=t.end;$('todoZone').value=t.zone;
 }
 $('todoParse').textContent=$('times').hidden?(t?'Waktu terbaca · '+formatTodo(t):'Bisa langsung ketik “Belajar 13.00-16.00 WIB”.'):'';
}
function toggleTimes(){
 const t=parsedLine(val('todoName')),opened=$('times').hidden;
 if(t){
  $('todoName').value=t.name;$('fromTodo').value=t.start;$('toTodo').value=t.end;$('todoZone').value=t.zone;
 }
 $('times').hidden=!opened;
 const b=sheet.querySelector('[data-act=timeToggle]');b.setAttribute('aria-expanded',String(opened));
 b.innerHTML=ic('Clock3')+(opened?' Hapus waktu':' Atur waktu <small>Opsional</small>');previewTodo();
}
function saveTodo(el){
 const name=val('todoName').trim();
 if(!name)return notify('Isi dulu nama to-do.');
 const parsed=parsedLine(name);
 let t={name,start:'',end:'',zone:''};
 if(parsed)t=parsed;
 else if(!$('times').hidden)t={name,start:val('fromTodo'),end:val('toTodo'),zone:val('todoZone')};
 const valid=/^([01]\d|2[0-3]):[0-5]\d$/;
 if((!$('times').hidden||parsed)&&(!valid.test(t.start)||!valid.test(t.end)||t.end<=t.start))return notify('Pilih dua jam yang valid. Jam selesai harus setelah jam mulai.');
 const old=db.todos.find(o=>o.id===el.dataset.key);
 if(old)Object.assign(old,t);else db.todos.unshift({...t,id:createId(),done:false});
 visibility('todo',true);
 if(persist()){
  closeSheet();if(old?.done)finishedOpen=true;
  if(tab!=='home')route('home');else render();
  if(!old&&db.todos.length>5)jumpUnit('todo','start');else jumpUnit('todo','nearest');
 }
}
function toggleDone(id){
 const t=db.todos.find(o=>o.id===id);if(!t)return;
 t.done=!t.done;
 if(persist()){render();if(t.done)undoNotice('To-do selesai.',()=>{const item=db.todos.find(o=>o.id===id);if(item){item.done=false;persist();render()}})}
}
function deleteTodo(id){
 const at=db.todos.findIndex(t=>t.id===id);if(at<0)return;
 const [t]=db.todos.splice(at,1);
 if(persist()){closeSheet();render();undoNotice('To-do dihapus.',()=>{db.todos.splice(at,0,t);persist();render()})}
}
function pinTodo(){
 cfg.todoPin=!cfg.todoPin;visibility('todo',true);
 if(persist()){render();if(cfg.todoPin)window.scrollTo(0,0);else jumpUnit('todo');notify(cfg.todoPin?'To-Do List disematkan di atas.':'To-Do List kembali ke posisi semula.')}
}
let arrangement=null;
function arrangeDesk(){
 arrangement={widths:new Set(Array.isArray(cfg.wideUnits)?cfg.wideUnits:[]),order:rawOrder(),shown:new Set(cfg.blocks),pinned:!!cfg.todoPin};
 openSheet(sheetTitle('Atur beranda')+'<div id="deskSettings">'+
 '<p class="deskSub">Seret kartu untuk mengurutkan. Ketuk ikon mata untuk menampilkan atau menyembunyikan.</p>'+
 '<div id="organize"></div><p class="deskSub">Perubahan hanya berlaku pada perangkat ini.</p></div>'+
 '<div class="applyDesk">'+btn('Atur ulang','originalDesk','link')+btn('Simpan','applyDesk','primary')+'</div>');
 paintRows();
}
function paintRows(){
 const {order,shown,pinned}=arrangement;
 const keys=(pinned?['todo',...order.filter(k=>k!=='todo')]:order).filter(k=>nativeMode||k!=='summary');
 $('organize').innerHTML=keys.map(k=>{
  const on=shown.has(k),p=pinned&&k==='todo',label=blocks[k];
  return '<div data-sort="'+k+'" class="orderItem'+(on?'':' mutedItem')+(p?' pinnedItem':'')+'">'+
  (p?miniIcon('Tack','Lepas sematan','deskUnpin','','orderThumb'):'<button type="button" class="orderThumb" title="Seret untuk memindahkan" aria-label="Pindahkan '+label+' dengan tombol panah" data-handle>'+ic('Grip')+'</button>')+
  '<span class="typeStamp">'+ic(deskIcons[k])+'</span><b>'+safe(label)+'</b>'+btn(arrangement.widths.has(k)?'Penuh':'Separuh','wideUnit','toggleEye sizeDesk',valAttr(k)+' aria-pressed="'+arrangement.widths.has(k)+'" aria-label="Lebar penuh '+safe(label)+'"')+miniIcon(on?'EyeOpen':'EyeOff',(on?'Sembunyikan ':'Tampilkan ')+label,'deskVisibility',k,'toggleEye','aria-pressed="'+on+'"')+'</div>'
 }).join('');
}
function arrangeVisibility(k){
 const s=arrangement.shown;if(s.has(k)){s.delete(k);if(k==='todo')arrangement.pinned=false}else s.add(k);
 paintRows();
}
function applyDesk(){
 if(!arrangement.shown.size)return notify('Pilih setidaknya satu kartu.');
 cfg.wideUnits=[...arrangement.widths];cfg.deskOrder=arrangement.order.slice();cfg.todoPin=arrangement.pinned;cfg.blocks=cfg.deskOrder.filter(k=>arrangement.shown.has(k));
 if(persist()){closeSheet();route('home');notify('Susunan beranda disimpan.')}
}
function resetDesk(){arrangement={widths:new Set(),order:baseOrder.slice(),shown:new Set(baseOrder),pinned:false};paintRows();dlg.scrollTop=0}
function orderUpdate(){
 const keys=[...$('organize').children].map(e=>e.dataset.sort);
 if(arrangement.pinned){keys.shift();keys.splice(arrangement.order.indexOf('todo'),0,'todo')}
 arrangement.order=keys;
}
document.addEventListener('keydown',e=>{
 const el=e.target.closest('[data-handle]');if(!el||!['ArrowUp','ArrowDown'].includes(e.key))return;
 e.preventDefault();
 const row=el.parentElement,prev=row.previousElementSibling,next=row.nextElementSibling;
 if(e.key==='ArrowUp'&&prev&&!prev.classList.contains('pinnedItem'))prev.before(row);
 if(e.key==='ArrowDown'&&next)next.after(row);
 orderUpdate();el.focus();
});
Object.assign(deskActions,{
 todoNew:()=>todoEditor(),todoEdit:todoEditor,todoDelete:deleteTodo,todoPin:pinTodo,todoCheck:toggleDone,timeToggle:toggleTimes,
 todoFinished:()=>{finishedOpen=!finishedOpen;render()},moreTodo:()=>{showAllTodos=!showAllTodos;render()},
 arrange:arrangeDesk,deskVisibility:arrangeVisibility,applyDesk,originalDesk:resetDesk,
 deskUnpin:()=>{arrangement.pinned=false;paintRows()},
 revertChange:()=>{const fn=redoAction;redoAction=null;toast.innerHTML='';fn?.()}
});
