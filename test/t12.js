// Oštećeni/neočekivani podaci u pohrani: aplikacija ne smije pasti ni na jednom ekranu.
const { chromium } = require('playwright'); const path=require('path'); const root=path.resolve(__dirname,'..');
(async()=>{
  const b=await chromium.launch(); let bad=0; const ok=(c,m)=>{ console.log((c?'OK   ':'FAIL ')+m); if(!c){bad++;} };
  const variants={
   'bez nizova':[{id:'a',scope:'IDSS',status:'nacrt',tema:'X'}],
   'null polja':[{id:'a',scope:'IDSS',status:'nacrt',tema:null,tacke:null,zadaci:null,prisutni:null,datum:null,tip:null}],
   'pogrešni tipovi':[{id:'a',scope:'IDSS',status:'nacrt',tema:{x:1},tacke:'abc',zadaci:5,prisutni:{},datum:12345,tip:[],povjerljivost:7}],
   'nepoznat status/scope':[{id:'a',scope:'XYZ<img src=x onerror=alert(1)>',status:'"><script>alert(1)</script>',tema:'T'}],
   'potvrđen bez datuma':[{id:'a',scope:'IDSS',status:'potvrdjen',tema:'T',tacke:[],zadaci:[],prisutni:[]}],
   'potvrđen loš datum':[{id:'a',scope:'IDSS',status:'potvrdjen',tema:'T',potvrdjenoKada:'nije datum',tacke:[],zadaci:[],prisutni:[]}],
   'garbage JSON':'{{{nije json',
   'prazan niz':[], 'objekat umjesto niza':{a:1}};
  for(const [ime,val] of Object.entries(variants)){
    const ctx=await b.newContext(); const p=await ctx.newPage(); const errs=[]; let xss=false; p.on('pageerror',e=>errs.push(e.message)); p.on('dialog',d=>{ if(/^1$/.test(d.message())) xss=true; d.accept(); });
    await p.addInitScript(([v])=>{ localStorage.setItem('zs_meetings', typeof v==='string'?v:JSON.stringify(v)); },[val]);
    await p.goto('file://'+path.join(root,'app/index.html'));
    if(await p.isVisible('#em')){ await p.fill('#em','d@idss.ba'); await p.fill('#im','Direktor'); await p.click('#go'); }
    for(const k of ['arhiva','novi','postavke']){ await p.click(`nav.tabs button[data-k="${k}"]`).catch(()=>{}); await p.waitForTimeout(150); }
    await p.click('nav.tabs button[data-k="arhiva"]'); await p.waitForTimeout(150);
    const o=p.locator('[data-o]').first(); if(await o.count()){ await o.click(); await p.waitForTimeout(400); }
    const body=await p.innerText('body'); ok(errs.length===0&&!xss&&body.length>20, ime+(errs.length?' JS: '+errs.slice(0,2).join('|'):'')+(xss?' XSS!':''));
    await ctx.close();
  }
  process.exitCode=bad?1:0; await b.close();
})();
