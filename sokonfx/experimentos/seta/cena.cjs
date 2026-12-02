// node cena.cjs efeito.json fundo.png fps pasta saidaW -> quadros do efeito sobre o fundo, reduzidos para saidaW
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [arq,bg,fps,pasta,ow]=process.argv.slice(2);fs.mkdirSync(pasta,{recursive:true});const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/Vfx-project/sokonfx/dist/SokonFX.html');
await p.evaluate(async()=>{el('kind').value='Arcadia (partículas)';el('kind').oninput({});await arcadiaEsperar()});
const doc=JSON.parse(fs.readFileSync(arq)),BG='data:image/png;base64,'+fs.readFileSync(bg).toString('base64');
const n=Math.round(doc.doc.comp.dur*fps);
for(let i0=0;i0<n;i0+=10){
 const us=await p.evaluate(async([f,BG,fps,i0,n,ow])=>{const W=arcadia.janela,A=W.AFX;
  if(!window.__d){window.__d=await new Promise(r=>A.Model.loadEffectFile(f,r));window.__e=new A.Engine();const im=new Image();im.src=BG;await im.decode();window.__bg=im}
  const d=window.__d,o=[];for(let i=i0;i<Math.min(i0+10,n);i++){const q=W.document.createElement('canvas');q.width=d.comp.w;q.height=d.comp.h;window.__e.render(d,i/fps,q.getContext('2d'));
   const c=document.createElement('canvas');c.width=ow;c.height=Math.round(ow*d.comp.h/d.comp.w);const x=c.getContext('2d');x.drawImage(window.__bg,0,0,c.width,c.height);x.drawImage(q,0,0,c.width,c.height);o.push(c.toDataURL())}
  return o},[doc,BG,+fps,i0,n,+ow]);
 us.forEach((u,k)=>fs.writeFileSync(`${pasta}/${String(i0+k).padStart(3,'0')}.png`,Buffer.from(u.split(',')[1],'base64')));}
console.log(n);await b.close()})();
