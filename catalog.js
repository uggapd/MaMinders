let catalogOrigin='settings';
function launchManager() {
  const insideForm=!!document.getElementById('form');
  if (insideForm) capture();
  catalogOrigin=insideForm?'agenda':'settings';
  listGroups();
}
function leaveManager() {
  if (catalogOrigin==='agenda' && draft) {
    repairDraft();
    form();
  } else {
    prefMenu('agenda');
  }
}
function categoryButtons(items,selected,act) {
  return '<div class="chips">'+items.map(item=>btn(
    (act==='group'&&item.id?badge(item,true):'')+safe(item.name)+(item.removed?' (lama)':''),
    act,'chip','data-val="'+safe(item.id)+'" aria-pressed="'+(selected===item.id)+'"'
  )).join('')+'</div>';
}
function pickers() {
  const task=draft.id && find(draft.id);
  const gs=catalog.filter(g=>!g.removed || task?.group===g.id);
  const ks=(groupBy(draft.group)?.types || []).filter(k=>!k.removed || (task?.group===draft.group && task.type===k.id));
  return '<div><div class="between"><span class="labels">Kelompok kegiatan</span>'+btn('Kelola','manage','link')+'</div>'+
    (gs.length?categoryButtons([{id:'',name:'Umum'},...gs],draft.group,'group'):'<p class="hint">Ketuk Kelola untuk menambahkan kelompok pertama.</p>')+
    '</div><div '+(!draft.group?'hidden':'')+'><span class="labels">Jenis kegiatan</span>'+
    (ks.length?categoryButtons([{id:'',name:'Umum'},...ks],draft.type,'kind'):'<p class="hint">Tambahkan jenis kegiatan melalui Kelola.</p>')+'</div>';
}
function managerHeading(name,back,extra='') {
  return '<div class="sheet-head backHead">'+btn(ic('ChevronLeft'),back,'close','aria-label="Kembali" title="Kembali" '+extra)+'<h2 id="dialogtitle">'+safe(name)+'</h2></div>';
}
function returnLink(){return btn(catalogOrigin==='agenda'?'Kembali ke agenda':'Kembali ke pengaturan','leaveManager','link')}
function listGroups() {
  const groups=visible(catalog);
  const cards=groups.map(g=>btn(
    badge(g)+'<span class="grow"><strong>'+safe(g.name)+'</strong><small>'+visible(g.types).length+' jenis kegiatan</small></span>'+ic('ChevronRight'),
    'openGroup','manageRow','data-g="'+safe(g.id)+'"'
  )).join('');
  openSheet(managerHeading('Kelompok kegiatan','leaveManager')+
    (cards?'<div class="manageList">'+cards+'</div>':'<p class="hint">Belum ada kelompok kegiatan.</p>')+
    btn(ic('Plus')+' Tambah kelompok','newGroup','primary')+returnLink());
}
function showGroup(id) {
  const g=groupBy(id);if(!g||g.removed){listGroups();return}
  const attrs='data-g="'+safe(id)+'"';
  const types=visible(g.types).map(k=>btn('<span class="grow">'+safe(k.name)+'</span>'+ic('Pencil'),
    'editType','manageRow',attrs+' data-k="'+safe(k.id)+'" aria-label="Edit jenis '+safe(k.name)+'"')).join('');
  openSheet(managerHeading(g.name,'listGroups')+
    '<div class="between panelLine"><div class="row">'+badge(g)+'<b>'+safe(shapes[g.icon])+'</b></div>'+
    btn('Edit kelompok','editGroup','secondary',attrs)+'</div>'+
    '<div class="between"><h3>Jenis kegiatan</h3>'+btn('Tambah jenis','newType','link',attrs)+'</div>'+
    (types?'<div class="manageList">'+types+'</div>':'<p class="hint">Belum ada jenis kegiatan.</p>')+returnLink());
}
function radioSet(name,items,current) {
  return '<div class="optionGrid '+(name==='color'?'swatches':'shapes')+'">'+items.map(([val,label,content])=>
    '<label class="option"><input type="radio" name="'+name+'" value="'+safe(val)+'" aria-label="'+safe(label)+'" '+(String(current)===String(val)?'checked':'')+'><span title="'+safe(label)+'">'+content+'</span></label>'
  ).join('')+'</div>';
}
function groupEditor(id) {
  const existing=groupBy(id);
  const activeGroups=visible(catalog);
  const icon=existing?.icon || Object.keys(shapes).find(s=>!activeGroups.some(g=>g.icon===s)) || 'Flag';
  const color=existing?.color ?? [18,15,7,1,13,2,0,...autumn.keys()].find(c=>!activeGroups.some(g=>g.color===c)) ?? 0;
  const title=existing?'Edit kelompok':'Tambah kelompok';
  const attrs=existing?'data-g="'+safe(id)+'"':'';
  openSheet(managerHeading(title,existing?'openGroup':'listGroups',attrs)+
    '<form id="groupEditor" '+attrs+' class="editor"><label><span class="labels">Nama kelompok</span><input name="label" class="field" maxlength="60" required value="'+safe(existing?.name || '')+'" placeholder="Mis. Komunitas"></label>'+
    '<fieldset><legend>Bentuk ikon</legend>'+radioSet('shape',Object.entries(shapes).map(([s,n])=>[s,n,ic(s)]),icon)+'</fieldset>'+
    '<fieldset><legend>Warna ikon</legend>'+radioSet('color',autumn.map(([c,n],i)=>[i,n,'<i style="background:'+c+'"></i>']),existing?.custom?-1:color)+
    '<label class="colorfree"><input type="radio" name="color" value="-1" '+(existing?.custom?'checked':'')+'><span>Warna bebas</span><input id="customColor" type="color" name="custom" value="'+safe(existing?.custom||'#41ab5c')+'"></label></fieldset>'+
    (!existing?'<label><span class="labels">Jenis pertama <small>(opsional)</small></span><input class="field" name="firstType" maxlength="60" placeholder="Mis. Pertemuan"></label>':'')+
    policyField(existing)+
    '<button type="submit" class="primary">Simpan kelompok</button></form>'+
    (existing?btn('Hapus kelompok','askRemove','link',attrs):''));
}
function typeEditor(groupId,typeId) {
  const g=groupBy(groupId);if(!g||g.removed){listGroups();return}
  const k=g.types.find(k=>k.id===typeId);
  const attrs='data-g="'+safe(g.id)+'"'+(k?' data-k="'+safe(k.id)+'"':'');
  openSheet(managerHeading(k?'Edit jenis':'Tambah jenis','openGroup',attrs)+'<form id="typeEditor" class="editor" '+attrs+'>'+
    '<label><span class="labels">Nama jenis kegiatan</span><input name="label" class="field" maxlength="60" required value="'+safe(k?.name || '')+'" placeholder="Mis. Pertemuan"></label>'+
    policyField(k)+extraField(k)+
    '<button type="submit" class="primary">Simpan jenis</button></form>'+
    (k?btn('Hapus jenis','askRemove','link',attrs):''));
}
function commitCatalog(editor) {
  const values=new FormData(editor);
  const field=editor.elements.namedItem('label');
  const name=normalizeName(field.value);
  const g=groupBy(editor.dataset.g);
  const isGroup=editor.id==='groupEditor';
  const existing=isGroup?g:g.types.find(k=>k.id===editor.dataset.k);
  const list=isGroup?catalog:g.types;
  const duplicate=visible(list).some(item=>item.id!==existing?.id && item.name.toLocaleLowerCase('id')===name.toLocaleLowerCase('id'));
  if(!name || duplicate) {
    field.setCustomValidity(!name?'Isi nama terlebih dahulu.':'Nama ini sudah dipakai. Pilih nama lain.');
    field.reportValidity();return;
  }
  const item=existing || {id:createId()};
  item.name=name; item.profile=values.get('policy')||'';if(!isGroup)item.fields=values.get('columns')||'';
  if(isGroup) {
    item.icon=values.get('shape');
    item.color=Math.max(0,Number(values.get('color')));item.custom=values.get('color')==='-1'?values.get('custom'):'';
    if(!existing) {
      const first=normalizeName(values.get('firstType') || '');
      item.types=first?[{id:createId(),name:first}]:[];
    }
  }
  if(!existing)list.push(item);
  if(!persist())return;render();showGroup(isGroup?item.id:g.id);
}
function removePrompt(gid,kid) {
  const g=groupBy(gid);
  const item=kid?g.types.find(k=>k.id===kid):g;
  const attrs='data-g="'+safe(gid)+'"'+(kid?' data-k="'+safe(kid)+'"':'');
  const title=kid?'Hapus jenis':'Hapus kelompok';
  openSheet(managerHeading(title,kid?'editType':'editGroup',attrs)+'<p>Hapus <b>'+safe(item.name)+'</b> dari pilihan agenda baru? Agenda dan riwayat yang sudah memakainya tetap tersimpan.</p>'+
    '<div class="actions">'+btn('Batal',kid?'editType':'editGroup','secondary',attrs)+btn('Ya, hapus','removeItem','primary',attrs)+'</div>');
}
function removeItem(gid,kid) {
  const g=groupBy(gid);const item=kid?g.types.find(k=>k.id===kid):g;
  item.removed=true;if(!persist())return;render();
  if(kid)showGroup(gid);else listGroups();
}
const managerActions={
  manage:launchManager,leaveManager,listGroups,newGroup:()=>groupEditor(),
  openGroup:b=>showGroup(b.dataset.g),editGroup:b=>groupEditor(b.dataset.g),
  newType:b=>typeEditor(b.dataset.g),editType:b=>typeEditor(b.dataset.g,b.dataset.k),
  askRemove:b=>removePrompt(b.dataset.g,b.dataset.k),removeItem:b=>removeItem(b.dataset.g,b.dataset.k)
};

// Interpret dates relative to the same clock shown in the agenda prototype.
