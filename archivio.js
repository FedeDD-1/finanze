// Archivio su Firebase: accesso con Google, copia locale per l'uso offline, sincronizzazione tra dispositivi.
import {initializeApp} from './lib/firebase-app.js';
import {getAuth,onAuthStateChanged,signInWithPopup,signOut,GoogleAuthProvider,connectAuthEmulator,signInWithCredential} from './lib/firebase-auth.js';
import {initializeFirestore,persistentLocalCache,persistentMultipleTabManager,connectFirestoreEmulator,collection,doc,onSnapshot,setDoc,writeBatch,waitForPendingWrites,terminate,clearIndexedDbPersistence} from './lib/firebase-firestore.js';
// In una fusione Firestore una mappa vuota cancella quella esistente: va tolta prima di scrivere.
const pulito=o=>Object.fromEntries(Object.entries(o).filter(([,v])=>!(v&&typeof v==='object'&&!Object.keys(v).length)));
export function crea(config){
  const {emulatore,...c}=config,app=initializeApp(c),auth=getAuth(app),db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
  if(emulatore){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8080);window.__entra=t=>signInWithCredential(auth,GoogleAuthProvider.credential(t))}
  auth.languageCode='it';let uid;const rif=p=>doc(db,'utenti/'+uid+'/'+p);
  return{
    utente:f=>onAuthStateChanged(auth,u=>{uid=u?.uid;f(u)}),
    entra(){const g=new GoogleAuthProvider;g.setCustomParameters({prompt:'select_account'});return signInWithPopup(auth,g)},
    // esce e toglie la copia locale dal dispositivo, solo se tutto è già stato inviato
    async esci(){await Promise.race([waitForPendingWrites(db),new Promise((_,no)=>setTimeout(()=>no({code:'in-sospeso'}),5000))]);await signOut(auth);await terminate(db);await clearIndexedDbPersistence(db).catch(()=>{});location.reload()},
    start(su,err){for(const col of['mesi','app'])onSnapshot(collection(db,'utenti/'+uid+'/'+col),{includeMetadataChanges:true},s=>{const o={};s.docs.forEach(d=>o[col+'/'+d.id]=d.data().items||{});su(col,o,!s.metadata.fromCache,s.metadata.hasPendingWrites)},err)},
    put:(p,id,o)=>setDoc(rif(p),{items:{[id]:pulito(o)}},{merge:true}),
    async importa(docs){const b=writeBatch(db);for(const[p,items]of Object.entries(docs))b.set(rif(p),{items});await b.commit()}
  }}
