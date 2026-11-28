// Učitavanje demoa i .txt transkripta bez kucanja.
const { chromium } = require('playwright'); const path=require('path'),fs=require('fs'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch(); const p=await (await b.newContext()).newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>d.accept());
  let bad=0; const ok=(c,m)=>{ console.log((c?'OK   ':'FAIL ')+m); if(!c) bad++; };
  await p.goto('file://'+path.join(root,'app/index.html')); await p.fill('#em','d@idss.ba'); await p.fill('#im','Direktor'); await p.click('#go');
  await p.click('nav.tabs button[data-k="novi"]'); await p.click('#n_demo');
  ok(await p.inputValue('#n_tip')==='Grupni (razredni) roditeljski sastanak'&&(await p.inputValue('#n_dn')).split('\n').length===5&&(await p.inputValue('#n_uc')).split('\n').length===8,'demo popunio formu (vrsta, 5 tačaka, 8 učesnika)');
  await p.click('#n_go'); await p.check('#s_da'); await p.fill('#s_ko','Mirela Kovač'); await p.click('#s_sn'); await p.waitForSelector('#r_tr');
  const tr=await p.inputValue('#r_tr'); ok(tr.length>4500&&tr.includes('Jajce'),'transkript je unesen ('+tr.length+' znakova)');
  // drugi sastanak ne smije naslijediti demo transkript
  await p.click('nav.tabs button[data-k="novi"]'); await p.selectOption('#n_sc','IDSS'); await p.fill('#n_tema','Drugi'); await p.fill('#n_mj','S'); await p.fill('#n_pred','A B'); await p.fill('#n_zap','C D'); await p.fill('#n_uc','A B — x'); await p.fill('#n_dn','T1'); await p.selectOption('#n_tip',{index:1}); await p.click('#n_go'); await p.check('#s_da'); await p.fill('#s_ko','A'); await p.click('#s_sn'); await p.waitForSelector('#r_tr');
  ok((await p.inputValue('#r_tr'))==='','drugi sastanak nema demo transkript');
  // .txt učitavanje
  fs.writeFileSync('/tmp/t.txt','Ime: tekst iz datoteke čšžđć'); await p.setInputFiles('#r_txt','/tmp/t.txt'); await p.waitForTimeout(300);
  ok((await p.inputValue('#r_tr'))==='Ime: tekst iz datoteke čšžđć','.txt datoteka učitana s dijakriticima');
  fs.writeFileSync('/tmp/big.txt','x'.repeat(4*1024*1024)); await p.setInputFiles('#r_txt','/tmp/big.txt'); await p.waitForTimeout(300);
  ok((await p.innerText('#r_msg')).includes('prevelika')&&(await p.inputValue('#r_tr')).startsWith('Ime:'),'prevelika .txt odbijena, tekst ostaje');
  ok(errs.length===0,'nema JS grešaka '+errs.join('|'));
  process.exitCode=bad?1:0; await b.close();
})();
