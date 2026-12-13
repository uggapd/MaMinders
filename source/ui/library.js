Object.assign(icons,{
 Library:'<path d="M4 4v16M8 4v16M12 4v16M16 4l4 16M4 7h4m-4 9h4"/>',
 Paperclip:'<path d="M20.5 11.5 12 20A6 6 0 0 1 3.5 11.5l9-9a4 4 0 0 1 5.7 5.65l-9 9a2 2 0 0 1-2.85-2.8l8.4-8.4"/>',
 Cloud:'<path d="M17.5 18a4.5 4.5 0 1 0-.6-8.96A7 7 0 1 0 4 16.8M9 16l3 3 6-6"/>',
 Folder:'<path d="M2 7V5q0-2 2-2h5l3 3h8q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM2 10h20"/>',
 File:'<path d="M13 2H5v20h14V8zM13 2v6h6M8 12h8m-8 4h6"/>',
 Search:'<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
 Upload:'<path d="M12 15V3m-5 5 5-5 5 5M3 15v4q0 2 2 2h14q2 0 2-2v-4"/>',
 Link:'<path d="M9 15 15 9M11 6l2-2a5 5 0 0 1 7 7l-3 3m-6 6a5 5 0 0 1-7-7l3-3m4 10 2-2"/>',
 Pin:'<path d="M12 22S4 15 4 10a8 8 0 1 1 16 0c0 5-8 12-8 12Z"/><circle cx="12" cy="10" r="3"/>',
 More:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 Arrow:'<path d="M6 18 18 6M7 6h11v11"/>',
 Download:'<path d="M12 3v12M7 10l5 5 5-5M4 17v4h16v-4"/>',
 Check:'<path d="m4 12 5 5L20 6"/>',
 Monitor:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M12 17v4m-5 0h10"/>',
 Phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>'
});
function logo(){
 return '<img class="mark" alt="" src="'+brandSource(readAccent())+'">';
}

let libFolder='',libSearch='',libMode='home',suppressAdd=false;
let deviceName=nativeMode?'HP':'Browser',openedFrom='',lastUpload='',pendingFiles=[];
const customFolders=()=>db.folders||[], allDocs=()=>db.docs||[], doc=id=>allDocs().find(f=>f.id===id);
const folders=()=>[...catalog.filter(g=>!g.removed||allDocs().some(f=>f.folder===g.id)||customFolders().some(f=>f.parent===g.id)).map(g=>({...cfg.folderStyles?.[g.id],id:g.id,name:cfg.folderStyles?.[g.id]?.name||g.name,parent:cfg.folderStyles?.[g.id]?.parent||'',isGroup:true})).filter(f=>!f.hidden),...customFolders()];
const folder=id=>folders().find(f=>f.id===id),parentFolder=id=>folder(id)?.parent||'';
const valAttr=v=>'data-val="'+safe(v)+'"';
function pathOf(id){
 const names=[],seen=new Set();let f=folder(id);
 while(f&&!seen.has(f.id)){seen.add(f.id);names.unshift(f.name);f=folder(f.parent)}
 return names.join(' / ');
}
function groupFor(id){
 const seen=new Set();while(id&&!seen.has(id)){if(groupBy(id))return id;seen.add(id);id=parentFolder(id)}return '';
}
function libraryFiles(){return allDocs().filter(f=>f.library&&(!isDisconnected()||isPinned(f.id)))}
function recentFiles(){return libraryFiles().filter(f=>f.last).sort((a,b)=>b.last-a.last)}
function formatSize(n){return n<1048576?Math.max(1,Math.round(n/1024))+' KB':(n/1048576).toFixed(1)+' MB'}
function extension(f){return (f.name.includes('.')?f.name.split('.').pop():'File').toUpperCase().slice(0,5)}
function fileIcon(f){const x=extension(f);return '<span class="fileIcon '+(x==='PDF'?'pdf':x.startsWith('DOC')?'word':'')+'">'+ic('File')+'<em>'+safe(x)+'</em></span>'}
function fileInfo(f){
 return (isPinned(f.id)?'Offline · ':'')+(f.page?'Hal. '+f.page+(f.total?' dari '+f.total:'')+' · '+(folder(f.folder)?.name||'Library'):(folder(f.folder)?.name||'Library')+' · '+(f.device?'Dari '+f.device:formatSize(f.size)));
}
function docRow(f,action='readDoc',extra='',append=''){
 if(!f)return '';
 return '<div class="docRow">'+btn(fileIcon(f)+'<span class="grow"><strong>'+safe(f.name)+'</strong><small>'+safe(fileInfo(f))+'</small></span>'+(append?'':ic('ChevronRight')),action,'docButton',valAttr(f.id)+' '+extra)+append+'</div>';
}
function caption(s,action=''){return '<div class="caption"><h3>'+safe(s)+'</h3>'+action+'</div>'}
function subButton(label,act,v){return btn(label,act,'link',valAttr(v))}
function resumeCard(f){
 const page=f.page||1,ratio=Math.round(page/(f.total||page)*100);
 if(!f.page)return docRow(f);
 return btn('<span class="bookThumb '+(f.id==='notes'?'purple':'')+'"><i></i><b>PDF</b><s></s></span><span class="grow"><strong>'+safe(f.name)+'</strong><small>Halaman '+page+' dari '+f.total+'</small><span class="readBar"><i style="width:'+ratio+'%"></i></span></span>'+ic('ChevronRight'),'readDoc','resumeCard',valAttr(f.id));
}
function readingCard(){
 let f=recentFiles().find(f=>f.page);
 return f?card('Lanjut membaca',resumeCard(f),''):'';
}
function libraryView(){
 if(driveView)return cloudView();
 return '<div class="intro"><div><h1>Library</h1>'+btn(ic(isDisconnected()?'Phone':'Cloud')+(nativeMode&&cloudKey&&!hosted?' Akun lama · ':' Lokal · ')+deviceName,'account','cloudLink')+'</div>'+(isDisconnected()?btn('Hubungkan','net','primary uploadBtn'):btn(ic('Upload')+' Unggah','upload','primary uploadBtn'))+'</div>'+
 storageTabs()+
 '<label class="searchDoc">'+ic('Search')+'<input id="libSearch" autocomplete="off" type="search" placeholder="Cari berkas, folder, atau kelompok" value="'+safe(libSearch)+'"></label>'+
 (!isDisconnected()?'<div class="shelfFilters">'+chip('Semua','shelf','home',libMode!=='offline')+chip('Offline','shelf','offline',libMode==='offline')+btn('Sampah','openTrash','chip')+'</div>':'')+
 '<div id="libContent">'+libraryContent()+'</div>';
}
function folderCard(f){
 const g=groupBy(f.id),n=libraryFiles().filter(x=>x.folder===f.id).length,m=folders().filter(x=>x.parent===f.id).length;
 const text=[m?m+' folder':'',n?n+' berkas':''].filter(Boolean).join(' · ')||'Kosong';
 return '<div class="folderWrap">'+btn((g&&!f.tint?badge(g):folderBadge(f))+'<span><strong>'+safe(f.name)+'</strong><small>'+safe(f.note||text)+'</small></span>','folder','folderCard',valAttr(f.id)+' data-dest="'+safe(f.id)+'"')+btn(ic('More'),'localMenu','iconbtn folderMenu',valAttr(f.id)+' aria-label="Opsi folder '+safe(f.name)+'"')+'</div>';
}
function libList(files){
 return files.length?files.map(libraryRow).join(''):hint('Belum ada berkas di sini.');
}
function libraryContent(){
 const q=libSearch.trim().toLocaleLowerCase('id');
 const match=s=>s.toLocaleLowerCase('id').includes(q);
 const data=libraryFiles().filter(f=>libMode!=='offline'||isPinned(f.id));
 if(libMode==='offline'||isDisconnected()){
  const local=q?data.filter(f=>match(f.name+' '+pathOf(f.folder))):data;
  return caption('Offline di '+deviceName,'<small>'+local.length+' berkas</small>')+(local.length?libList(local):'<div class="emptyOffline">'+ic('Download')+'<b>'+(q?'Berkas tidak ditemukan':'Belum ada salinan offline')+'</b>'+hint(isDisconnected()?'Buka Semua untuk memilih berkas.':'Tambahkan berkas di Library agar tersedia offline.')+'</div>');
 }
 if(q){
  let found=data.filter(f=>match(f.name+' '+pathOf(f.folder)));
  return caption('Hasil pencarian',subButton('Bersihkan','folder',''))+'<div class="folderGrid">'+folders().filter(f=>match(f.name)).map(folderCard).join('')+'</div>'+(found.length?libList(found):hint('Tidak ada berkas yang cocok.'));
 }
 if(libMode!=='home')return caption(libMode==='recent'?'Terakhir dibuka':'Semua berkas',subButton('Kembali','folder',''))+libList(libMode==='recent'?recentFiles():data);
 const folderTitle=libFolder?crumbPath():'';
 const nested=folders().filter(x=>x.parent===libFolder);
 const folderSection=caption(libFolder?'Subfolder':'Folder',subButton(ic('Plus')+' Folder','newFolder',''))+'<div class="folderGrid">'+nested.map(folderCard).join('')+'</div>';
 const docs=libFolder?data.filter(f=>f.folder===libFolder):data;
 const files=caption(libFolder?'Berkas':'Semua berkas',!libFolder&&data.length>4?subButton('Lihat semua','libMode','all'):'')+(docs.length?'<p class="dragTip">Seret '+ic('Grip')+' ke folder untuk memindahkan berkas.</p>':'')+libList(libFolder?docs:docs.slice(0,4));
 let recent=recentFiles().slice(0,2);
 const reading=libFolder||!recent.length?'':caption('Terakhir dibuka',subButton('Riwayat','libMode','recent'))+'<div class="recentSet">'+recent.map(resumeCard).join('')+'</div>';
 return folderTitle+'<div class="libColumns"><section class="folderPane">'+folderSection+'</section><section class="filesPane">'+files+'</section>'+(reading?'<section class="recentPane">'+reading+'</section>':'')+'</div>';
}
function goFolder(id){
 driveView="";
 if(dlg.open)closeSheet();libSearch='';libMode='home';libFolder=id;tab='library';render();window.scrollTo(0,0)
}
function folderPicker(current=''){
 return select('folderTarget','Simpan di',{'':'Library',...Object.fromEntries(folders().map(f=>[f.id,pathOf(f.id)]))},current);
}
function newFolder(){if(isDisconnected())return notify('Hubungkan kembali sebelum membuat folder.');
 openSheet(sheetTitle('Buat folder')+input('fname','Nama folder','','text','maxlength="75" placeholder="Mis. Semester 5"')+folderPicker(libFolder)+btn('Buat folder','createFolder','primary'));
}
function createFolder(){
 const name=val('fname').trim(),parent=val('folderTarget');
 if(!name)return notify('Isi nama folder.');
 if(folders().some(f=>f.parent===parent&&f.name.toLowerCase()===name.toLowerCase()))return notify('Nama folder sudah digunakan.');
 let id=createId();(db.folders??=[]).push({id,parent,name});if(persist())goFolder(parent)
}
function uploadPanel(attach=false){
 if(isDisconnected())return notify('Hubungkan kembali untuk mengunggah berkas.');
 pendingFiles=[];if(attach)capture();
 openSheet((attach?managerHeading('Tambah lampiran','resumeMaterials'):sheetTitle('Unggah berkas'))+
 '<input id="deviceFiles" type="file" multiple hidden>'+
 '<button id="drop" type="button" data-act="chooseFiles">'+ic('Upload')+'<strong>Pilih berkas dari '+deviceName+'</strong><small>Bisa memilih beberapa berkas sekaligus</small></button><div id="chosen" class="stack tight"></div>'+
 (attach?toggle('toLibrary','Simpan juga di Library',true):'')+folderPicker(attach?draft.group:libFolder)+
 hint('Simpan lokal di perangkat ini, maksimal 64 MB. Untuk akses lintas perangkat, pilih Drive Saya atau gunakan Salin ke Drive.')+
 (!attach&&hosted?btn('Unggah ke Drive Saya','gdDirect','primary','id="gdDirect" disabled')+hint('Disimpan di MaMinders di Drive, mengikuti izin folder itu. Pilihan folder lokal hanya berlaku untuk penyimpanan di perangkat.'):'')+
 btn(attach?'Lampirkan':'Simpan di perangkat','commitFiles',!attach&&hosted?'secondary':'primary','data-val="'+(attach?'attach':'upload')+'" id="commit" disabled'));
 const drop=$('drop');
 drop.ondragover=e=>{e.preventDefault();drop.classList.add('over')};drop.ondragleave=()=>drop.classList.remove('over');
 drop.ondrop=e=>{e.preventDefault();drop.classList.remove('over');chooseFiles([...e.dataTransfer.files])};
 $('deviceFiles').onchange=e=>chooseFiles([...e.target.files]);
 if(attach)$('toLibrary').onchange=()=>$('folderTarget').parentNode.hidden=!$('toLibrary').checked;
}
function chooseFiles(list){
 pendingFiles=list;
 $('chosen').innerHTML=list.map(f=>'<div class="row">'+fileIcon(f)+'<strong class="grow">'+safe(f.name)+'</strong><small>'+formatSize(f.size)+'</small></div>').join('');
 $('commit').disabled=!list.length;if($('gdDirect'))$('gdDirect').disabled=!list.length;
}
async function commitFiles(mode){
 if(!pendingFiles.length)return;
 const attach=mode==='attach',inLib=!attach||$('toLibrary').checked,folder=val('folderTarget'),button=$('commit');
 button.disabled=true;
 try{
  if(pendingFiles.some(f=>!f.size||f.size>64*1024*1024)){button.disabled=false;return notify('Pilih berkas berisi data, maksimal 64 MB per berkas.')}
  const list=pendingFiles.map(f=>({id:createId(),name:f.name,library:inLib,size:f.size,type:f.type||'application/octet-stream',device:deviceName,folder,bytes:f.slice(0,f.size,f.type)}));
  await storeFiles(list);
  if(button!==$('commit'))return discardBytes(list.map(f=>f.id));
  for(const {bytes,...f} of list){
   (db.docs??=[]).unshift(f);if(attach)draft.files.push({id:f.id,name:f.name})
  }
  if(!persist()){button.disabled=false;await discardBytes(list.map(f=>f.id));return}pendingFiles=[];lastUpload=list[0].id;
  if(attach){render();form();return}
  goFolder(folder);notify(list.length+' berkas ditambahkan dari '+deviceName+'.');
 }catch(e){button.disabled=false;notify('Berkas gagal disimpan. Periksa izin dan sisa ruang penyimpanan.')}
}
function fileOptions(id){openedFrom='';
 let f=doc(id);if(!f)return;
 openSheet(sheetTitle(f.name)+hint((pathOf(f.folder)||'Library')+' · '+formatSize(f.size))+
  btn(ic('BookOpen')+' Buka berkas','readDoc','primary',valAttr(id))+
  btn(ic('CalendarDays')+' Jadwalkan belajar','study','secondary',valAttr(id))+
  (nativeMode&&cloudKey&&!hosted?menuRow(isPinned(id)?'Check':'Download',isPinned(id)?'Lepas salinan lokal':'Simpan offline','Penyimpanan akun lama','offlineToggle',id):storageReady&&!isPinned(id)?hint('Berkas tidak ada di perangkat ini. Pulihkan dari cadangan lengkap atau unggah ulang.'):'')+
  menuRow('Pencil','Ubah nama berkas','','renameFile',id)+
  menuRow('Cloud','Salin ke Drive','Buka juga dari perangkat lain','sendFile',id)+
  menuRow('Paperclip','Tambahkan ke agenda','Pilih agenda yang sudah ada','linkTask',id)+
  (isDisconnected()?'':menuRow('Folder','Pindah folder','','moveDoc',id))+menuRow('Download','Unduh ke perangkat','','download',id)+menuRow('BoxBin','Hapus berkas','','deleteFile',id));
}
function moveDoc(id){
 if(tab==='library'&&!dlg.open)openedFrom='';
 const f=doc(id);
 openSheet(sheetTitle(f.library?'Pindah folder':'Simpan ke Library')+hint(safe(f.name))+folderPicker(f.folder)+btn('Simpan','moveDone','primary',valAttr(id)));
}
async function downloadDoc(id){
 const f=doc(id),blob=await fileBytes(id);
 if(f&&blob)await saveBlob(blob,f.name)
}
function linkTask(id){
 const eligible=tasks.filter(t=>!t.cancel&&!t.done);
 openSheet(managerHeading('Pilih agenda','fileOptions',valAttr(id))+hint('Lampirkan '+safe(doc(id).name))+
 eligible.map(t=>menuRow('CalendarDays',t.title,(t.files||[]).some(f=>f.id===id)?'Sudah terlampir':shortDue(t),'attachTask',id+'|'+t.id)).join('')+btn('Buat agenda belajar','study','primary',valAttr(id)));
}
function attachTask(value){
 const [id,key]=value.split('|'),f=doc(id),t=find(key);if(!f||!t)return;
 if(!(t.files??=[]).some(x=>x.id===id)){t.files.push({id,name:f.name});log(t,'Berkas dilampirkan');if(!persist())return;render()}
 detail(find(key));
}
