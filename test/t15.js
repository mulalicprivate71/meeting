// Prevod na engleski: mock Gemini; neusklađen broj stavki; neuspjeh; original netaknut.
const { chromium } = require('playwright'); const fs=require('fs'),path=require('path'),cp=require('child_process'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch(); const ctx=await b.newContext({acceptDownloads:true}); const p=await ctx.newPage(); const errs=[],dl=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{dl.push(d.message());d.accept();});
  let bad=0; const ok=(c,m)=>{ console.log((c?'OK   ':'FAIL ')+m); if(!c) bad++; }; let mode='ok';
  await p.route('https://generativelanguage.googleapis.com/**',r=>{ const req=JSON.parse(r.request().postData()); const inp=JSON.parse(req.contents[0].parts[0].text);
    if(mode==='fail') return r.fulfill({status:500,body:'{}'});
    const out=mode==='ok'?{tema:'Parents meeting',naredni:'Next: 7 December',tacke:inp.tacke.map(t=>({naslov:'EN '+t.naslov,rasprava:'EN '+t.rasprava,zakljucak:'EN '+t.zakljucak,izdvojeno:''})),zadaci:inp.zadaci.map(z=>({zadatak:'EN '+z.zadatak}))}:{tema:'X',tacke:[],zadaci:[]};
    r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(out)}]},finishReason:'STOP'}]})}); });
  await p.addInitScript(()=>{ localStorage.setItem('zs_gemini',JSON.stringify({keys:'k1'})); const mk=(id,k)=>({id,scope:'IDSS',status:'potvrdjen',tema:'Roditeljski sastanak',tip:'Grupni (razredni) roditeljski sastanak',datum:'2026-11-20',povjerljivost:'Opći',potvrdjenoKada:new Date().toISOString(),predsjedavajuci:'A B',zapisnicar:'C D',
    prisutni:[{ime:'A B',uloga:'razrednik'}],tacke:[{naslov:'Uspjeh',rasprava:'Raspravljali smo.',zakljucak:'Usvojeno.',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''},{naslov:'Izlet',rasprava:'Plan.',zakljucak:'Odobren.',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''}],zadaci:[{zadatak:'Poslati poziv',odgovorna:'A',rok:'2027-01-10',status:'Otvoren',oznaka:'IDSS'}],dnevni:[],naredni:'7. decembar'});
    localStorage.setItem('zs_meetings',JSON.stringify([mk('a')])); });
  await p.goto('file://'+path.join(root,'app/index.html')); await p.fill('#em','d@idss.ba'); await p.fill('#im','Direktor'); await p.click('#go');
  await p.click('nav.tabs button[data-k="arhiva"]'); await p.click('[data-o]'); await p.waitForSelector('#p_en');
  ok(await p.isVisible('#p_en'),'dugme za prevod vidljivo samo na potvrđenom');
  let [d]=await Promise.all([p.waitForEvent('download'),p.click('#p_en')]); let f='/tmp/en.docx'; await d.saveAs(f);
  let t=cp.execSync(`pandoc -t plain --wrap=none ${f}`).toString().replace(/\s+/g,' ');
  ok(t.includes('Parents meeting')&&t.includes('EN Raspravljali smo')&&t.includes('EN Poslati poziv')&&t.includes('Next: 7 December'),'prevedeni sadržaj u DOCX-u');
  ok(d.suggestedFilename().endsWith('_EN.docx'),'naziv _EN: '+d.suggestedFilename());
  const orig=await p.evaluate(()=>JSON.parse(localStorage.getItem('zs_meetings'))[0].tema); ok(orig==='Roditeljski sastanak','original netaknut');
  mode='krivi'; dl.length=0; [d]=await Promise.all([p.waitForEvent('download'),p.click('#p_en')]); await d.saveAs('/tmp/en2.docx'); t=cp.execSync('pandoc -t plain --wrap=none /tmp/en2.docx').toString().replace(/\s+/g,' ');
  ok(t.includes('Raspravljali smo'),'neusklađen broj stavki: ostaje bosanski original (bez gubitka)');
  mode='fail'; dl.length=0; await p.click('#p_en'); await p.waitForTimeout(8000); ok(dl.some(x=>/Prevod nije uspio/.test(x)),'greška Geminija: jasna poruka'); ok(!(await p.isDisabled('#p_en')),'dugme se oslobađa nakon greške');
  ok(errs.length===0,'nema JS grešaka '+errs.join('|'));
  process.exitCode=bad?1:0; await b.close();
})();
