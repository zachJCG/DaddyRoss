const {chromium}=require('playwright');const fs=require('fs');
const OUT=process.argv[2]||'/home/claude/kit2/review';const MODE=process.argv[3]||'review';
const pieces=JSON.parse(fs.readFileSync('/home/claude/kit2/pieces.json'));
let html=fs.readFileSync('/home/claude/kit2/kit.html','utf8');
const ff=[400,500,700].map(w=>`@font-face{font-family:'outfit';src:url('file:///home/claude/fonts/Outfit-${w}.ttf');font-weight:${w};}`).join('');
html=html.replace(/<link[^>]*typekit[^>]*>/,`<style>${ff}</style>`);
fs.writeFileSync('/tmp/kit_local.html',html);
(async()=>{const b=await chromium.launch();fs.mkdirSync(OUT,{recursive:true});
for(const p of pieces){
  let scale=1;
  if(MODE==='final'){ if(p.inches) scale=p.inches[0]*150/p.w; else if(p.group==='logo') scale=2; }
  const pg=await b.newPage({viewport:{width:Math.max(p.w,800),height:Math.max(p.h,600)},deviceScaleFactor:scale});
  await pg.goto('file:///tmp/kit_local.html');await pg.evaluate(()=>document.fonts.ready);
  const sub=MODE==='final'?(p.group==='print'?'print':p.group==='logo'?'logos/png':p.group):'';
  fs.mkdirSync(`${OUT}/${sub}`,{recursive:true});
  await pg.locator(`[id="${p.name}"]`).screenshot({path:`${OUT}/${sub}/${p.name}.png`});
  if(MODE==='final'&&p.inches){
    const W=p.inches[0]*96,H=p.inches[1]*96,k=W/p.w;
    await pg.evaluate(([id,k])=>{const el=document.getElementById(id);document.body.innerHTML='';document.body.style.background='none';el.style.margin='0';el.style.zoom=k;document.body.appendChild(el);},[p.name,k]);
    await pg.pdf({path:`${OUT}/${sub}/${p.name}.pdf`,width:`${p.inches[0]}in`,height:`${p.inches[1]}in`,printBackground:true,pageRanges:'1'});
  }
  await pg.close();}
await b.close();})();
