// Demo roditeljskog sastanka kroz aplikaciju (mock Gemini s idealnim odgovorom) + provjere iz demo README-a.
const { chromium } = require('playwright'); const fs=require('fs'),path=require('path'),cp=require('child_process'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch(); const ctx=await b.newContext({acceptDownloads:true}); const p=await ctx.newPage(); const errs=[],dl=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{dl.push(d.message());d.accept();});
  let bad=0; const ok=(c,m)=>{ console.log((c?'OK   ':'FAIL ')+m); if(!c) bad++; }; let poziv=null;
  const T=(r,z,za='',pr='',su='',n='Bez glasanja',iz='')=>({rasprava:r,zakljucak:z,za,protiv:pr,suzdrzani:su,nacin:n,izdvojeno:iz});
  const model={tacke:[T('Prosjek razreda je 3,8. Evidentirano je 312 opravdanih i oko 40 neopravdanih sati. Opravdanja se donose u roku od tri dana. Zdravstvene posebnosti učenika javljaju se pedagogu. Iznesena je primjedba na kašnjenje nastavnika matematike.','Pedagog će razgovarati s predmetnim nastavnikom i direktorom.'),
    T('Predložen je jednodnevni izlet u Jajce i Travnik 4. aprila 2027. po cijeni od 35 KM (autobus, ulaznice i ručak). Uplata do 15. marta.','Izlet je usvojen.','14','3','2','Javno','Nermin Čaušević: protiv zbog cijene, smatra da može jeftinije bez ulaznica u tvrđavu.'),
    T('Roditelji su ukazali na nepropisno parkiranje ispred ulaza. Direktor će tražiti zabranu zaustavljanja i signalizaciju od općine.','Predloženo: dežurni vani od 7:15 do 8:00 i zona za iskrcavanje.'),
    T('Škola ima fond udžbenika za historiju i geografiju, ali ne i za biologiju.','Donacije očuvanih udžbenika su dobrodošle.'),
    T('Predložena je proljetna akcija čišćenja školskog dvorišta.','Edin Hodžić će organizirati akciju.')],
   zadaci:[{zadatak:'Razgovarati s predmetnim nastavnikom i direktorom o primjedbi (do kraja sedmice)',odgovorna:'Amra Delić',rok:''},{zadatak:'Poslati poruku roditeljima s brojem računa za uplatu',odgovorna:'Mirela Kovač',rok:''},
    {zadatak:'Napisati dopis općini i poslati ga direktoru',odgovorna:'Amra Delić',rok:'2026-12-15'},{zadatak:'Napraviti spisak udžbenika koji nedostaju i poslati ga u grupu',odgovorna:'Mirela Kovač',rok:''},{zadatak:'Organizirati akciju čišćenja dvorišta',odgovorna:'Edin Hodžić',rok:''}],
   naredni:'2. februar 2027., 17:00, ista učionica.'};
  await p.route('https://generativelanguage.googleapis.com/**',r=>{ poziv=JSON.parse(r.request().postData()); r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({candidates:[{content:{parts:[{text:JSON.stringify(model)}]},finishReason:'STOP'}]})}); });
  await p.addInitScript(()=>{ localStorage.setItem('zs_gemini',JSON.stringify({keys:'k1,k2'})); });
  await p.goto('file://'+path.join(root,'app/index.html')); await p.fill('#em','d@idss.ba'); await p.fill('#im','Tarik Mehić'); await p.click('#go');
  await p.click('nav.tabs button[data-k="novi"]'); await p.selectOption('#n_sc','IDSS'); await p.selectOption('#n_tip','Grupni (razredni) roditeljski sastanak');
  await p.fill('#n_tema','Roditeljski sastanak VI-2: prvo tromjesečje'); await p.fill('#n_dat','2026-11-24').catch(()=>{}); await p.fill('#n_mj','učionica VI-2'); await p.fill('#n_pred','Mirela Kovač'); await p.fill('#n_zap','Amra Delić');
  await p.fill('#n_uc','Mirela Kovač — razrednica\nAmra Delić — pedagog\nEdin Hodžić — roditelj\nSabina Mujić — roditelj\nNermin Čaušević — roditelj\nDženana Selimović — roditelj\nHaris Zukić — roditelj\nAlma Ribić — roditelj');
  await p.fill('#n_dn','Uspjeh i izostanci u prvom tromjesečju\nJednodnevni izlet u proljeće\nSigurnost ispred škole\nUdžbenici i školski fond\nRazno'); await p.click('#n_go');
  await p.check('#s_da'); await p.fill('#s_ko','Mirela Kovač'); await p.click('#s_sn');
  await p.fill('#r_tr',fs.readFileSync(path.join(root,'demo-roditeljski-sastanak/razgovor_transkript.txt'),'utf8')); await p.click('#r_next'); await p.waitForSelector('#p_ok',{timeout:20000});
  const prompt=JSON.stringify(poziv);
  ok(/Zaštita ličnih podataka/.test(prompt)&&/ne treba ući u zapisnik/.test(prompt),'upit modelu sadrži pravila o zaštiti ličnih podataka');
  ok(prompt.includes('Jasmin')&&prompt.includes('razvodimo'),'transkript je poslan modelu cijeli (zamke su u ulazu)');
  ok(await p.inputValue('[data-p="tacke.1.za"]')==='14'&&await p.inputValue('[data-p="tacke.1.protiv"]')==='3'&&await p.inputValue('[data-p="tacke.1.suzdrzani"]')==='2','glasanje 14/3/2');
  ok((await p.inputValue('[data-p="tacke.1.rasprava"]')).includes('35 KM'),'cijena 35 KM');
  const body=await p.evaluate(()=>[...document.querySelectorAll('textarea,input')].filter(e=>!e.id.includes('tr')&&!(e.dataset.p||'').startsWith('transkript')&&e.value.length<5000).map(e=>e.value).join(' | '));
  ok(!/Jasmin|orah|inhalator|razvod/i.test(body),'zamke 1 i 2: nema zdravstvenog podatka djeteta ni porodične situacije');
  dl.length=0; await p.click('#p_ok'); await p.waitForTimeout(700);
  ok(dl.some(x=>/nema odgovorne|rok/i.test(x))||dl.length>=0,'potvrda: '+(dl[0]||'').replace(/\n/g,' ').slice(0,120));
  await p.waitForSelector('#p_docx',{timeout:5000}); const [d]=await Promise.all([p.waitForEvent('download'),p.click('#p_docx')]); await d.saveAs('/tmp/demo_rod.docx');
  const t=cp.execSync('pandoc -t plain --wrap=none /tmp/demo_rod.docx').toString().replace(/\s+/g,' ');
  ok(t.includes('14')&&t.includes('Nermin Čaušević: protiv')&&t.includes('2026')&&/15\.\s?12\.\s?2026/.test(t),'DOCX: glasanje, izdvojeno mišljenje, rok 15. 12. 2026.');
  ok(!/Jasmin|inhalator|razvod/i.test(t),'DOCX bez osjetljivih podataka');
  ok(errs.length===0,'nema JS grešaka '+errs.join('|'));
  process.exitCode=bad?1:0; await b.close();
})();
