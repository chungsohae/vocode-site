const {chromium}=require('playwright');
(async()=>{const [,,html,pdf,png]=process.argv;const b=await chromium.launch();const p=await b.newPage({viewport:{width:900,height:1200}});
await p.goto('file://'+html,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
await p.pdf({path:pdf,format:'A4',printBackground:true,preferCSSPageSize:true});
if(png){const secs=await p.$$('section.page');for(let i=0;i<secs.length;i++){await secs[i].screenshot({path:`${png}${String(i+1).padStart(2,'0')}.png`})}}
const ov=await p.$$eval('section.page',ss=>ss.map((s,i)=>{const t=s.getBoundingClientRect().top;let m=0;for(const c of s.children){if(c.classList.contains('folio')||c.classList.contains('running'))continue;m=Math.max(m,c.getBoundingClientRect().bottom-t)}return [i+1,Math.round(m)]}).filter(x=>x[1]>1123-78));
console.log('overflow pages',JSON.stringify(ov));await b.close()})();
