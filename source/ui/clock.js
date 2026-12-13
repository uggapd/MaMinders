// Store an absolute deadline for resuming after background suspension.
const actualTime=()=>Date.now();
const defaultClock={mode:'count',length:1500,work:25,short:5,long:15,cycles:4,stage:'work',round:1,until:0,left:1500,ended:false};
let studyClock={...defaultClock,...cachedClock};
let clockAudio,clockDraft;
function hasPomo(){return studyClock.mode==='pomo'}
function roundName(){return !hasPomo()?'Hitung mundur':studyClock.stage==='work'?'Belajar':studyClock.stage==='short'?'Istirahat singkat':'Istirahat panjang'}
function stageSeconds(){return hasPomo()?studyClock[studyClock.stage]*60:studyClock.length}
function secondsLeft(){return studyClock.until?Math.max(0,Math.ceil((studyClock.until-actualTime())/1000)):studyClock.left}
function showDuration(n){
 const pad=x=>String(x).padStart(2,'0');
 return (n>=3600?pad(Math.floor(n/3600))+':':'')+pad(Math.floor(n%3600/60))+':'+pad(n%60)
}
function clockLegend(){
 if(studyClock.ended)return 'Waktu habis';
 if(!hasPomo())return studyClock.until?'Sedang belajar':studyClock.left!==studyClock.length?'Dijeda':'Hitung mundur';
 return roundName()+' · '+studyClock.round+'/'+studyClock.cycles;
}
function playName(){
 if(studyClock.until)return 'Jeda';
 if(studyClock.ended)return 'Mulai lagi';
 if(studyClock.left!==stageSeconds())return 'Lanjut';
 return 'Mulai';
}
function drawRing(big=false){
 const sec=secondsLeft(),ratio=sec/stageSeconds();
 return '<span class="chronograph'+(big?' dial':'')+'" style="--fraction:'+ratio+'"><span>'+(big?'<small>'+safe(clockLegend())+'</small><b data-digits>'+showDuration(sec)+'</b>':ic('Stopwatch'))+'</span></span>';
}
function studyCard(){
 return '<section class="card studyCard"><div class="sectionhead">'+btn('<h2>Timer belajar</h2>'+ic('ChevronRight'),'openClock','openTimer')+
  btn(ic('Settings2')+' Atur','editClock','link timerEdit','aria-label="Atur durasi"')+'</div>'+
 '<div class="clockCore">'+btn(drawRing()+'<span><b data-digits>'+showDuration(secondsLeft())+'</b><small>'+(hasPomo()?'Pomodoro · ':'')+safe(clockLegend())+'</small></span>','openClock','clockLink')+
 miniIcon('Rewind','Atur ulang timer','resetClock','','clockZero')+miniIcon(studyClock.until?'Pause':'Run',playName(),'toggleClock','','clockGo')+'</div></section>';
}
function clockSheet(){
 openSheet(sheetTitle('Timer belajar')+'<div id="clockView">'+
 '<div class="timerTabs">'+chip('Hitung mundur','clockMode','count',!hasPomo())+chip('Pomodoro','clockMode','pomo',hasPomo())+'</div>'+
 drawRing(true)+
 (hasPomo()?'<div class="roundDots">'+Array.from({length:studyClock.cycles},(_,i)=>'<span class="'+(i+1<=studyClock.round?'lit':'')+'"></span>').join('')+'</div>'+hint(studyClock.stage==='work'?'Berikutnya, istirahat '+(studyClock.round===studyClock.cycles?studyClock.long:studyClock.short)+' menit.':'Berikutnya, belajar '+studyClock.work+' menit.'):'')+
 '<div class="clockActions">'+miniIcon('Rewind','Atur ulang timer','resetClock','','clockZero')+btn(ic(studyClock.until?'Pause':'Run')+playName(),'toggleClock','primary startClock')+
 (hasPomo()?miniIcon('NextStep','Lewati sesi','skipClock','','clockZero'):'')+'</div>'+
 btn(ic('Settings2')+' Atur durasi','editClock','link timerEdit')+'</div>'+
 toggle('showTimer','Tampilkan di beranda',cfg.blocks.includes('timer')));
 $('showTimer').onchange=()=>{visibility('timer',$('showTimer').checked);if(persist())render()};
}
function saveTick(){
 storeClock({...studyClock});
 const el=document.querySelector('[data-unit="timer"]');
 if(el)el.innerHTML=studyCard();
 if($('clockView'))clockSheet();
}
function editClock(){
 clockDraft={...studyClock};
 openSheet(sheetTitle('Atur durasi')+'<form id="clockSettings" class="deskForm">'+
 '<div class="timerTabs">'+chip('Hitung mundur','editClockMode','count',!hasPomo())+chip('Pomodoro','editClockMode','pomo',hasPomo())+'</div>'+
 '<section id="countSettings"><div class="presetRow">'+[15,25,45,60].map(v=>chip(v+' mnt','durationPreset',v,studyClock.length===v*60)).join('')+'</div>'+
 pair(input('durationMins','Menit',Math.floor(studyClock.length/60),'number','inputmode="numeric" required min="0" max="1439"'),input('durationSecs','Detik',studyClock.length%60,'number','inputmode="numeric" required min="0" max="59"'))+'</section>'+
 '<section id="pomoSettings">'+
 pair(input('workMin','Belajar (menit)',studyClock.work,'number','inputmode="numeric" min="1" max="480" required'),input('shortMin','Jeda singkat (menit)',studyClock.short,'number','inputmode="numeric" min="1" max="120" required'))+
 pair(input('longMin','Jeda panjang (menit)',studyClock.long,'number','inputmode="numeric" min="1" max="240" required'),input('cycles','Jumlah sesi',studyClock.cycles,'number','inputmode="numeric" min="1" max="12" required'))+
 hint('Jeda panjang menggantikan jeda singkat setelah sesi terakhir. Ketuk Mulai untuk setiap sesi berikutnya.')+'</section>'+
 toggle('showTimer','Tampilkan di beranda',cfg.blocks.includes('timer'))+
 (inSession()?hint('Mengubah mode atau durasi akan mengulang timer.'): '')+
 submit('Simpan')+btn('Kembali ke timer','openClock','link')+'</form>');
 setModeDraft(clockDraft.mode);
 for(const el of ['durationMins','durationSecs'])$(el).oninput=updatePresets;
}
function updatePresets(){
 const minutes=Number(val('durationMins')),seconds=Number(val('durationSecs'));
 for(const b of sheet.querySelectorAll('[data-act=durationPreset]'))b.setAttribute('aria-pressed',String(seconds===0&&+b.dataset.val===minutes));
}
function setModeDraft(v){
 clockDraft.mode=v;
 for(const b of sheet.querySelectorAll('[data-act=editClockMode]'))b.setAttribute('aria-pressed',String(b.dataset.val===v));
 for(const key of ['count','pomo']){
  const pane=$(key+'Settings');pane.hidden=key!==v;
  pane.querySelectorAll('input').forEach(i=>i.disabled=key!==v);
 }
}
function saveClockSettings(){
 if(clockDraft.mode==='count'){
  clockDraft.length=Number(val('durationMins'))*60+Number(val('durationSecs'));
  if(!clockDraft.length)return notify('Masukkan minimal satu detik.');
 }else Object.assign(clockDraft,{work:+val('workMin'),short:+val('shortMin'),long:+val('longMin'),cycles:+val('cycles')});
 const changed=['mode','length','work','short','long','cycles'].some(k=>studyClock[k]!==clockDraft[k]);
 visibility('timer',$('showTimer').checked);if(!persist())return;
 if(changed){studyClock=clockDraft;resetStudy(true)}
 render();clockSheet();
}
function inSession(){return !!studyClock.until||studyClock.stage!=='work'||studyClock.round>1||(!studyClock.ended&&studyClock.left!==stageSeconds())}
function resetStudy(restart=false){
 if(restart){studyClock.stage='work';studyClock.round=1}
 studyClock.ended=false;studyClock.until=0;studyClock.left=stageSeconds();saveTick();
}
function modeChoice(mode){
 if(mode===studyClock.mode)return;
 if(inSession())return openSheet(sheetTitle('Ganti mode?')+hint('Timer saat ini akan dihentikan dan diatur ulang.')+btn('Ganti mode','confirmMode','primary',valAttr(mode))+btn('Kembali','openClock'));
 switchStudy(mode);
}
function switchStudy(mode){studyClock.mode=mode;resetStudy(true);clockSheet()}
function activateChime(){
 try{clockAudio??=new (window.AudioContext||window.webkitAudioContext)();clockAudio.resume().catch(()=>{})}catch{}
}
function playChime(){
 if(!clockAudio||clockAudio.state!=='running')return;
 for(const [i,hz] of [587,784,988].entries()){
  const s=clockAudio.createOscillator(),g=clockAudio.createGain(),a=clockAudio.currentTime+i*.16;
  s.frequency.value=hz;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(.08,a+.025);g.gain.exponentialRampToValueAtTime(.0001,a+.52);
  s.connect(g).connect(clockAudio.destination);s.start(a);s.stop(a+.54)
 }
}
function toggleStudy(){
 if(studyClock.until){
  if(!secondsLeft())return finishStudy();
  studyClock.left=secondsLeft();studyClock.until=0;
 }else{
  activateChime();
  if(studyClock.ended||!studyClock.left)studyClock.left=stageSeconds();
  studyClock.ended=false;studyClock.until=actualTime()+studyClock.left*1000;
 }
 saveTick()
}
function finishStudy(skip=false){
 if(!skip&&(!nativeMode||!document.hidden))playChime();
 const label=roundName();studyClock.until=0;
 if(hasPomo()){
  if(studyClock.stage==='work')studyClock.stage=studyClock.round===studyClock.cycles?'long':'short';
  else{studyClock.stage='work';studyClock.round=studyClock.round%studyClock.cycles+1}
  studyClock.left=stageSeconds();
 }else{studyClock.left=0;studyClock.ended=true}
 saveTick();
 if(!skip&&loggedIn)notify(hasPomo()?label+' selesai. '+roundName()+' siap dimulai.':'Waktu belajar selesai.');
}
function paintClock(){
 if(!studyClock.until||(nativeMode&&document.hidden))return;
 const n=secondsLeft();if(!n){finishStudy();return}
 document.querySelectorAll('[data-digits]').forEach(el=>{const digits=showDuration(n);if(el.textContent!==digits)el.textContent=digits});
 document.querySelectorAll('.chronograph').forEach(el=>el.style.setProperty('--fraction',n/stageSeconds()));
}
setInterval(paintClock,200);
Object.assign(deskActions,{openClock:clockSheet,editClock,clockMode:modeChoice,confirmMode:switchStudy,editClockMode:setModeDraft,toggleClock:toggleStudy,
 durationPreset:v=>{$('durationMins').value=v;$('durationSecs').value=0;updatePresets()},resetClock:()=>resetStudy(),skipClock:()=>finishStudy(true)});
