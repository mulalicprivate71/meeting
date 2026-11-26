// Neprijateljski podaci kroz DOCX izvoz (puni, izvod IMH, izvod IDSS) + validacija.
const { chromium } = require('playwright'); const fs=require('fs'),path=require('path'),cp=require('child_process'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch(); const p=await (await b.newContext()).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+path.join(root,'app/index.html'));
  const S=cp.execSync('ls -d /root/.claude/skills/synced/*/docx/scripts/office').toString().split('\n')[0];
  const cases={
    puni:{tema:'Tema "s navodnicima" & <b>tagovi</b> \u0001\u0008 😀 ščćžđ',tacke:30,zad:200,duzina:6000},
    prazan:{tema:'',tacke:0,zad:0,duzina:0},
    nullovi:{nulls:true}};
  let bad=0;
  for(const [ime,c] of Object.entries(cases)){
    for(const izv of ['','IMH','IDSS']){
      const r=await p.evaluate(async([c,izv])=>{
        const T=(n)=>'Ćirilica? NE. Ž'.repeat(Math.ceil(n/14)).slice(0,n);
        let m;
        if(c.nulls) m={id:'x',scope:'ZAJEDNICKI',status:'nacrt',tema:null,tip:null,datum:null,prisutni:null,tacke:null,zadaci:null,dnevni:null};
        else m={id:'x',scope:'ZAJEDNICKI',status:'potvrdjen',tema:c.tema,tip:'Sastanak',datum:'2026-11-16',mjesto:'Sala <1>',pocetak:'10:00',kraj:'11:30',predsjedavajuci:'A & B',zapisnicar:'C',povjerljivost:'Opći',
          prisutni:Array.from({length:25},(_,i)=>({ime:'Osoba '+i+' \u0000',funkcija:'f&'+i,ustanova:i%2?'IMH':'IDSS'})),
          tacke:Array.from({length:c.tacke},(_,i)=>({naslov:'Tačka '+i+' <x>',oznaka:['IMH','IDSS','zajedničko'][i%3],rasprava:T(c.duzina)+'\n\nDrugi pasus\n- stavka',zakljucak:T(300),za:'4',protiv:'0',suzdrzani:'1',nacin:'Javno',izdvojeno:i%5?'':'Izdvojeno mišljenje'})),
          zadaci:Array.from({length:c.zad},(_,i)=>({zadatak:T(200)+' '+i,odgovorna:'A B',rok:i%3?'2026-12-0'+(i%9+1):'',status:'Otvoren',oznaka:['IMH','IDSS','zajedničko'][i%3]})),
          dnevni:[],naredni:T(500),transkript:'',potvrdio:'D',potvrdjenoKada:new Date().toISOString(),prilozi:'p'};
        try{ const blob=await DX.izvezi(m,izv,USTANOVE,TPL,KOD_OBRASCA,IZDANJE); const ab=await blob.arrayBuffer(); return {n:ab.byteLength,b64:(()=>{ const u=new Uint8Array(ab); let o=''; for(let i=0;i<u.length;i+=8192) o+=String.fromCharCode.apply(null,u.subarray(i,i+8192)); return btoa(o); })()}; }catch(e){ return {err:e.message}; } },[c,izv]);
      const f=`/tmp/h_${ime}_${izv||'puni'}.docx`;
      if(r.err){ console.log('FAIL',ime,izv||'-','izuzetak:',r.err); bad++; continue; }
      fs.writeFileSync(f,Buffer.from(r.b64,'base64'));
      const q=cp.spawnSync('python3',[S+'/validate.py',f]); const v=(q.stdout.toString()+q.stderr.toString()).trim().split('\n').pop();
      const ok=/PASSED/.test(v); if(!ok) bad++; console.log(ok?'OK  ':'FAIL',ime,izv||'-',r.n+'B',v.slice(0,80));
    }
  }
  console.log(errs.length?'JS: '+errs:'nema JS grešaka'); process.exitCode=bad||errs.length?1:0; await b.close();
})();
