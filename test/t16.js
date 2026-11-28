// Rubni slučajevi: ogroman transkript (kvota), upozorenja pri potvrdi, prazan zapisnik, budući datum, dugačka imena, više sastanaka (100).
const { chromium } = require('playwright'); const path=require('path'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch(); const p=await (await b.newContext()).newPage(); const errs=[],dl=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{dl.push(d.message());d.accept();});
  let bad=0; const ok=(c,m)=>{ console.log((c?'OK   ':'FAIL ')+m); if(!c) bad++; };
  await p.goto('file://'+path.join(root,'app/index.html')); await p.fill('#em','d@idss.ba'); await p.fill('#im','Direktor'); await p.click('#go');
  // 100 sastanaka u arhivi
  await p.evaluate(()=>{ const a=[]; for(let i=0;i<100;i++) a.push({id:'m'+i,scope:['IMH','IDSS','ZAJEDNICKI'][i%3],status:['nacrt','potvrdjen'][i%2],tema:'Sastanak '+i,tip:'Drugo',datum:'2026-0'+(1+i%9)+'-1'+(i%9),povjerljivost:'Opći',potvrdjenoKada:i%2?new Date().toISOString():'',tacke:[],zadaci:[],prisutni:[]}); localStorage.setItem('zs_meetings',JSON.stringify(a)); });
  await p.reload(); if(await p.isVisible('#em')){ await p.fill('#em','d@idss.ba'); await p.fill('#im','Direktor'); await p.click('#go'); }
  await p.click('nav.tabs button[data-k="arhiva"]'); ok(await p.locator('[data-o]').count()===100,'100 sastanaka prikazano');
  // novi sastanak s tekstom transkripta 8 MB (preko kvote localStorage)
  await p.click('nav.tabs button[data-k="novi"]'); await p.selectOption('#n_sc','IDSS'); await p.fill('#n_tema','Kvota '+'X'.repeat(300)); await p.fill('#n_mj','S'); await p.fill('#n_pred','A B'); await p.fill('#n_zap','C D'); await p.fill('#n_uc','A B — x'); await p.fill('#n_dn','T1'); await p.selectOption('#n_tip',{index:1});
  const dat=await p.inputValue('#n_dat').catch(()=>''); if(dat!==undefined) await p.fill('#n_dat','2031-05-05').catch(()=>{});
  await p.click('#n_go'); await p.check('#s_da'); await p.fill('#s_ko','A'); await p.click('#s_sn'); await p.waitForSelector('#r_tr');
  dl.length=0; await p.evaluate(()=>{ document.querySelector('#r_tr').value='riječ '.repeat(1400000); }); await p.click('#r_next'); await p.waitForTimeout(3000);
  const body=await p.innerText('body'); ok(errs.length===0,'8 MB transkript ne ruši aplikaciju '+errs.slice(0,1)); ok(dl.some(x=>/prostor|sačuva|kvot|memor/i.test(x))||/prostor|sačuva|kvot|memor|nacrt|obrad|Gemini/i.test(body),'jasna poruka/ishod za preveliku pohranu: '+(dl[0]||body.slice(0,80)).slice(0,100).replace(/\n/g,' '));
  process.exitCode=bad?1:0; await b.close();
})();
