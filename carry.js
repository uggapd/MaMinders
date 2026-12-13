// One pointer stream for the layout tray and the Library.
let moving=null;
function libraryRow(f){
 const able=!isDisconnected();
 return '<div class="docRow movable" '+(able?'data-file-key="'+safe(f.id)+'"':'')+'>'+
 (able?miniIcon('Grip','Pindahkan '+f.name,'moveDoc',f.id,'docGrip'):'')+
 btn(fileIcon(f)+'<span class="grow"><strong>'+safe(f.name)+'</strong><small>'+safe(fileInfo(f))+'</small></span>','readDoc','docButton',valAttr(f.id))+
 btn(ic('More'),'fileOptions','iconbtn dots',valAttr(f.id)+' aria-label="Opsi '+safe(f.name)+'"')+'</div>'
}
function crumbPath(){
 const ids=[],seen=new Set();let id=libFolder;
 while(id&&folder(id)&&!seen.has(id)){ids.unshift(id);seen.add(id);id=parentFolder(id)}
 return '<div class="path">'+['',...ids].map(id=>btn(safe(id?folder(id).name:'Library'),'folder','stepCrumb',valAttr(id)+' data-dest="'+safe(id)+'"')).join(ic('ChevronRight'))+'</div>'
}
function transferDoc(id,target,revert=false){
 const f=doc(id);if(!f||!f.library||isDisconnected()||(target&&!folder(target)))return notify('Folder tidak tersedia.');
 const prev=f.folder||'',name=folder(target)?.name||'Library';
 if(prev===target)return notify('Berkas sudah ada di '+name+'.');
 f.folder=target;
 if(!persist())return;
 updatePinnedPage(doc(id));render();
 if(revert)notify('Berkas kembali ke '+name+'.');
 else undoNotice('Dipindah ke '+name+'.',()=>transferDoc(id,prev,true));
}
function makeTray(){
 const options=driveView?gdDirs().map(f=>({id:f.id,label:gdPath(f).map(x=>x.name).join(' / ')})):folders().map(f=>({id:f.id,label:pathOf(f.id)}));
 const tray=document.createElement('div');tray.id='carryTray';
 tray.innerHTML='<div class="trayHead"><div data-dest="">'+ic('Library')+(driveView==='space'?'Drive Akademik Ugga':driveView?'Drive Saya':'Library')+'</div><div class="trayPeek">'+ic('Folder')+'Semua folder'+ic('Up')+'</div></div>'+
 '<div id="allDest">'+options.map(f=>'<div data-dest="'+safe(f.id)+'">'+ic('Folder')+'<span>'+safe(f.label)+'</span></div>').join('')+'</div>';
 document.body.append(tray);
}
function setCarryTarget(to){
 if(to===moving.to)return;
 moving.to?.classList.remove('landHere');
 moving.to=to;
 to?.classList.add('landHere');
}
function highlightFileTarget(d){
 const el=document.elementFromPoint(d.x,d.y);
 if(el?.closest('.trayPeek')&&!d.peek){
  d.peek=setTimeout(()=>{if(moving===d)$('carryTray')?.classList.add('expanded')},320);
 }else if(!el?.closest('.trayPeek')){clearTimeout(d.peek);d.peek=null}
 if(!el?.closest('#carryTray'))$('carryTray')?.classList.remove('expanded');
 setCarryTarget(el?.closest('[data-dest]'));
}
function sortAtPointer(d){
 const parent=$('organize');
 if(!parent)return;
 const peers=[...parent.querySelectorAll('.orderItem:not(.picked):not(.pinnedItem)')];
 const next=peers.find(el=>{const b=el.getBoundingClientRect();return d.y<b.top+b.height*.5});
 if(next!==d.node.nextElementSibling)parent.insertBefore(d.node,next||null);
}
function trackGhost(d){
 const box=d.ghost.getBoundingClientRect();
 let x=Math.min(innerWidth-box.width-7,Math.max(7,d.x-(d.sort?d.grab:box.width/2)));
 let y=Math.max(3,Math.min(innerHeight-box.height-4,d.y-(d.sort?box.height/2:box.height+14)));
 d.ghost.style.transform='translate3d('+x+'px,'+y+'px,0) rotate('+(d.sort?-1:-3)+'deg)';
 if(d.sort)sortAtPointer(d);else highlightFileTarget(d);
}
function scrollEdges(d){
 if(moving!==d||!d.active)return;
 const dest=$('allDest');
 const list=d.sort?dlg:dest?.contains(document.elementFromPoint(d.x,d.y))?dest:document.scrollingElement;
 const box=list===document.scrollingElement?{top:0,bottom:innerHeight-64}:list.getBoundingClientRect();
 const min=box.top+(d.sort?58:42),max=box.bottom-(d.sort?80:44);
 const delta=d.y<min?-Math.min(14,(min-d.y)/4):d.y>max?Math.min(14,(d.y-max)/4):0;
 if(delta&&(!d.sort&&!$('carryTray')?.matches('.expanded')||d.sort||list===dest)){
  const before=list.scrollTop;list.scrollTop+=Math.round(delta);
  if(before!==list.scrollTop)trackGhost(d);
 }
 d.raf=requestAnimationFrame(()=>scrollEdges(d))
}
function beginMove(d){
 if(moving!==d||d.active||!d.node.isConnected)return;
 d.active=true;
 const ghost=document.createElement('div');d.ghost=ghost;
 const box=d.node.getBoundingClientRect();d.grab=d.startX-box.left;
 if(d.sort){
  ghost.className='dragGhost orderItem';ghost.style.width=box.width+'px';ghost.innerHTML=d.node.innerHTML;
  dlg.append(ghost);
 }else{
  const k=d.node.dataset.batch;
  const file=driveView?gdBy(d.id):k[0]==='d'?folder(d.id):doc(d.id);
  if(!file)return stopMove(false);
  d.clip=batchBuffer(true,pickedKeys.has(k)?[...pickedKeys]:[k]);
  ghost.className='dragGhost fileGhost';ghost.innerHTML=(k[0]==='d'?ic('Folder'):fileIcon(file))+'<strong>'+(d.clip.keys.length>1?d.clip.keys.length+' item':safe(file.name))+'</strong>';
  document.body.append(ghost);makeTray();toast.innerHTML='';
 }
 d.node.classList.add('picked');root.classList.add('dragOn');
 try{(d.sort?dlg:app).setPointerCapture(d.pointer)}catch{}
 trackGhost(d);scrollEdges(d)
}
function stopMove(accept){
 const d=moving;if(!d)return;
 clearTimeout(d.hold);clearTimeout(d.peek);cancelAnimationFrame(d.raf);moving=null;
 if(!d.active)return;
 try{(d.sort?dlg:app).releasePointerCapture(d.pointer)}catch{}
 const dest=d.to?.dataset.dest;
 d.to?.classList.remove('landHere');d.node.classList.remove('picked');
 d.ghost?.remove();$('carryTray')?.remove();root.classList.remove('dragOn');
 const skip=e=>{e.stopImmediatePropagation();e.preventDefault();window.removeEventListener('click',skip,true)};
 window.addEventListener('click',skip,true);
 setTimeout(()=>window.removeEventListener('click',skip,true),75);
 if(d.sort){
  if(accept&&$('organize')){orderUpdate();d.node.classList.add('justMoved');setTimeout(()=>d.node.classList.remove('justMoved'),550)}
  else if($('organize'))paintRows();
 }else if(accept&&d.clip){
  if(Math.hypot(d.x-d.startX,d.y-d.startY)<9)batchToggle(d.node.dataset.batch);
  else if(dest!==undefined)batchStart(d.clip,dest)
 }
}
document.addEventListener('pointerdown',e=>{
 if(moving||e.button!==0||!e.isPrimary)return;
 const row=e.target.closest('[data-sort]'),file=e.target.closest('[data-batch]');
 if(!row&&!file)return;
 if(row&&(row.classList.contains('pinnedItem')||e.target.closest('.toggleEye')))return;
 if(file&&(e.target.closest('.dots')||!batchActive()))return;
 const node=row||file,grip=e.target.closest('.docGrip,[data-handle]');
 const d=moving={node,id:node.dataset.batch?.slice(1)||node.dataset.val,sort:!!row,active:false,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,pointer:e.pointerId,needsHold:e.pointerType==='touch'&&!grip};
 if(d.needsHold||file&&!grip)d.hold=setTimeout(()=>beginMove(d),360);
});
document.addEventListener('pointermove',e=>{
 const d=moving;if(!d||e.pointerId!==d.pointer)return;
 d.x=e.clientX;d.y=e.clientY;
 if(!d.active){
  if(Math.hypot(d.x-d.startX,d.y-d.startY)<5)return;
  if(d.needsHold)return stopMove(false);
  beginMove(d);
 }
 if(d.active){if(e.cancelable)e.preventDefault();trackGhost(d)}
},{passive:false});
document.addEventListener('touchmove',e=>{if(moving?.active&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('pointerup',e=>{if(moving?.pointer===e.pointerId){if(moving.active&&(e.clientX<0||e.clientY<0||e.clientX>=innerWidth||e.clientY>=innerHeight))stopMove(false);else stopMove(true)}},true);
document.addEventListener('pointercancel',e=>{if(moving?.pointer===e.pointerId)stopMove(false)});
document.addEventListener('contextmenu',e=>{if(moving||e.target.closest('[data-batch],[data-sort]'))e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&moving?.active){e.preventDefault();stopMove(false)}});
window.addEventListener('blur',()=>stopMove(false));
document.addEventListener('dragstart',e=>{if(moving)e.preventDefault()});
let outsideDrop=null;
function outsideHover(el){outsideDrop?.classList.remove('landHere');outsideDrop=el;el?.classList.add('landHere')}
app.addEventListener('dragover',e=>{
 if(!e.dataTransfer.types.includes('Files'))return;
 e.preventDefault();if(tab!=='library'||isDisconnected()||dlg.open)return;
 outsideHover(e.target.closest('[data-dest]'));e.dataTransfer.dropEffect='copy';
});
app.addEventListener('dragleave',e=>{if(!app.contains(e.relatedTarget))outsideHover(null)});
app.addEventListener('drop',e=>{
 if(!e.dataTransfer.types.includes('Files'))return;e.preventDefault();outsideHover(null);
 if(tab!=='library'||isDisconnected()||dlg.open||!e.dataTransfer.files.length)return;
 if(driveView){
  const dest=e.target.closest('[data-dest]')?.dataset.dest??gdHere;
  if(!batchActive()||!dest&&driveView==='space'||dest&&!gdWritable(gdBy(dest)))return notify('Buka folder Drive yang bisa menerima berkas.');
  deskActions.gdUpload(dest);
  $('gdFiles').files=e.dataTransfer.files;
  $('gdFiles').dataset.to=dest;

  return
 }
 const target=e.target.closest('[data-dest]')?.dataset.dest??libFolder;
 uploadPanel();$('folderTarget').value=target;chooseFiles([...e.dataTransfer.files]);
});
