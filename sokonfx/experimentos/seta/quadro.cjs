// node quadro.cjs efeito.json t saida.png [r,g,b] -> um quadro do efeito no tamanho da comp, fundo liso
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [arq,t,out,bg]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/Vfx-project/sokonfx/dist/SokonFX.html');
await p.evaluate(async()=>{el('kind').value='Arcadia (partículas)';el('kind').oninput({});await arcadiaEsperar()});
const u=await p.evaluate(async([f,t,bg])=>{const W=arcadia.janela,A=W.AFX;const d=await new Promise(r=>A.Model.loadEffectFile(f,r));
 const q=W.document.createElement('canvas');q.width=d.comp.w;q.height=d.comp.h;new A.Engine().render(d,t,q.getContext('2d'));
 const o=W.document.createElement('canvas');o.width=q.width;o.height=q.height;const g=o.getContext('2d');g.fillStyle='rgb('+bg+')';g.fillRect(0,0,o.width,o.height);g.drawImage(q,0,0);return o.toDataURL()},[JSON.parse(fs.readFileSync(arq)),+t,bg||'71,71,71']);
fs.writeFileSync(out,Buffer.from(u.split(',')[1],'base64'));await b.close()})();
