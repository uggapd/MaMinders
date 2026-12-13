// Shared time choices. Keep the existing minute-based storage format.
function durationLabel(n){
 return n===0?"Tepat waktu":n%1440===0?n/1440+' hari':n%60===0?n/60+' jam':n+' mnt';
}
const offsetDefaults={a:[0,1,5,15,30,60],v:[15,60,1440,4320],quick:[15,30,60,180]};
function offsetButtons(key,list){
 const choices=[...new Set([...offsetDefaults[key],...list])].sort((x,y)=>x-y);
 return choices.map(n=>btn(durationLabel(n),'offset','chip','data-key="'+key+'" data-val="'+n+'" aria-pressed="'+list.includes(n)+'"')).join('')+
  btn(ic('Plus')+' Lainnya','customOffset','chip customTime','data-val="'+key+'" aria-expanded="false" aria-controls="'+key+'Custom"');
}
function offsetPicker(key,title,list){
 return '<div class="picker"><span class="labels">'+title+'</span>'+
 '<input type="hidden" name="'+key+'" id="'+key+'" value="'+list.join(',')+'">'+
 '<div role="group" aria-label="'+title+'" class="chips" id="'+key+'Chips">'+offsetButtons(key,list)+'</div>'+
 '<div id="'+key+'Custom" class="customTimeFields" hidden><input class="field" type="text" inputmode="numeric" maxlength="6" placeholder="Jumlah" aria-label="Jumlah" id="'+key+'Amount">'+
 '<select class="field" id="'+key+'Unit" aria-label="Satuan"><option value="1">menit</option><option value="60">jam</option><option value="1440">hari</option></select>'+
 btn('Tambah','addOffset','secondary','data-val="'+key+'"')+'</div></div>';
}
function changeOffset(act,key,value){
 const box=$(key+'Custom');
 if(act==='customOffset'){
   box.hidden=!box.hidden;
   $(key+'Chips').querySelector('.customTime').setAttribute('aria-expanded',!box.hidden);
   if(!box.hidden)$(key+'Amount').focus();return;
 }
 const old=parseOffsets(val(key),key==='a'),adding=act==='addOffset';
 const n=adding?Number(val(key+'Amount'))*Number(val(key+'Unit')):+value;
 if(adding&&(!/^\d+$/.test(val(key+'Amount'))||n<1||n>525600))return notify('Ketik bilangan bulat positif hingga setara 365 hari.');
 const list=old.includes(n)?(adding?old:old.filter(x=>x!==n)):[...old,n];
 if(key==='quick'&&!list.length)return notify('Sisakan minimal satu pintasan.');
 list.sort((a,b)=>b-a);
 $(key).value=list.join(',');
 $(key+'Chips').innerHTML=offsetButtons(key,list);
 box.hidden=true;$(key+'Amount').value='';
 if($('form')){draft.locked=true;if(key==='a')draft.savedAlarms=null}
}
let currentAudio={};
function alarmForm(r){
 currentAudio=r;
 return offsetPicker('a','Bunyikan saat atau sebelum tenggat',r.a)+
 offsetPicker('v','Notifikasi tanpa bunyi sebelum tenggat',r.v)+
 hint('Ketuk lagi untuk membatalkan pilihan. Saat tenggat, notifikasi tetap muncul.')+
 (nativeMode?section('Nada, getaran & durasi',
 select('sound','Nada alarm',{'':'Bawaan perangkat',bell:'Bel MaMinders',...(r.tone?.startsWith('content://')?{[r.tone]:'Nada pilihan HP'}:{})},r.tone)+
 (nativeMode?btn('Pilih nada dari HP','sound','link'):'')+select('vibrate','Getaran',{normal:'Panjang',short:'Pendek',off:'Tanpa getaran'},r.vibrate)+
 pair(input('duration','Alarm awal (menit)',r.duration??5,'number','required min="0" max="180"'),input('last','Alarm terakhir (menit)',r.last??0,'number','required min="0" max="180"'))+
 hint('Isi 0 agar alarm berbunyi sampai dimatikan.'),false,'audioSettings'):hint('Suara web mengikuti perangkat. Pengaturan nada dan getaran tersedia di aplikasi Android.'));
}
function readRules(){
 return {a:parseOffsets(val('a'),true),v:parseOffsets(val('v')),duration:$('duration')?+val('duration'):currentAudio.duration,last:$('last')?+val('last'):currentAudio.last,tone:$('sound')?val('sound'):currentAudio.tone,vibrate:$('vibrate')?val('vibrate'):currentAudio.vibrate};
}
function menuRow(icon,title,sub,act,value=''){
 return btn('<span class="menuIcon">'+ic(icon)+'</span><span class="grow"><strong>'+safe(title)+'</strong>'+(sub?'<small>'+safe(sub)+'</small>':'')+'</span>'+ic('ChevronRight'),act,'menuRow','data-val="'+safe(value)+'"');
}
function backTitle(title,action,target){
 return managerHeading(title,action,'data-val="'+safe(target)+'"');
}
