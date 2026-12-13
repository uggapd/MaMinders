const daysToKeep=30*86400000;
function fileInUse(id){return tasks.some(t=>t.files?.some(x=>x.id===id))||db.series.some(s=>s.seed?.files?.some(x=>x.id===id))}
function askDeleteFile(id){
 const f=doc(id);if(!f)return;
 const keep=fileInUse(id);
 openSheet(sheetTitle(keep?'Keluarkan dari Library?':'Pindahkan ke Sampah?')+hint(safe(f.name))+
 hint(keep?'File ini masih dilampirkan pada agenda. Salinan lampiran tetap ada.':'Berkas bisa dipulihkan selama 30 hari di perangkat ini.')+
 btn(keep?'Keluarkan dari Library':'Pindahkan ke Sampah','confirmDeleteFile','primary',valAttr(id))+btn('Batal','close'));
}
function deleteFile(id){
 const f=doc(id);if(!f)return;
 f.library=false;if(!fileInUse(id))f.deletedAt=Date.now();
 if(!persist())return;
 closeSheet();render();notify(f.deletedAt?'Berkas dipindahkan ke Sampah.':'Lampiran agenda tetap ada.')
}
async function emptyExpired(){
 if(dlg.open||moving)return;
 const gone=allDocs().filter(f=>Number.isSafeInteger(f.deletedAt)&&Date.now()-f.deletedAt>=daysToKeep&&!fileInUse(f.id)).map(f=>f.id);
 if(!gone.length)return;
 db.docs=allDocs().filter(f=>!gone.includes(f.id));
 if(persist()){render();await discardBytes(gone).catch(()=>{})}
}
function openTrash(){
 const files=allDocs().filter(f=>!!f.deletedAt);
 openSheet(sheetTitle('Sampah')+hint('Berkas lokal dihapus permanen saat aplikasi dibuka setelah 30 hari.')+
 folderBin()+(files.length?files.map(f=>'<div class="between block"><div class="grow" style="overflow-wrap:anywhere;min-width:0">'+safe(f.name)+hint('Sisa '+Math.max(0,Math.ceil((f.deletedAt+daysToKeep-Date.now())/86400000))+' hari')+'</div>'+btn('Pulihkan','undoTrash','link',valAttr(f.id))+'</div>').join(''):folderBin()?'':hint('Sampah kosong.')))
}
Object.assign(deskActions,{openTrash,undoTrash:id=>{
 const f=doc(id);if(!f)return;
 f.library=true;delete f.deletedAt;
 if(persist()){closeSheet();render();notify('Berkas kembali ke Library.')}
}});
