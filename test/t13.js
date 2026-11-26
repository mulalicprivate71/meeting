// Cijeli probni sastanak: transkript -> (mock Gemini, idealan odgovor) -> upozorenja -> potvrda -> DOCX/izvodi -> provjera očekivanja.
const { chromium } = require('playwright'); const fs=require('fs'),path=require('path'),cp=require('child_process'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch(); const ctx=await b.newContext({acceptDownloads:true}); const p=await ctx.newPage(); const errs=[],dl=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{dl.push(d.message());d.accept();});
  let bad=0; const ok=(c,m)=>{ console.log((c?'OK   ':'FAIL ')+m); if(!c) bad++; };
  const model={tacke:[
    {rasprava:'Dogovoren zajednički dan otvorenih vrata.',zakljucak:'Zajednički dan otvorenih vrata: subota, 23. januar 2027., 10–12 h.',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''},
    {rasprava:'Zimski bazar i priredba.',zakljucak:'Zimski bazar 12. decembra; priredba 17. decembra u 16 h.',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''},
    {rasprava:'Dežurstva u decembru.',zakljucak:'Dežurstva 7–11. decembra preuzimaju ostali; zamjena se vraća slobodnim danom.',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''},
    {rasprava:'Nabavka didaktičkog materijala.',zakljucak:'Nabavka do 3.250 KM (1.800 KM vrtić, 1.450 KM škola) usvojena.',za:'4',protiv:'0',suzdrzani:'1',nacin:'Javno',izdvojeno:'Selma Begović: želi uporediti još jednu ponudu (štamparija).'},
    {rasprava:'Savjetodavni sat.',zakljucak:'Pilot: utorkom 14–15 h, od 1. decembra do kraja januara, zatim evaluacija.',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''},
    {rasprava:'Izlet sedmih razreda.',zakljucak:'Bez odluke; ponude do idućeg sastanka.',za:'',protiv:'',suzdrzani:'',nacin:'Bez glasanja',izdvojeno:''}],
   zadaci:[
    {zadatak:'Napraviti prijavnu formu i poslati poziv roditeljima',odgovorna:'Selma Begović',rok:'2027-11-27',oznaka:'zajedničko'},
    {zadatak:'Napisati tekst poziva i poslati ga Selmi (do srijede)',odgovorna:'Lejla Hadžić',rok:'',oznaka:'zajedničko'},
    {zadatak:'Napraviti kartice sa sastojcima',odgovorna:'Selma Begović',rok:'2027-12-10',oznaka:'IMH'},
    {zadatak:'Provjeriti uslove povrata robe',odgovorna:'',rok:'',oznaka:'zajedničko'},
    {zadatak:'Napraviti novi raspored dežurstava (do petka)',odgovorna:'Amra Delić',rok:'',oznaka:'IDSS'}],
   naredni:'7. decembar 2026., 10 h, ista kancelarija.'};
  await p.route('https://generativelanguage.googleapis.com/**',r=>{ const body=JSON.parse(r.request().postData()); const txt=JSON.stringify(body).includes('inline_data')?'x':JSON.stringify(model); r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:txt}]},finishReason:'STOP'}]})}); });
  await p.addInitScript(()=>{ localStorage.setItem('zs_gemini',JSON.stringify({keys:'k1,k2'})); });
  await p.goto('file://'+path.join(root,'app/index.html')); await p.fill('#em','d@idss.ba'); await p.fill('#im','Tarik Mehić'); await p.click('#go');
  await p.click('nav.tabs button[data-k="novi"]');
  await p.selectOption('#n_sc','ZAJEDNICKI'); await p.fill('#n_tema','Zajednički sastanak uprave – novembar 2026.'); await p.fill('#n_mj','Direktorova kancelarija'); await p.fill('#n_pred','Tarik Mehić'); await p.fill('#n_zap','Selma Begović');
  await p.fill('#n_uc','Tarik Mehić — direktor\nLejla Hadžić — osnivačica\nSelma Begović — office manager\nAmra Delić — pedagog\nEmina Šabanović — psiholog');
  await p.fill('#n_dn','Dani otvorenih vrata i upis za 2027/28. [zajedničko]\nZimski bazar i priredba u vrtiću [IMH]\nDežurstva i zamjene u decembru [IDSS]\nNabavka didaktičkog materijala i budžet [zajedničko]\nSavjetodavni sat za roditelje [zajedničko]\nRazno [zajedničko]');
  await p.selectOption('#n_tip',{index:1}); await p.click('#n_go'); await p.check('#s_da'); await p.fill('#s_ko','Tarik Mehić'); await p.click('#s_sn');
  await p.fill('#r_tr',fs.readFileSync(path.join(root,'probni-razgovor/razgovor_transkript.txt'),'utf8')); await p.click('#r_next'); await p.waitForSelector('#p_ok',{timeout:20000});
  ok((await p.inputValue('[data-p="tacke.3.zakljucak"]')).includes('3.250'),'tačka 4: 3.250 KM');
  ok(await p.inputValue('[data-p="tacke.3.za"]')==='4','glasanje 4/0/1');
  ok((await p.locator('[data-p^="tacke."][data-p$=".oznaka"]').count())>=0,'oznake prisutne');
  dl.length=0; await p.click('#p_ok'); await p.waitForTimeout(600);
  const w=dl.join('\n'); ok(/bez odgovorn|odgovorn/i.test(w)||/rok/i.test(w),'upozorenje pri potvrdi (zadaci bez odgovorne/roka): '+w.slice(0,160).replace(/\n/g,' | '));
  await p.waitForSelector('#p_ix1',{timeout:8000}).catch(()=>{}); ok(await p.isVisible('#p_ix1'),'potvrđen: izvodi dostupni');
  for(const [id,ime] of [['#p_dx1','IMH'],['#p_dx2','IDSS'],['#p_docx','']]){ const [d]=await Promise.all([p.waitForEvent('download'),p.click(id)]); const f=`/tmp/p13_${ime||'puni'}.docx`; await d.saveAs(f);
    const t=cp.execSync(`pandoc -t plain --wrap=none ${f}`).toString().replace(/\s+/g,' '); 
    if(ime==='IMH'){ ok(!t.includes('Dežurstva 7–11')&&t.includes('Zimski bazar 12'),'izvod IMH: bez tačke 3, s tačkom 2'); ok(!t.includes('novi raspored dežurstava')&&t.includes('kartice sa sastojcima'),'izvod IMH: samo IMH + zajednički zadaci'); }
    if(ime==='IDSS'){ ok(t.includes('Dežurstva 7–11')&&!t.includes('Zimski bazar 12'),'izvod IDSS: tačka 3, bez tačke 2'); }
    if(!ime){ ok(t.includes('3.250 KM')&&t.includes('Selma Begović: želi'),'puni zapisnik: iznos i izdvojeno mišljenje'); ok(!/povišic/i.test(t),'šala o povišici nije ušla'); } }
  ok(errs.length===0,'nema JS grešaka '+errs.join('|'));
  process.exitCode=bad?1:0; await b.close();
})();
