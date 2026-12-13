let pdfAPI,pdfPage=1,pdfSource=null,readJob=0,pdfId='',drawing=false,liveImage='';
function leavePDF(){
 readJob++;if(liveImage)URL.revokeObjectURL(liveImage);liveImage='';
 pdfSource?.destroy().catch(()=>{});pdfSource=null;pdfId='';drawing=false;
}
async function pdfLibrary(){
 if(pdfAPI)return pdfAPI;
 if(!Promise.withResolvers)Promise.withResolvers=function(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject}};
 const moduleURL=src=>URL.createObjectURL(new Blob([Uint8Array.from(atob(src),c=>c.charCodeAt(0))],{type:'text/javascript'}));
 const worker=moduleURL(workerCode),lib=moduleURL(pdfCode);
 try{
  globalThis.pdfjsWorker=await import(worker);
  pdfAPI=await import(lib);pdfAPI.GlobalWorkerOptions.workerSrc=worker;
  return pdfAPI;
 }finally{URL.revokeObjectURL(lib)}
}
async function readDoc(id,origin=''){
 if(isDisconnected()&&!isPinned(id))return notify('Berkas ini belum disimpan offline di '+deviceName+'.');
 const f=doc(id),blob=await fileBytes(id);if(!f||!blob)return;
 openedFrom=origin;
 f.last=Math.max(0,...allDocs().map(x=>x.last||0))+1;
 persist();render();
 const pdf=extension(f)==='PDF'||blob.type==='application/pdf';
 const ctrls='<div class="pdfControls">'+icoBtn('ChevronLeft','Halaman sebelumnya','pageBack','close')+'<div>Hal. <input type="number" min="1" id="pageNo" aria-label="Nomor halaman" inputmode="numeric" value="'+(f.page||1)+'"> / <span id="totalPages">…</span></div>'+icoBtn('ChevronRight','Halaman selanjutnya','pageNext','close')+btn('±','zoom','close','aria-label="Perbesar atau perkecil"')+'</div>';
 openSheet(managerHeading(f.name,'backDoc')+'<div id="pdfSheet"><div id="paperBody" class="paperBody"><p class="hint">Membuka berkas…</p></div>'+
 (pdf?ctrls:'')+'</div><div class="actions readerFoot">'+btn(ic('CalendarDays')+' Jadwalkan belajar','study','primary',valAttr(id))+btn(ic('Download'),'download','secondary',valAttr(id)+' aria-label="Unduh berkas"')+'</div>');
 const token=++readJob;pdfId=id;
 if(!pdf){
   if(/^image\/(jpeg|png|webp|gif|avif)$/.test(blob.type)){liveImage=URL.createObjectURL(blob);$('paperBody').innerHTML='<img alt="'+safe(f.name)+'" src="'+liveImage+'">'}
   else $('paperBody').innerHTML='<div class="fileFallback">'+fileIcon(f)+hint('Unduh salinan untuk membukanya di aplikasi yang sesuai.')+'</div>';
   return;
 }
 try{
  const api=await pdfLibrary();if(token!==readJob)return;
  const data=new Uint8Array(await blob.arrayBuffer());if(token!==readJob)return;
  const source=await api.getDocument({data,isEvalSupported:false,useSystemFonts:true,disableFontFace:false,stopAtErrors:false,disableAutoFetch:true,disableStream:true}).promise;
  if(token!==readJob){source.destroy();return}
  pdfSource=source;$('totalPages').textContent=source.numPages;$('pageNo').max=source.numPages;
  $('pageNo').onchange=e=>showPage(+e.target.value);
  $('pageNo').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
  await showPage(f.page||1);
 }catch(e){
  if(token!==readJob)return;
  console.warn('pdf',e.message);$('paperBody').innerHTML=hint('PDF tidak bisa ditampilkan di sini. Unduh untuk membacanya langsung di perangkat.');
  sheet.querySelector('.pdfControls').hidden=true;
 }
}
async function showPage(n){
 if(!pdfSource||drawing)return;
 const token=readJob;drawing=true;
 try{
  const total=pdfSource.numPages;n=Math.max(1,Math.min(Math.floor(n||1),total));
  const page=await pdfSource.getPage(n);if(token!==readJob)return;
  const size=page.getViewport({scale:1}),view=page.getViewport({scale:Math.min(1490/size.width,2400/size.height)});
  const canvas=document.createElement('canvas');canvas.width=view.width;canvas.height=view.height;
  await page.render({canvasContext:canvas.getContext('2d'),viewport:view}).promise;
  if(token!==readJob)return;
  pdfPage=n;$('paperBody').replaceChildren(canvas);$('paperBody').scrollTop=0;
  $('pageNo').value=n;
  sheet.querySelector('[data-act=pageBack]').disabled=n<=1;
  sheet.querySelector('[data-act=pageNext]').disabled=n>=total;
  const f=doc(pdfId);if(f){f.page=n;f.total=total;if(persist()){render();updatePinnedPage(f)}}
 }finally{if(token===readJob)drawing=false}
}
