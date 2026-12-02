// node quadros_t.cjs efeito.json fps t0 t1 pasta -> quadros com alfa de t0 a t1
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [arq,fps,t0,t1,pasta]=process.argv.slice(2);fs.mkdirSync(pasta,{recursive:true});const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/Vfx-project/sokonfx/dist/SokonFX.html');
await p.evaluate(async()=>{el('kind').value='Arcadia (partículas)';el('kind').oninput({});await arcadiaEsperar()});
const us=await p.evaluate(async([f,fps,t0,t1])=>{const W=arcadia.janela,A=W.AFX;const d=await new Promise(r=>A.Model.loadEffectFile(f,r));
 const e=new A.Engine(),o=[];for(let t=t0;t<t1-1e-6;t+=1/fps){const q=W.document.createElement('canvas');q.width=d.comp.w;q.height=d.comp.h;
 e.render(d,t,q.getContext('2d'));o.push(q.toDataURL())}return o},[JSON.parse(fs.readFileSync(arq)),+fps,+t0,+t1]);
us.forEach((u,i)=>fs.writeFileSync(`${pasta}/${String(i).padStart(3,'0')}.png`,Buffer.from(u.split(',')[1],'base64')));console.log(us.length);await b.close()})();
