document.querySelector('[data-act=account]').innerHTML=ic('Cloud');
window.filesReady=restoreStored();
window.filesReady.then(()=>{if(cloudKey)scheduleSync(50)});
window.addEventListener('online',()=>scheduleSync(400));
window.addEventListener('offline',()=>{if(cloudKey)syncText('Offline · tersimpan lokal')});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&cloudKey)scheduleSync(450)});
setInterval(()=>{if(!document.hidden&&cloudKey&&navigator.onLine&&!busyApp()&&!syncingNow)syncCloud()},45000);
if(nativeMode)document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');if(!a)return;
 e.preventDefault();if(/^https?:\/\//i.test(a.href))Device.open(a.href)
},true);
if(navigator.storage?.persisted)navigator.storage.persisted().then(v=>{if(!v&&nativeMode)navigator.storage.persist().catch(()=>{})}).catch(()=>{});

window.filesReady.then(()=>emptyExpired());
setInterval(emptyExpired,3600000);
if(!nativeMode&&'serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
