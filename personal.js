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
 const deep=themeInk(c),soft=mode?mix(0,.69):mix(255,.89),glow=mode?mix(255,.67):deep;
 const tint=(value,r)=>'rgb('+deep.slice(1).match(/../g).map(x=>Math.round(parseInt(x,16)*(1-r)+value*r)).join(',')+')';
 const palette={bar:mode?mix(255,.69):deep,blue:glow,btn:mode?'#111814':'#fff',text:mode?'#f4f6f7':mix(0,.63),ink:mode?'#fff':mix(0,.65),
  bg:mode?mix(0,.89):mix(255,.954),card:mode?mix(0,.78):mix(255,.993),nav:mode?mix(0,.78):'#fff',
  soft:mode?'#d2dedb':'#515b61',alt:mode?'#ffffff12':mix(255,.928),ice:mode?'#ffffff23':mix(255,.84),
  line:mode?'#ffffff2d':mix(255,.802),fill:'linear-gradient(108deg,'+tint(0,.19)+' 0%,'+deep+' 61%,'+tint(255,.37)+' 110%)',
  button:mix(255,.88),buttontxt:mix(0,.73),dateTop:mix(255,.75),dateTopText:mix(0,.73),dateInk:mix(0,.76)};
 paintBrand(c);
 for(const [key,val] of Object.entries(palette))root.style.setProperty('--'+key,val)
}
let accentChosen=readAccent();
function pickAccent(c){
 accentChosen=c;setAccent(c);
 $('accentHex').textContent=c.toUpperCase();$('accentPicker').value=c;
 sheet.querySelectorAll('[data-act=pickAccent]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.val===c)))
}
function palettePanel(){
 openSheet(managerHeading('Warna aplikasi','settings')+
 '<div class="previewBrand">'+logo()+'<div><strong>MaMinders</strong><small>Manage &amp; Reminders</small></div></div>'+
 '<div class="swatchList">'+Object.entries(accents).map(([name,c])=>btn('<span style="background:'+c+'"></span>'+name,'pickAccent','swatch',valAttr(c))).join('')+'</div>'+
 '<label class="chooseOwn">Warna sendiri <b id="accentHex"></b><input type="color" id="accentPicker"></label>'+
 hint('Berlaku di perangkat ini. Warna terang disesuaikan agar tulisan mudah dibaca.'+(nativeMode?' Ikon layar utama mengikuti palet terdekat.':''))+
 btn('Simpan warna','keepAccent','primary')+btn('Batal','settings','link'));
 pickAccent(readAccent());$('accentPicker').oninput=e=>pickAccent(e.target.value)
}
dlg.addEventListener('close',()=>setAccent(readAccent()));
Object.assign(deskActions,{palettePanel,pickAccent,keepAccent:()=>{
 try{localStorage.setItem(accentKey,accentChosen);
 const changed=!nativeMode||!Device.setBrand||Device.setBrand(accentChosen);
 closeSheet();render();notify(changed?'Warna disimpan untuk perangkat ini.':'Tema disimpan, ikon layar utama belum berubah.')}
 catch{notify('Izinkan penyimpanan di browser.')}
},wideUnit:k=>{
 if(arrangement.widths.has(k))arrangement.widths.delete(k);else arrangement.widths.add(k);
 paintRows();
}});
window.addEventListener('storage',e=>{if(e.key===accentKey)setAccent(readAccent())});
