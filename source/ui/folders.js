// Local folders are distinct from planner categories. Overrides never edit an agenda.
const folderIcons={Folder:'Folder',Upload:'Kiriman',BookOpen:'Buku',Library:'Perpustakaan',CalendarDays:'Kalender',UsersRound:'Kelompok',File:'Dokumen',Star:'Bintang'};
const folderTint=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:readAccent();
function folderBadge(f){
 const tint=folderTint(f.tint);
 return '<span class="folderIcon" style="color:'+tint+';background:'+tint+'20">'+ic(Object.hasOwn(folderIcons,f.symbol)?f.symbol:'Folder')+'</span>'
}
function folderFields(f){
 return input('editFolderName','Nama folder',f.name,'text','required maxlength="75"')+
  '<div class="folderCustomize">'+input('editFolderTint','Warna',folderTint(f.tint),'color')+select('editFolderIcon','Ikon',folderIcons,f.symbol||'Folder')+'</div>'+
  input('editFolderNote','Deskripsi',f.note||'','text','maxlength="180" placeholder="Mata kuliah, dosen, atau angkatan"')
}
function folderValues(){return {name:val('editFolderName').trim(),tint:folderTint(val('editFolderTint')),symbol:val('editFolderIcon'),note:val('editFolderNote').trim()}}
function below(id,ancestor){
 const seen=new Set();
 while(id){
  if(id===ancestor||seen.has(id))return true;
  seen.add(id);id=parentFolder(id)
 }
 return false
}
function localMenu(id){
 const f=folder(id);if(!f)return;
 openSheet(sheetTitle(f.name)+(f.note?hint(safe(f.note)):'')+
  (f.isGroup?hint('Perubahan folder ini tidak mengubah kelompok agenda.'):'')+
  menuRow('Pencil','Sesuaikan folder','Nama, warna, ikon dan deskripsi','localEdit',id)+
  menuRow('Folder','Pindahkan folder',pathOf(f.parent)||'Library','localMove',id)+
  menuRow('Cloud','Salin ke Drive','Sertakan subfolder dan file lokal','sendFolder',id)+
  menuRow('BoxBin',f.isGroup?'Sembunyikan dari Library':'Hapus folder','Isi dipindahkan ke folder induk','localDrop',id))
}
function storeFolder(id,changes){
 const f=folder(id);if(!f)return;
 const target={...f,...changes};
 if(below(target.parent,id)||target.parent&&!folder(target.parent))return notify('Tujuan tidak valid.');
 if(!target.name)return notify('Isi nama folder.');
 if(folders().some(x=>x.id!==id&&x.parent===target.parent&&x.name.toLowerCase()===target.name.toLowerCase()))return notify('Nama sudah dipakai di tujuan.');
 if(f.isGroup){
  cfg.folderStyles??={};
  cfg.folderStyles[id]={...cfg.folderStyles[id],...changes}
 }else Object.assign(f,changes);
 if(persist())goFolder(target.parent)
}
function removeFolder(id){
 const f=folder(id);if(!f)return;
 const parent=f.parent||'';
 const children=folders().filter(x=>x.parent===id),docs=allDocs().filter(x=>x.folder===id);
 if(children.some(x=>folders().some(y=>y.parent===parent&&x.name.toLowerCase()===y.name.toLowerCase()&&y.id!==id)))return notify('Ubah nama subfolder yang sama dengan folder di tujuan.');
 cfg.folderStyles??={};
 for(const x of children){
  if(x.isGroup)cfg.folderStyles[x.id]={...cfg.folderStyles[x.id],parent};
  else x.parent=parent
 }
 for(const d of docs)d.folder=parent;
 const old=clone(f);
 if(f.isGroup)cfg.folderStyles[id]={...cfg.folderStyles[id],hidden:true};
 else db.folders=db.folders.filter(x=>x.id!==id);
 (cfg.removedFolders??=[]).push({old,children:children.map(x=>x.id),docs:docs.map(x=>x.id),time:Date.now()});
 if(persist())goFolder(parent)
}
function folderBin(){
 return (cfg.removedFolders||[]).map((r,i)=>'<div class="between block"><strong class="grow">'+safe(r.old.name)+'</strong>'+btn('Pulihkan','restoreFolder','link',valAttr(i))+'</div>').join('')
}
function restoreFolder(index){
 const r=cfg.removedFolders?.[+index];if(!r)return;
 const f=r.old,p=folder(f.parent)?f.parent:'';
 if(folder(f.id)||folders().some(x=>x.parent===p&&x.name.toLowerCase()===f.name.toLowerCase()))return notify('Nama atau ID folder sudah dipakai.');
 if(f.isGroup){
  if(!groupBy(f.id))return notify('Kelompok agenda tidak lagi tersedia.');
  cfg.folderStyles[f.id]={...cfg.folderStyles[f.id],hidden:false,parent:p}
 }else db.folders.push({...f,parent:p});
 for(const x of r.children){
  const child=folder(x);
  if(child?.parent!==p||below(p,x))continue;
  if(child.isGroup)cfg.folderStyles[x]={...cfg.folderStyles[x],parent:f.id};
  else child.parent=f.id
 }
 for(const x of r.docs)if(doc(x)?.folder===p)doc(x).folder=f.id;
 cfg.removedFolders.splice(+index,1);
 if(persist())goFolder(p)
}
Object.assign(deskActions,{
 localMenu,localEdit:id=>openSheet(sheetTitle('Sesuaikan folder')+folderFields(folder(id))+btn('Simpan','saveFolder','primary',valAttr(id))),
 saveFolder:id=>storeFolder(id,folderValues()),
 localMove:id=>openSheet(sheetTitle('Pindahkan folder')+select('targetParent','Tujuan',{'':'Library',...Object.fromEntries(folders().filter(x=>!below(x.id,id)).map(x=>[x.id,pathOf(x.id)]))},parentFolder(id))+btn('Pindahkan','saveParent','primary',valAttr(id))),
 saveParent:id=>storeFolder(id,{parent:val('targetParent')}),
 localDrop:id=>openSheet(sheetTitle('Keluarkan folder?')+hint('Semua file dan subfolder langsung dipindahkan satu tingkat ke atas. Agenda tetap utuh. Folder bisa dipulihkan dari Sampah.')+btn('Lanjutkan','removeFolder','primary',valAttr(id))+btn('Batal','close')),
 removeFolder,restoreFolder,
 renameFile:id=>openSheet(sheetTitle('Ubah nama berkas')+input('newFileName','Nama berkas',doc(id).name,'text','maxlength="180"')+btn('Simpan','saveFileName','primary',valAttr(id))),
 saveFileName:id=>{
  const n=val('newFileName').trim();if(!n)return notify('Isi nama berkas.');
  doc(id).name=n;for(const t of [...tasks,...db.series.map(s=>s.seed)])for(const f of t.files||[])if(f.id===id)f.name=n;
  if(persist()){closeSheet();render()}
 }
});
