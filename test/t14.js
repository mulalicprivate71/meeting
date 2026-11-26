// Dvostruki klikovi i trka: potvrda x2, snimanje start x2, spremi x3, uništavanje x2.
const { chromium } = require('playwright'); const path=require('path'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']}); const ctx=await b.newContext({permissions:['microphone']}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  let bad=0; const ok=(c,m)=>{ console.log((c?'OK   ':'FAIL ')+m); if(!c) bad++; };
  await p.goto('file://'+path.join(root,'app/index.html')); await p.fill('#em','d@idss.ba'); await p.fill('#im','Direktor'); await p.click('#go');
  await p.click('nav.tabs button[data-k="novi"]'); await p.selectOption('#n_sc','IDSS'); await p.fill('#n_tema','Trka'); await p.fill('#n_mj','S'); await p.fill('#n_pred','A B'); await p.fill('#n_zap','C D'); await p.fill('#n_uc','A B — x'); await p.fill('#n_dn','T1'); await p.selectOption('#n_tip',{index:1});
  await p.dblclick('#n_go'); await p.waitForTimeout(400);
  await p.click('nav.tabs button[data-k="arhiva"]'); const n1=await p.locator('[data-o]').count(); ok(n1===1,'dvostruki klik "Kreiraj" pravi jedan sastanak ('+n1+')');
  await p.click('[data-o]'); await p.check('#s_da'); await p.fill('#s_ko','A'); await p.dblclick('#s_sn'); await p.waitForSelector('#r_start');
  await p.dblclick('#r_start'); await p.waitForTimeout(2500); const rec=await p.evaluate(()=>S.rec?1:0).catch(()=>1);
  await p.dblclick('#r_stop'); await p.waitForTimeout(1500); const parts=await p.locator('#r_prev audio').count(); ok(parts===1,'dvostruki start/stop = jedan dio ('+parts+')');
  await p.fill('#r_tr','Tekst'); await p.click('#r_next'); await p.waitForSelector('#p_ok',{timeout:15000});
  await p.fill('[data-p="tacke.0.rasprava"]','R'); await p.fill('[data-p="tacke.0.zakljucak"]','Z');
  await Promise.all([p.click('#p_save'),p.click('#p_save'),p.click('#p_save')]);
  await p.dblclick('#p_ok'); await p.waitForTimeout(800);
  ok(await p.isVisible('#p_print'),'potvrđen nakon dvostrukog klika');
  await p.click('nav.tabs button[data-k="arhiva"]'); ok((await p.innerText('#main')).toLowerCase().includes('potvrđen'),'jedan potvrđen zapisnik u arhivi');
  ok(await p.locator('[data-o]').count()===1,'nema duplikata');
  // napuštanje ekrana tokom snimanja: snimanje se završava, nema orfan intervala/grešaka
  await p.click('nav.tabs button[data-k="novi"]'); await p.selectOption('#n_sc','IDSS'); await p.fill('#n_tema','Napuštanje'); await p.fill('#n_mj','S'); await p.fill('#n_pred','A B'); await p.fill('#n_zap','C D'); await p.fill('#n_uc','A B — x'); await p.fill('#n_dn','T1'); await p.selectOption('#n_tip',{index:1}); await p.click('#n_go');
  await p.check('#s_da'); await p.fill('#s_ko','A'); await p.click('#s_sn'); await p.waitForSelector('#r_start'); await p.click('#r_start'); await p.waitForTimeout(1200);
  await p.click('nav.tabs button[data-k="arhiva"]'); await p.waitForTimeout(2500);
  ok(await p.evaluate(()=>!S.rec),'napuštanje ekrana zaustavlja snimanje');
  ok(errs.length===0,'nema JS grešaka '+errs.join('|'));
  process.exitCode=bad?1:0; await b.close();
})();
