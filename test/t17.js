// Upozorenja pri potvrdi i blokada praznog zapisnika.
const { chromium } = require('playwright'); const path=require('path'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch(); const p=await (await b.newContext()).newPage(); const errs=[],dl=[]; p.on('pageerror',e=>errs.push(e.message)); let accept=false; p.on('dialog',d=>{dl.push(d.message()); accept?d.accept():d.dismiss();});
  let bad=0; const ok=(c,m)=>{ console.log((c?'OK   ':'FAIL ')+m); if(!c) bad++; };
  const mk=(id,over)=>({id,scope:'IDSS',status:'nacrt',tema:'T'+id,tip:'Drugo',datum:'2026-11-20',povjerljivost:'Opći',predsjedavajuci:'A B',zapisnicar:'C D',pocetak:'11:00',kraj:'10:00',
    prisutni:[{ime:'Ana Anić',uloga:'x'},{ime:'ana anić',uloga:'y'}],tacke:[{naslov:'T',rasprava:'r',zakljucak:'z',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''}],
    zadaci:[{zadatak:'Staro',odgovorna:'',rok:'2020-01-01',status:'Otvoren',oznaka:'IDSS'},{zadatak:'Prije sastanka',odgovorna:'Ana Anić',rok:'2026-11-21',status:'Otvoren',oznaka:'IDSS'}],dnevni:[],naredni:'',...over});
  await p.addInitScript(([a,c])=>{ localStorage.setItem('zs_meetings',JSON.stringify([a,c])); },[mk('a',{}),mk('c',{tacke:[{naslov:'T',rasprava:'',zakljucak:'',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''}],zadaci:[]})]);
  await p.goto('file://'+path.join(root,'app/index.html')); await p.fill('#em','d@idss.ba'); await p.fill('#im','Direktor'); await p.click('#go');
  await p.click('nav.tabs button[data-k="arhiva"]');
  await p.locator('[data-o]').nth(0).click(); await p.waitForSelector('#p_ok'); const prvi=await p.locator('.card,h2,h3').first().innerText().catch(()=>'');
  dl.length=0; await p.click('#p_ok'); await p.waitForTimeout(500); const w=dl.join(' | ');
  console.log('upozorenje:',w.replace(/\n/g,' ').slice(0,400));
  ok(/prije početka|završetka/.test(w),'završetak prije početka'); ok(/više puta/.test(w),'duplirani učesnik'); ok(/rok je već prošao/.test(w),'rok prošao'); ok(/prije datuma sastanka/.test(w),'rok prije sastanka (zadatak 1: 2020)'); ok(/odgovorn/i.test(w),'zadatak bez odgovorne');
  ok(!(await p.evaluate(()=>JSON.parse(localStorage.getItem('zs_meetings')).some(m=>m.status==='potvrdjen'))),'odbijeno upozorenje: ostaje nacrt');
  await p.click('#p_back'); await p.locator('[data-o]').nth(1).click(); await p.waitForSelector('#p_ok'); dl.length=0; accept=true; await p.click('#p_ok'); await p.waitForTimeout(500);
  ok(!(await p.evaluate(()=>JSON.parse(localStorage.getItem('zs_meetings')).some(m=>m.id==='c'&&m.status==='potvrdjen'))),'prazan zapisnik se ne može potvrditi: '+dl.join('|').slice(0,90));
  ok(errs.length===0,'nema JS grešaka '+errs.join('|'));
  process.exitCode=bad?1:0; await b.close();
})();
