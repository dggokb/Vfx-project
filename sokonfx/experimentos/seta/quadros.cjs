// node quadros.cjs efeito.json fps pasta -> quadros PNG com alfa (fundo transparente) do efeito inteiro
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [arq,fps,pasta]=process.argv.slice(2);fs.mkdirSync(pasta,{recursive:true});const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/Vfx-project/sokonfx/dist/SokonFX.html');
await p.evaluate(async()=>{el('kind').value='Arcadia (partículas)';el('kind').oninput({});await arcadiaEsperar()});
const us=await p.evaluate(async([f,fps])=>{const W=arcadia.janela,A=W.AFX;const d=await new Promise(r=>A.Model.loadEffectFile(f,r));
 const n=Math.round(d.comp.dur*fps),o=[];for(let i=0;i<n;i++){const q=W.document.createElement('canvas');q.width=d.comp.w;q.height=d.comp.h;
 new A.Engine().render(d,i/fps+1e-4,q.getContext('2d'));o.push(q.toDataURL())}return o},[JSON.parse(fs.readFileSync(arq)),+fps]);
us.forEach((u,i)=>fs.writeFileSync(`${pasta}/${String(i).padStart(3,'0')}.png`,Buffer.from(u.split(',')[1],'base64')));console.log(us.length);await b.close()})();
