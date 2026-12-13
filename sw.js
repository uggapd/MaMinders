const version='maminders-ui-070-a4';
const shell=['./','./index.html','./app.html','./manifest.webmanifest','./logo192.png','./logo512.png','./brand.js','./akun.js','./masuk.js','./tampilan.css','./firebase-config.json'];
const addresses=new Set(shell.map(path=>new URL(path,self.registration.scope).href));
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(c=>c.addAll(shell))));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('maminders-ui-')&&name!==version)await caches.delete(name);
 await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const u=new URL(e.request.url);u.search='';
 if(!addresses.has(u.href))return;
 e.respondWith((async()=>{
  const cache=await caches.open(version);
  try{
   const res=await fetch(e.request);
   if(res.ok&&!res.redirected)await cache.put(u.href,res.clone()).catch(()=>{});
   return res
  }catch{return (await cache.match(u.href))||Response.error()}
 })())
});
