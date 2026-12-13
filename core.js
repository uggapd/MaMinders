'use strict';
const icons={"Mic":"<rect x='9' y='2' width='6' height='13' rx='3'/><path d='M5 10v2a7 7 0 0 0 14 0v-2M12 19v3'/>","AlarmClock":"<circle cx=\"12\" cy=\"13\" r=\"8\"/><path d=\"M12 9v4l2 2\"/><path d=\"M5 3 2 6\"/><path d=\"m22 6-3-3\"/><path d=\"M6.38 18.7 4 21\"/><path d=\"M17.64 18.67 20 21\"/>","Bell":"<path d=\"M10.268 21a2 2 0 0 0 3.464 0\"/><path d=\"M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326\"/>","BookOpen":"<path d=\"M12 7v14\"/><path d=\"M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z\"/>","CalendarDays":"<path d=\"M8 2v4\"/><path d=\"M16 2v4\"/><rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M3 10h18\"/><path d=\"M8 14h.01\"/><path d=\"M12 14h.01\"/><path d=\"M16 14h.01\"/><path d=\"M8 18h.01\"/><path d=\"M12 18h.01\"/><path d=\"M16 18h.01\"/>","CalendarRange":"<rect width=\"18\" height=\"18\" x=\"3\" y=\"4\" rx=\"2\"/><path d=\"M16 2v4\"/><path d=\"M3 10h18\"/><path d=\"M8 2v4\"/><path d=\"M17 14h-6\"/><path d=\"M13 18H7\"/><path d=\"M7 14h.01\"/><path d=\"M17 18h.01\"/>","ChevronLeft":"<path d=\"m15 18-6-6 6-6\"/>","ChevronRight":"<path d=\"m9 18 6-6-6-6\"/>","Clock3":"<circle cx=\"12\" cy=\"12\" r=\"10\"/><path d=\"M12 6v6h4\"/>","House":"<path d=\"M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8\"/><path d=\"M3 10a2 2 0 0 1 .709-1.528l7-6a2 2 0 0 1 2.582 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z\"/>","Layers":"<path d=\"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z\"/><path d=\"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12\"/><path d=\"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17\"/>","ListChecks":"<path d=\"M13 5h8\"/><path d=\"M13 12h8\"/><path d=\"M13 19h8\"/><path d=\"m3 17 2 2 4-4\"/><path d=\"m3 7 2 2 4-4\"/>","Plus":"<path d=\"M5 12h14\"/><path d=\"M12 5v14\"/>","Settings2":"<path d=\"M14 17H5\"/><path d=\"M19 7h-9\"/><circle cx=\"17\" cy=\"17\" r=\"3\"/><circle cx=\"7\" cy=\"7\" r=\"3\"/>","UsersRound":"<path d=\"M18 21a8 8 0 0 0-16 0\"/><circle cx=\"10\" cy=\"8\" r=\"5\"/><path d=\"M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3\"/>","X":"<path d=\"M18 6 6 18\"/><path d=\"m6 6 12 12\"/>","Megaphone":"<path d=\"M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z\"/><path d=\"M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14\"/><path d=\"M8 6v8\"/>","Flag":"<path d=\"M4 22V4a1 1 0 0 1 .4-.8A6 6 0 0 1 8 2c3 0 5 2 7.333 2q2 0 3.067-.8A1 1 0 0 1 20 4v10a1 1 0 0 1-.4.8A6 6 0 0 1 16 16c-3 0-5-2-8-2a6 6 0 0 0-4 1.528\"/>","BriefcaseBusiness":"<path d=\"M12 12h.01\"/><path d=\"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2\"/><path d=\"M22 13a18.15 18.15 0 0 1-20 0\"/><rect width=\"20\" height=\"14\" x=\"2\" y=\"6\" rx=\"2\"/>","Music":"<path d=\"M9 18V5l12-2v13\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/><circle cx=\"18\" cy=\"16\" r=\"3\"/>","Heart":"<path d=\"M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5\"/>","Dumbbell":"<path d=\"M17.596 12.768a2 2 0 1 0 2.829-2.829l-1.768-1.767a2 2 0 0 0 2.828-2.829l-2.828-2.828a2 2 0 0 0-2.829 2.828l-1.767-1.768a2 2 0 1 0-2.829 2.829z\"/><path d=\"m2.5 21.5 1.4-1.4\"/><path d=\"m20.1 3.9 1.4-1.4\"/><path d=\"M5.343 21.485a2 2 0 1 0 2.829-2.828l1.767 1.768a2 2 0 1 0 2.829-2.829l-6.364-6.364a2 2 0 1 0-2.829 2.829l1.768 1.767a2 2 0 0 0-2.828 2.829z\"/><path d=\"m9.6 14.4 4.8-4.8\"/>","Palette":"<path d=\"M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z\"/><circle cx=\"13.5\" cy=\"6.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"17.5\" cy=\"10.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"6.5\" cy=\"12.5\" r=\".5\" fill=\"currentColor\"/><circle cx=\"8.5\" cy=\"7.5\" r=\".5\" fill=\"currentColor\"/>","Lightbulb":"<path d=\"M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5\"/><path d=\"M9 18h6\"/><path d=\"M10 22h4\"/>","Star":"<path d=\"M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z\"/>","Pencil":"<path d=\"M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z\"/><path d=\"m15 5 4 4\"/>"};
function ic(name){return '<svg aria-hidden="true" class="ico" viewBox="0 0 24 24">'+icons[name]+'</svg>'}
const root=document.documentElement,app=document.getElementById('app'),nav=document.getElementById('nav'),dlg=document.getElementById('dlg'),sheet=document.getElementById('sheet'),toast=document.getElementById('toast');
const autumn=[["#ffffc0", "#FFFFC0"], ["#fee7bc", "#FEE7BC"], ["#f7dcc8", "#F7DCC8"], ["#febfbd", "#FEBFBD"], ["#ffb4c0", "#FFB4C0"], ["#ffc1ff", "#FFC1FF"], ["#e1caf9", "#E1CAF9"], ["#c3c3fe", "#C3C3FE"], ["#c1ffc1", "#C1FFC1"], ["#ffff99", "#FFFF99"], ["#fedc98", "#FEDC98"], ["#f4c6a8", "#F4C6A8"], ["#ff989b", "#FF989B"], ["#ffb4c0", "#FFB4C0"], ["#ff9bff", "#FF9BFF"], ["#cca6f3", "#CCA6F3"], ["#9998ff", "#9998FF"], ["#9aff99", "#9AFF99"], ["#feff50", "#FEFF50"], ["#fec14f", "#FEC14F"], ["#eb9c60", "#EB9C60"], ["#fd4e4e", "#FD4E4E"], ["#ff6683", "#FF6683"], ["#ff4ffe", "#FF4FFE"], ["#a662e9", "#A662E9"], ["#4d4efd", "#4D4EFD"], ["#4eff4d", "#4EFF4D"], ["#ffff00", "#FFFF00"], ["#fea500", "#FEA500"], ["#e36f1d", "#E36F1D"], ["#fe0000", "#FE0000"], ["#ff1a3f", "#FF1A3F"], ["#fe01ff", "#FE01FF"], ["#8a2ae3", "#8A2AE3"], ["#0000ff", "#0000FF"], ["#02ff01", "#02FF01"], ["#b4b402", "#B4B402"], ["#b47401", "#B47401"], ["#9e4f13", "#9E4F13"], ["#b30102", "#B30102"], ["#cd0126", "#CD0126"], ["#b500b3", "#B500B3"], ["#6919b5", "#6919B5"], ["#0001b2", "#0001B2"], ["#00b501", "#00B501"], ["#646400", "#646400"], ["#654102", "#654102"], ["#70370f", "#70370F"], ["#670003", "#670003"], ["#800216", "#800216"], ["#670066", "#670066"], ["#421071", "#421071"], ["#000066", "#000066"], ["#006501", "#006501"]];
const shapes = {
  BookOpen:'Buku', Megaphone:'Megafon', UsersRound:'Orang', Flag:'Bendera',
  BriefcaseBusiness:'Tas kerja', Music:'Musik', Heart:'Hati', Dumbbell:'Olahraga',
  Palette:'Seni', Lightbulb:'Ide', Star:'Bintang', House:'Rumah'
};
function createId() {
  return globalThis.crypto?.randomUUID?.() || ('id'+Date.now().toString(36)+Math.random().toString(36).slice(2,10));
}
function defaultCatalog() {
  return [
    ['akademik','Akademik','BookOpen',16,['Tugas','Kuis','UAS']],
    ['kepanitiaan','Kepanitiaan','Megaphone',29,['Rapat','Revisi','Setor berkas']],
    ['organisasi','Organisasi','UsersRound',17,['Rapat','Setor laporan']]
  ].map(([id,name,icon,color,types])=>({
    id,name,icon,color,types:types.map((name,i)=>({id:id+'-'+i,name}))
  }));
}
function visible(items){return items.filter(item=>!item.removed)}
function groupBy(id){return catalog.find(group=>group.id===id)}


function normalizeName(s){return s.trim().replace(/\s+/g,' ')}
function badge(group,small=false) {
  if (!group) return '';
  const color=/^#[\da-f]{6}$/i.test(group.custom)?group.custom:autumn[group.color]?.[0]||autumn[0][0];
  const icon=Object.hasOwn(shapes,group.icon)?group.icon:'BookOpen';
  const rgb=color.slice(1).match(/../g).map(c=>parseInt(c,16)/255).map(c=>c<=0.04045?c/12.92:((c+0.055)/1.055)**2.4);
  const l=rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722;
  const fg=l>0.179?'#0b100e':'#ffffff';
  return '<span aria-hidden="true" class="groupico accentBadge'+(small?' compact':'')+'" style="background:'+color+';color:'+fg+'">'+ic(icon)+'</span>';
}
function wallClock(){const d=new Date();return d.valueOf()-d.getTimezoneOffset()*60000}
let NOW=wallClock(), TODAY=day(NOW);

function fmt(ms,opts){return new Intl.DateTimeFormat('id-ID',{...opts,timeZone:'UTC'}).format(ms)}
function instant(str){return Date.parse(str+'Z')}
function day(ms){return new Date(ms).toISOString().slice(0,10)}
function dateOf(d){return instant(d+'T12:00')}
function time(s){return s.slice(11,16).replace(':','.')}
function when(ms){return fmt(ms,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).replace(':','.')}
function sdate(s){return fmt(dateOf(s.slice(0,10)),{day:'numeric',month:'short'})}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function find(id){return tasks.find(t=>t.id===id)}
function btn(label,act,cl='secondary',extra=''){return '<button type="button" class="'+cl+'" data-act="'+act+'" '+extra+'>'+label+'</button>'}
function icoBtn(name,title,act,cl='iconbtn'){return btn(ic(name),act,cl,'aria-label="'+safe(title)+'" title="'+safe(title)+'"')}
function sheetTitle(txt){return '<div class="sheet-head"><h2 id="dialogtitle">'+safe(txt)+'</h2>'+icoBtn('X','Tutup','close','close')+'</div>'}
const speechUnits=['nol','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan'];
const speechNumbers=new Map();
for(let i=0;i<60;i++){
  let word;
  if(i<10)word=speechUnits[i];
  else if(i===10)word='sepuluh';
  else if(i===11)word='sebelas';
  else if(i<20)word=speechUnits[i-10]+' belas';
  else word=speechUnits[Math.floor(i/10)]+' puluh'+(i%10?' '+speechUnits[i%10]:'');
  speechNumbers.set(word,i);
}
const spokenNumber='(?:[0-9]{1,2}|'+[...speechNumbers.keys()].sort((a,b)=>b.length-a.length).join('|')+')';
const speechMonths='januari februari maret april mei juni juli agustus september oktober november desember'.split(' ');
const speechDays='minggu senin selasa rabu kamis jumat sabtu'.split(' ');
function numberValue(value){return /^\d+$/.test(value)?Number(value):speechNumbers.get(value.toLowerCase())}
function wordsFor(value){return value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&').trim().replace(/\s+/g,'\\s+')}
function catalogMatch(items,text,position){
  for(const item of [...items].sort((a,b)=>b.name.length-a.name.length)){
    const tag=wordsFor(item.name);
    const exact='('+tag+')(?=$|[\\s,;:.!?])';
    const re=new RegExp(position+exact,'iu');
    const found=re.exec(text);
    if(found)return {item,text:text.slice(0,found.index)+' '+text.slice(found.index+found[0].length)};
  }
  return null;
}
function parseSpokenAgenda(raw,groups,selectedGroup,baseMs){
  let text=raw.trim().replace(/\s+/g,' ').replace(/jum['’]at/gi,'Jumat')
    .replace(/^(?:tolong\s+)?(?:ingatkan(?:\s+(?:aku|saya))?\s+(?:untuk\s+)?|(?:tambah(?:kan)?|buat(?:kan)?)\s+agenda\s+)/i,'');
  const result={group:null,type:null,date:null,time:null,title:''};
  const group=catalogMatch(groups,text,'(?:^|[\\s,;])(?:kelompok(?: kegiatan)?|kategori)\\s*[: ]\\s*') ||
    catalogMatch(groups,text,'^\\s*') || catalogMatch(groups,text,'[,;]\\s*');
  if(group){result.group=group.item.id;text=group.text}
  const chosen=groups.find(g=>g.id===(result.group || selectedGroup));
  const kinds=chosen?.types.filter(k=>!k.removed) || [];
  const kind=catalogMatch(kinds,text,'(?:^|[\\s,;])jenis(?: kegiatan)?\\s*[: ]\\s*');
  if(kind){result.type=kind.item.id;text=kind.text}
  const midnight=new Date(baseMs);midnight.setUTCHours(0,0,0,0);
  const dateAfter=n=>new Date(+midnight+n*86400000).toISOString().slice(0,10);
  const hhmm=(h,m)=>String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  function remove(match){text=text.slice(0,match.index)+' '+text.slice(match.index+match[0].length)}
  const relative=new RegExp('\\b('+spokenNumber+'|se)\\s*(jam|menit)\\s+lagi\\b','i').exec(text);
  if(relative){
    const n=relative[1].toLowerCase()==='se'?1:numberValue(relative[1]);
    const at=new Date(baseMs+n*(relative[2].toLowerCase()==='jam'?3600000:60000));
    result.date=at.toISOString().slice(0,10);result.time=hhmm(at.getUTCHours(),at.getUTCMinutes());
    remove(relative);
  }else{
    const specific=new RegExp('\\b(?:tanggal\\s+)?('+spokenNumber+')\\s+('+speechMonths.join('|')+')(?:\\s+(\\d{4}))?\\b','i').exec(text);
    const contextualPeriod=/\b(pagi|siang|sore|malam) ini\b|\b(?:besok|lusa|hari ini) (pagi|siang|sore|malam)\b/i.exec(text);
    const relativeDay=/\b(hari ini|malam ini|besok lusa|lusa|besok)\b/i.exec(text);
    const weekday=new RegExp('\\b(?:hari\\s+)?('+speechDays.join('|')+')(?:\\s+(depan|ini))?\\b','i').exec(text);
    if(specific){
      const num=numberValue(specific[1]),month=speechMonths.indexOf(specific[2].toLowerCase());
      const year=specific[3]?Number(specific[3]):midnight.getUTCFullYear();
      const target=new Date(Date.UTC(year,month,num));
      if(target.getUTCMonth()===month && target.getUTCDate()===num){
        result.date=target.toISOString().slice(0,10);remove(specific);
      }
    }else if(relativeDay){
      result.date=dateAfter(({besok:1,lusa:2,'besok lusa':2})[relativeDay[1].toLowerCase()] || 0);
      remove(relativeDay);
      if(contextualPeriod?.[2])text=text.replace(new RegExp('\\b'+contextualPeriod[2]+'\\b','i'),' ');
    }else if(weekday){
      let delta=(speechDays.indexOf(weekday[1].toLowerCase())-midnight.getUTCDay()+7)%7;
      if(delta===0 && weekday[2]?.toLowerCase()==='depan')delta=7;
      result.date=dateAfter(delta);remove(weekday);
    }
    const clock=new RegExp('\\b(?:jam|pukul)\\s+(setengah\\s+)?('+spokenNumber+')(?:(?:[:.]|\\s+lewat\\s+|\\s+(?=\\d{2}\\b))('+spokenNumber+'|seperempat)(?:\\s+menit)?)?(?:\\s+(pagi|siang|sore|malam))?\\b','i').exec(text) ||
      new RegExp('\\b()([01]?\\d|2[0-3])[:.](\\d{2})(?:\\s+(pagi|siang|sore|malam))?\\b','i').exec(text);
    if(clock){
      let h=numberValue(clock[2]),m=clock[3]?.toLowerCase()==='seperempat'?15:clock[3]?numberValue(clock[3]):0;
      if(clock[1]){h=(h+23)%24;m=30}
      const period=(clock[4]||contextualPeriod?.[1]||contextualPeriod?.[2]||'').toLowerCase();
      if(period==='malam'&&h===12)h=0;
      else if(['siang','sore','malam'].includes(period)&&h<12)h+=12;
      else if(period==='pagi'&&h===12)h=0;
      if(h>=0&&h<24&&m>=0&&m<60){result.time=hhmm(h,m);remove(clock)}
    }
  }
  text=text.replace(/(?:^|\s)(?:(?:dengan\s+)?(?:deadline|tenggat)(?:nya)?|pada)\s*[,.;:!?-]*\s*$/i,'');
  let title=text.replace(/^[\s,.;:!?–-]+|[\s,.;:!?–-]+$/g,'').replace(/^(?:nama agenda|judul(?: agenda)?|agenda)\s*[: ]\s*/i,'').replace(/\s+/g,' ').trim();
  if(!kind){
    const inferred=catalogMatch(kinds,title,'(?:^|[\\s,;])');
    if(inferred)result.type=inferred.item.id;
  }
  result.title=title.charAt(0).toLocaleUpperCase('id')+title.slice(1);
  return result;
}

const $=id=>document.getElementById(id), clone=x=>JSON.parse(JSON.stringify(x)), M=60000, D=86400000;
const colors={normal:'Biasa',high:'Penting',low:'Rendah'};
const frequency={none:'Tidak berulang',daily:'Harian',weekly:'Mingguan',days:'Hari tertentu',monthly:'Bulanan',end:'Akhir bulan'};
const dayLabels=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
const blocks={hero:'Agenda terdekat',timer:'Timer belajar',week:'Tujuh hari ke depan',reading:'Lanjut membaca',stats:'Progres hari ini',next:'Agenda berikutnya',late:'Terlambat',pins:'Agenda disematkan',today:'Agenda hari ini',summary:'Ringkasan mingguan',todo:'To-Do List'};
const titles={home:'Beranda',library:'Library',calendar:'Kalender',all:'Semua agenda'};
const basic={a:[60,15],v:[4320,1440],duration:5,last:0,vibrate:'normal',tone:''};
const presets=[
  {id:'base',name:'Standar',...basic},{id:'urgent',name:'Sangat penting',...basic,a:[120,60,15],v:[10080,4320,1440]},
  {id:'meet',name:'Rapat',...basic,a:[30,5],v:[],vibrate:'short'},
  {id:'soft',name:'Tenang',...basic,a:[],v:[15]},
  {id:'rush',name:'Mendadak',...basic,a:[3],v:[],last:2}
];
const defaults={profile:'base',snooze:10,quick:'15,30,60,180',favorite:'20:00',morning:'08:00',theme:'light',scale:16,
  blocks:Object.keys(blocks),nav:['home','calendar','library','all'],compact:false,lead:1440,board:true,boardDone:true,boardDelay:true,keepLate:true,countdown:true,
  week:true,weekDay:7,weekTime:'07:00',nightTime:'21:00',from:'22:00',to:'06:00',tone:'normal'};
let db,catalog,tasks,cfg,profiles,baseline,tab='home',focusDay=TODAY,month=TODAY.slice(0,7),mode='active',draft=null,query='',gf='',pf='',timer,undoData,formMsg='';
function tick(){const prev=TODAY;NOW=wallClock();TODAY=day(NOW);if(prev!==TODAY&&focusDay===prev){focusDay=TODAY;month=TODAY.slice(0,7)}}
function load(raw){
  baseline=raw;db=JSON.parse(raw);
 if(typeof db.identity?.name==='string'&&db.alias===undefined){
  if(hosted)db.alias=db.identity.name;else if(fetchLocal('profile.alias')===null)writeLocal('profile.alias',db.identity.name)
 }
 db.todos??=[];db.docs??=[];db.folders??=[];catalog=db.catalog??=defaultCatalog();
  profiles=db.profiles??=clone(presets);db.series??=[];tasks=db.tasks??=[];
  cfg=db.cfg={...defaults,...(db.dark?{theme:'dark'}:{}),...(db.large?{scale:18}:{}),...db.cfg};
  if(cfg.nav.includes('week'))cfg.nav=cfg.nav.map(k=>k==='week'?'library':k);
  if(!cfg.giok){cfg.blocks=['hero','timer',...cfg.blocks.filter(k=>!['inbox','hero','timer','reading','summary','todo'].includes(k)),'reading','summary','todo'];cfg.giok=true}
  for(const t of tasks){
    if(!t.urls)t.urls=t.url?[{url:t.url,label:''}]:[];
    t.rules??={...clone(basic),a:t.alarm===false?[]:[60,15]}; t.profile??='base';
    t.priority??='normal';t.checks??=[];t.history??=[];t.due??='';t.group??='';t.type??='';
    if(t.group&&!groupBy(t.group)){let g=catalog.find(g=>g.name===t.group);if(g){t.group=g.id;t.type=g.types.find(k=>k.name===t.type)?.id||''}}
  }
}
load(Device.load());
function persist(){
  const saved=Device.save(baseline,JSON.stringify(db));
  if(!saved||saved==='STALE'){
    load(Device.load());render();notify(saved?'Data telah berubah. Periksa kembali sebelum menyimpan.':'Gagal menyimpan. Periksa izin dan ruang penyimpanan.');return false;
  }
  load(saved);queueSync();scheduleSync();return true;
}
function notify(text,undo=false){
  clearTimeout(timer);let n=toast;
  if(dlg.open){n=$('inlineNote');if(!n){n=document.createElement('div');n.id='inlineNote';n.className='inlineNote';sheet.prepend(n)}}
  n.innerHTML=safe(text)+(undo?' '+btn('Urungkan','undo',''):'');
  if(n!==toast)dlg.scrollTop=0;
  timer=setTimeout(()=>{if(n===toast)n.innerHTML='';else n.remove()},6500);
}
function openSheet(html,keep=false){
  if($('pdfSheet'))leavePDF();
  const pos=keep?dlg.scrollTop:0;toast.innerHTML='';sheet.innerHTML=html;
  if(!dlg.open)dlg.showModal();dlg.scrollTop=pos;
}
function closeSheet(){if($('pdfSheet'))leavePDF();dlg.close();draft=null;formMsg='';sheet.innerHTML='';queueSync()}
function route(t){if(t==='library')driveView='';if(t==='library'){libFolder='';libSearch='';libMode='home'}tab=t;focusDay=TODAY;month=TODAY.slice(0,7);if(dlg.open)closeSheet();render();window.scrollTo(0,0)}
function groupText(t){return groupBy(t.group)?.name||'Umum'}
function kind(t){return groupBy(t.group)?.types.find(x=>x.id===t.type)}
function profile(id){return profiles.find(p=>p.id===id)||profiles[0]}
function rules(p){const {name,id,...other}=clone(p);return other}
function chooseProfile(t){return profile(kind(t)?.profile||groupBy(t.group)?.profile||cfg.profile)}
function repairDraft(){
  const old=find(draft.id),g=groupBy(draft.group);
  if(!g||g.removed&&old?.group!==g.id)draft.group='';
  if(!kind(draft)||kind(draft).removed&&old?.type!==draft.type)draft.type='';
}
function log(t,text){(t.history??=[]).push({text,when:new Date(wallClock()).toISOString().slice(0,16)})}
function input(id,label,value='',type='text',more=''){
  return '<label><span class="labels">'+label+'</span><input class="field" id="'+id+'" name="'+id+'" type="'+type+'" value="'+safe(value)+'" '+more+'></label>'
}
function choices(options,active){return Object.entries(options).map(([v,label])=>'<option value="'+safe(v)+'" '+(String(active)===v?'selected':'')+'>'+safe(label)+'</option>').join('')}
function select(id,label,options,active){
  return '<label><span class="labels">'+label+'</span><select name="'+id+'" class="field" id="'+id+'">'+choices(options,active)+'</select></label>'
}
function toggle(id,label,on){return '<label class="settingsRow"><b>'+label+'</b><input class="switch" type="checkbox" name="'+id+'" id="'+id+'" '+(on?'checked':'')+'></label>'}
function policyField(t){return select('policy','Profil pengingat',{'':'Ikuti bawaan',...profileOptions()},t?.profile||'')}
function extraField(k){return input('columns','Kolom tambahan, pisahkan dengan koma',k?.fields||'','text','maxlength="180" placeholder="Contoh: Dosen, Mata kuliah"')}
function profileOptions(){return Object.fromEntries(profiles.map(x=>[x.id,x.name]))}
function val(id){return $(id)?.value||''}
function chip(label,act,value,on=false){return btn(safe(label),act,'chip','data-val="'+safe(value)+'" aria-pressed="'+on+'"')}
function taskBtn(t,label,act,cl='secondary'){return btn(label,act,cl,'data-id="'+safe(t.id)+'"')}
function hint(s){return '<p class="hint">'+s+'</p>'}
function pair(a,b){return '<div class="cols2">'+a+b+'</div>'}
function section(title,body,open=false,id=''){return '<details id="'+id+'" '+(open?'open':'')+'><summary>'+title+'</summary><div class="stack">'+body+'</div></details>'}
function submit(label){return '<button type="submit" class="primary">'+label+'</button>'}
function shortDue(t){return t.due?(t.due.startsWith(TODAY)?'Hari ini':sdate(t.due))+' · '+time(t.due):'Tanpa jadwal'}
function overdue(t){return !t.done&&!t.cancel&&!!t.due&&instant(t.due)<Math.floor(NOW/M)*M}
function active(){return tasks.filter(t=>!t.done&&!t.cancel&&t.due&&!overdue(t)).sort((a,b)=>a.due.localeCompare(b.due))}
function remain(t){let delta=instant(t.due)-NOW,n=Math.ceil(Math.abs(delta)/M);
  if(!n||delta<0&&!overdue(t))return 'Tenggat sekarang';
  let d=Math.floor(n/1440),h=Math.floor(n%1440/60),m=n%60;
  const text=d?d+' hari'+(h?' '+h+' jam':''):h?h+' jam'+(m?' '+m+' menit':''):m+' menit';return delta<0?'Terlambat '+text:text+' lagi'}
function preview(t){
  if(!t.due)return [];
  try{return JSON.parse(Device.preview(JSON.stringify(t),JSON.stringify(cfg)))||[]}catch(e){return []}
}
function dateLabel(d){return fmt(dateOf(d),{weekday:'long',day:'numeric',month:'long'})}
function parseOffsets(raw,allowZero=false){
  if(!raw.trim())return [];
  const list=raw.split(/[,;\s]+/).filter(Boolean).map(Number);
  if(list.some(n=>!Number.isInteger(n)||n<(allowZero?0:1)||n>525600))throw Error('Isi menit antara 1 dan 525600. Pisahkan dengan koma.');
  return [...new Set(list)].sort((a,b)=>b-a);
}
