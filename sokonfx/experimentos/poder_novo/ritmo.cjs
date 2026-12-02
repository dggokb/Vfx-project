// node ritmo.cjs efeito.json fundo.png pasta -> quadros a 60/s no cenário, com o RITMO de anime: o tempo do desenho anda em passos
// (carga de 2 em 2, disparo de 1 em 1, voo de 2 em 2, impacto de 1 em 1 nos 6 primeiros e depois de 2 em 2; a 24 desenhos/s base).
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [arq,bg,pasta]=process.argv.slice(2);fs.mkdirSync(pasta,{recursive:true});const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/Vfx-project/sokonfx/dist/SokonFX.html');
await p.evaluate(async()=>{el('kind').value='Arcadia (partículas)';el('kind').oninput({});await arcadiaEsperar()});
const doc=JSON.parse(fs.readFileSync(arq)),BG='data:image/png;base64,'+fs.readFileSync(bg).toString('base64');
const TL=.35,TH=1.05,dur=doc.doc.comp.dur,n=Math.round(dur*60);
const passo=t=>{const um=1/24,dois=2/24;let s=dois;if((t>=TL&&t<TL+.12)||(t>=TH&&t<TH+.25))s=um;return Math.floor(t/s+1e-6)*s};
for(let i0=0;i0<n;i0+=12){
 const us=await p.evaluate(async([f,BG,ts])=>{const W=arcadia.janela,A=W.AFX;
  if(!window.__d){window.__d=await new Promise(r=>A.Model.loadEffectFile(f,r));const im=new Image();im.src=BG;await im.decode();window.__bg=im}
  const d=window.__d,o=[];for(const t of ts){const q=W.document.createElement('canvas');q.width=d.comp.w;q.height=d.comp.h;new A.Engine().render(d,t,q.getContext('2d'));
   const c=document.createElement('canvas');c.width=d.comp.w;c.height=d.comp.h;const x=c.getContext('2d');x.drawImage(window.__bg,0,0,c.width,c.height);x.drawImage(q,0,0);o.push(c.toDataURL())}
  return o},[doc,BG,[...Array(Math.min(12,n-i0))].map((_,k)=>passo((i0+k)/60))]);
 us.forEach((u,k)=>fs.writeFileSync(`${pasta}/${String(i0+k).padStart(3,'0')}.png`,Buffer.from(u.split(',')[1],'base64')));}
console.log(n);await b.close()})();
