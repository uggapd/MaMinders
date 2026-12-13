// Only the browser SDK configuration belongs in firebase-config.json.
export async function configured(){
 const result=await fetch('./firebase-config.json',{cache:'no-cache'});
 if(!result.ok)throw Error('Konfigurasi belum tersedia');
 const raw=await result.json();
 if(!raw.projectId&&!raw.apiKey)return null;
 const {apiKey,appId,projectId,authDomain}=raw;
 if(!/^[a-z][a-z0-9-]+$/.test(projectId)||!appId||!apiKey||authDomain!==projectId+'.firebaseapp.com')throw Error('Periksa konfigurasi web Firebase.');
 return {apiKey,appId,projectId,authDomain}
}
export async function connect(config){
 const base='https://www.gstatic.com/firebasejs/12.0.0/';
 const [core,auth]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js')]);
 const service=core.initializeApp(config),session=auth.getAuth(service);
 await session.authStateReady();
 const login=async()=>{const g=new auth.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});await auth.signInWithPopup(session,g)};
 const signOut=()=>auth.signOut(session);
 return {service,session,login,signOut,auth,base}
}
export async function openAccount(){
 const cfg=await configured();if(!cfg)throw Error('Proyek Firebase belum diatur.');
 const {service,session,signOut,auth,base}=await connect(cfg);
 if(!session.currentUser)throw Error('Silakan masuk kembali.');
 const uid=session.currentUser.uid;
 const owner=[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(cfg.projectId+'|'+uid)))].map(b=>b.toString(16).padStart(2,'0')).join('');
 const store=await import(base+'firebase-firestore.js');
 const db=store.getFirestore(service);
 const ref=store.doc(db,'accounts',uid,'maminders','agenda');
 auth.onAuthStateChanged(session,user=>{if(user?.uid!==uid)location.replace('./')});
 const ensure=()=>{if(session.currentUser?.uid!==uid)throw Error('Akun berubah')};
 return {owner,signOut,async driveToken(){
   ensure();
   const provider=new auth.GoogleAuthProvider();
   provider.addScope('https://www.googleapis.com/auth/drive.file');
   provider.setCustomParameters({login_hint:session.currentUser.email||'',prompt:'consent'});
   const result=await auth.reauthenticateWithPopup(session.currentUser,provider);
   ensure();
   const token=auth.GoogleAuthProvider.credentialFromResult(result)?.accessToken;
   if(!token||result.user.uid!==uid)throw Error('Pilih akun Google yang sama.');
   return token
  },name:session.currentUser.email||'Akun Google',
  async read(){
   ensure();const doc=await store.getDocFromServer(ref);ensure();
   if(!doc.exists())return {hash:'',data:null};
   const {state,revision}=doc.data();return {hash:revision,data:JSON.parse(state)}
  },
  async write(previous,state){
   ensure();if(new TextEncoder().encode(state).length>850000)throw Object.assign(Error('Ukuran data'),{status:413});
   return store.runTransaction(db,async tx=>{
    const prior=await tx.get(ref);ensure();
    if((prior.exists()?prior.data().revision:'new')!==previous)throw Object.assign(Error('Revisi berubah'),{status:409});
    const revision=crypto.randomUUID();tx.set(ref,{state,revision});return {hash:revision}
   })
  }
 }
}
