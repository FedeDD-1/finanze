// Scarica i prezzi dei titoli elencati in titoli.json e scrive uscita/prezzi.json.
// Yahoo dà il prezzo di Borsa Italiana. justETF (Xetra) è una riserva, usata solo se l'ultimo prezzo di Yahoo ha più di 5 giorni.
import fs from 'node:fs';
const UA={'user-agent':'Mozilla/5.0',accept:'application/json'};
const json=async u=>{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(20000)});if(!r.ok)throw new Error(r.status+' '+new URL(u).host);return r.json()};
const yahoo=async s=>{const r=(await json(`https://query1.finance.yahoo.com/v8/finance/chart/${s}?range=2y&interval=1mo`)).chart.result[0],m={};
  if(r.meta.currency!=='EUR')throw new Error('valuta '+r.meta.currency);
  r.timestamp?.forEach((t,i)=>{const c=r.indicators.quote[0].close[i];if(c)m[new Date((t+43200)*1000).toISOString().slice(0,7)]=Math.round(c*1e4)/1e4});
  return{p:r.meta.regularMarketPrice,t:r.meta.regularMarketTime*1000,m,f:'Yahoo'}};
const justetf=async(s,isin)=>{const q=await json(`https://www.justetf.com/api/etfs/${isin}/quote?locale=en&currency=EUR&isin=${isin}`);return{p:q.latestQuote.raw,t:Date.parse(q.latestQuoteDate)||Date.now(),m:{},f:'justETF'}};
const tit=JSON.parse(fs.readFileSync('titoli.json')),out=fs.existsSync('prima.json')?JSON.parse(fs.readFileSync('prima.json')):{};let n=0;
for(const[s,{isin}]of Object.entries(tit)){for(const f of[yahoo,justetf])try{const pr=out[s];if(f===justetf&&pr?.f==='Yahoo'&&Date.now()-pr.t<5*864e5){console.log(s,'tengo',pr.p);n++;break}
    const x=await f(s,isin);if(!(x.p>0))throw new Error('prezzo assente');
    const mese=new Date(x.t).toISOString().slice(0,7);out[s]={p:x.p,t:x.t,f:x.f,m:{...(pr?.f==='justETF'&&x.f==='Yahoo'?{}:pr?.m),...x.m,[mese]:x.p}};console.log(s,x.p,x.f);n++;break}catch(e){console.log(s,f.name,String(e.message||e))}}
if(!n){console.error('Nessun prezzo trovato');process.exit(1)}
fs.mkdirSync('uscita',{recursive:true});fs.writeFileSync('uscita/prezzi.json',JSON.stringify(out));
