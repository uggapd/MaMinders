// Same calendar and bell geometry as the Android vector. No fixed green overlay.
function themeInk(value) {
 const hex=/^#[0-9a-f]{6}$/i.test(value||'')?value:'#28664d';
 const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16));
 const lum=arr=>arr.reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*(v<=10?v/3294.6:((v/255+.055)/1.055)**2.4),0);
 let deep=rgb;
 for(let n=1;lum(deep)>.165;n++)deep=rgb.map(v=>Math.round(v*(1-.025*n)));
 return '#'+deep.map(v=>v.toString(16).padStart(2,'0')).join('');
}
function brandSource(colour){
 const c=themeInk(colour);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108" width="108" height="108">'+
 '<rect width="108" height="108" rx="27" fill="'+c+'"/>'+
 '<path fill="white" d="M31 25H77Q86 25 86 34V75L74 87H31Q22 87 22 78V34Q22 25 31 25Z"/>'+
 '<path fill="'+c+'" d="M54 37C45 37 39 44 39 54V61L33 68Q31 72 36 72H72Q77 72 75 68L69 61V54C69 44 63 37 54 37Z M48 75H60Q60 81 54 81Q48 81 48 75Z"/>'+
 '<path fill="white" d="M35 20Q35 16 39 16Q43 16 43 20V30Q43 34 39 34Q35 34 35 30Z M65 20Q65 16 69 16Q73 16 73 20V30Q73 34 69 34Q65 34 65 30Z"/>'+
 '<path fill="'+c+'" fill-opacity=".35" d="M35 20Q35 16 39 16Q43 16 43 20V30Q43 34 39 34Q35 34 35 30Z M65 20Q65 16 69 16Q73 16 73 20V30Q73 34 69 34Q65 34 65 30Z M74 87V78Q74 75 77 75H86Z"/></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
function paintBrand(colour){
 const url=brandSource(colour);
 for(const img of document.querySelectorAll('img.mark'))if(img.getAttribute('src')!==url)img.src=url;
 const icon=document.querySelector('link[rel=icon]');
 if(icon&&icon.getAttribute('href')!==url)icon.href=url;
 const meta=document.querySelector('meta[name=theme-color]');
 if(meta)meta.content=themeInk(colour);
}
