// node render_largo.cjs pasta fps a.json b.json ... -> quadros: um painel largo (comp inteira) por efeito, um embaixo do outro
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [pasta,fps,...arqs]=process.argv.slice(2);fs.mkdirSync(pasta,{recursive:true});
const b=await chromium.launch();const p=await b.newPage();const erros=[];p.on('pageerror',e=>erros.push(e.message));
await p.goto('file:///home/user/Vfx-project/sokonfx/dist/SokonFX.html');
await p.evaluate(async()=>{el('kind').value='Arcadia (partículas)';el('kind').oninput({});await arcadiaEsperar()});
const docs=arqs.map(a=>JSON.parse(fs.readFileSync(a)));const BG=process.env.BG?'data:image/png;base64,'+fs.readFileSync(process.env.BG).toString('base64'):null;
const dur=docs[0].doc.comp.dur,n=Math.round(dur*+fps);
for(let i=0;i<n;i+=6){
 const us=await p.evaluate(async([fs_,fps,i,n,BG])=>{const W=arcadia.janela,A=W.AFX;let bgi=null;if(BG){bgi=new Image();bgi.src=BG;await bgi.decode()}
  if(!window.__docs){window.__docs=[];for(const f of fs_)window.__docs.push(await new Promise(r=>A.Model.loadEffectFile(f,r)));window.__eng=window.__docs.map(()=>new A.Engine())}
  const out=[];
  for(let j=i;j<Math.min(i+6,n);j++){
   const d0=window.__docs[0].comp,PW=960,PH=Math.round(PW*d0.h/d0.w);
   const c=document.createElement('canvas');c.width=PW;c.height=PH*window.__docs.length;const x=c.getContext('2d');x.fillStyle='#5a5a64';x.fillRect(0,0,c.width,c.height);
   window.__docs.forEach((d,k)=>{if(bgi)x.drawImage(bgi,0,k*PH,PW,PH);const q=W.document.createElement('canvas');q.width=d.comp.w;q.height=d.comp.h;window.__eng[k].render(d,j/fps,q.getContext('2d'));x.drawImage(q,0,k*PH,PW,PH)});
   out.push(c.toDataURL())}
  return out},[docs,+fps,i,n,BG]);
 us.forEach((u,k)=>fs.writeFileSync(`${pasta}/${String(i+k).padStart(3,'0')}.png`,Buffer.from(u.split(',')[1],'base64')));
}
console.log(n,'quadros',erros.length?erros:'');await b.close()})();
