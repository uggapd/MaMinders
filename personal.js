// Appearance is local to a browser and never enters the shared data document.
const accents={'Giok':'#28664d','Samudra':'#16627f','Nila':'#5152a3','Anggrek':'#8e477b','Terakota':'#a14630','Kopi':'#745239'};
const accentKey='maminders-accent';
function readAccent(){
 try{const c=localStorage.getItem(accentKey);if(/^#[0-9a-f]{6}$/i.test(c))return c.toLowerCase()}catch{}
 return accents.Giok
}
function setAccent(c){
 if(!/^#[0-9a-f]{6}$/i.test(c))return;
 const mode=root.classList.contains('dark');
 const rgb=c.slice(1).match(/../g).map(x=>parseInt(x,16));
 const mix=(t,r)=>'rgb('+rgb.map(x=>Math.round(x*(1-r)+t*r)).join(',')+')';
 const luma=a=>a.reduce((s,x,i)=>s+[.2126,.7152,.0722][i]*Math.pow((x/255+.055)/1.055,2.4),0);
 let level=0;
 while(luma(rgb.map(x=>x*(1-level)))>.165)level+=.025;
 const deep=mix(0,level),soft=mode?mix(0,.69):mix(255,.89),glow=mode?mix(255,.67):deep;
 const palette={bar:mode?mix(255,.69):deep,blue:glow,btn:mode?'#111814':'#fff',text:mode?'#f4f6f7':mix(0,.63),ink:mode?'#fff':mix(0,.65),
  bg:mode?mix(0,.89):mix(255,.954),card:mode?mix(0,.78):mix(255,.993),nav:mode?mix(0,.78):'#fff',
  soft:mode?'#d2dedb':'#515b61',alt:mode?'#ffffff12':mix(255,.928),ice:mode?'#ffffff23':mix(255,.84),
  line:mode?'#ffffff2d':mix(255,.802),fill:'linear-gradient(108deg,'+mix(0,Math.min(.9,level+.19))+' 0%,'+deep+' 61%,'+mix(255,.37)+' 110%)',
  button:mix(255,.88),buttontxt:mix(0,.73),dateTop:mix(255,.75),dateTopText:mix(0,.73),dateInk:mix(0,.76)};
 for(const [key,val] of Object.entries(palette))root.style.setProperty('--'+key,val)
}
let accentChosen=readAccent();
function pickAccent(c){
 accentChosen=c;setAccent(c);
 $('accentHex').textContent=c.toUpperCase();$('accentPicker').value=c;
 sheet.querySelectorAll('[data-act=pickAccent]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.val===c)))
}
function palettePanel(){
 openSheet(sheetTitle('Warna aplikasi')+
 '<div class="swatchList">'+Object.entries(accents).map(([name,c])=>btn('<span style="background:'+c+'"></span>'+name,'pickAccent','swatch',valAttr(c))).join('')+'</div>'+
 '<label class="chooseOwn">Warna sendiri <b id="accentHex"></b><input type="color" id="accentPicker"></label>'+
 hint('Tema dan susunan beranda berlaku di perangkat ini. Warna yang terlalu terang disesuaikan agar tulisan tetap terbaca.')+
 btn('Simpan warna','keepAccent','primary')+btn('Batal','close','link'));
 pickAccent(readAccent());$('accentPicker').oninput=e=>pickAccent(e.target.value)
}
dlg.addEventListener('close',()=>setAccent(readAccent()));
Object.assign(deskActions,{palettePanel,pickAccent,keepAccent:()=>{
 try{localStorage.setItem(accentKey,accentChosen);closeSheet();render();notify('Warna disimpan untuk perangkat ini.')}
 catch{notify('Izinkan penyimpanan di browser.')}
},wideUnit:k=>{
 if(arrangement.widths.has(k))arrangement.widths.delete(k);else arrangement.widths.add(k);
 paintRows();
}});
window.addEventListener('storage',e=>{if(e.key===accentKey)setAccent(readAccent())});
