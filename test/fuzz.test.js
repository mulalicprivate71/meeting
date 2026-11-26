const assert=require('assert'); const GM=require('../app/gemini-klijent.js');
let seed=12345; const R=()=>(seed=(seed*1664525+1013904223)>>>0)/2**32; const pick=a=>a[Math.floor(R()*a.length)];
const junk=()=>pick([null,undefined,0,-1,1e21,NaN,true,'','x','<script>alert(1)</script>','2026-02-30','2026-13-01','0000-00-00','９９９９-１２-１２','\u0000‮'+'a'.repeat(5000),[],{},[null],{a:{b:{}}},['a','b'],'{"x":1}']);
const rnd=(d=0)=>{ if(d>2||R()<.3) return junk(); if(R()<.5) return Array.from({length:Math.floor(R()*5)},()=>rnd(d+1)); const o={}; ['rasprava','zakljucak','za','protiv','suzdrzani','nacin','izdvojeno','oznaka','zadatak','odgovorna','rok','status','tacke','zadaci','naredni'].forEach(k=>{ if(R()<.6) o[k]=rnd(d+1); }); return o; };
let n=0;
for(let i=0;i<5000;i++){
  const m={scope:pick(['IMH','IDSS','ZAJEDNICKI']),tacke:Array.from({length:Math.floor(R()*4)},()=>({naslov:'A'})),zadaci:[]};
  const d={tacke:rnd(),zadaci:rnd(),naredni:rnd()};
  let o; try{ o=GM.sastavi(m,d,'t'); }catch(e){ assert.fail('sastavi pao: '+e.message+' na '+JSON.stringify(d).slice(0,200)); }
  assert(Array.isArray(o.tacke)&&Array.isArray(o.zadaci)&&typeof o.naredni==='string');
  o.tacke.forEach(t=>['rasprava','zakljucak','za','protiv','suzdrzani','nacin','izdvojeno'].forEach(k=>assert.equal(typeof t[k],'string',k)));
  o.zadaci.forEach(z=>{ ['zadatak','odgovorna','rok','status','oznaka'].forEach(k=>assert.equal(typeof z[k],'string',k)); assert(z.rok===''||/^\d{4}-\d\d-\d\d$/.test(z.rok)); if(z.rok){ const dt=new Date(z.rok+'T00:00:00Z'); assert(dt.toISOString().startsWith(z.rok),'nemoguć datum '+z.rok); } });
  assert(o.zadaci.length<=200); n++;
}
// KeyRing nasumični otkazi: nikad beskonačna petlja, uvijek ili rezultat ili greška
(async()=>{ for(let i=0;i<300;i++){ const k=Array.from({length:1+Math.floor(R()*6)},(_,j)=>'k'+j).join(','); const ring=new GM.KeyRing(k); let calls=0;
  const p=ring.run(async()=>{ calls++; const x=R(); if(x<.4){ const e=new Error('e'); e.status=pick([429,500,503,401,403,400,0]); throw e; } return {ok:1}; });
  await Promise.race([p.catch(()=>{}), new Promise((_,no)=>setTimeout(()=>no(new Error('zaglavljeno')),3000))]); assert(calls<60,'previše poziva '+calls); }
  console.log('fuzz OK',n,'sastavi + 300 KeyRing'); })().catch(e=>{console.error(e.message);process.exit(1);});
