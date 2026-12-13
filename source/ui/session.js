let firebaseSession=null;
if(new URLSearchParams(location.search).get('mode')==='google'){
 try{
  document.getElementById('app').textContent='Memeriksa akun…';
  const mod=await import('./akun.js');
  firebaseSession=await mod.openAccount()
 }catch{
  document.body.innerHTML='<main class="wrap main"><h1>Akun belum terhubung</h1><p>Periksa koneksi dan masuk kembali. Data lokal tidak berubah.</p><a href="./">Kembali ke MaMinders</a></main>';
  throw Error('Akun tidak tersedia')
 }
}
const HOST_ACCOUNT=firebaseSession?.owner||'';
