// node render.cjs pasta t0 t1 fps a.json b.json ... -> quadros lado a lado (fundo cinza), um painel por efeito
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [pasta,t0,t1,fps,...arqs]=process.argv.slice(2);fs.mkdirSync(pasta,{recursive:true});
const b=await chromium.launch();const p=await b.newPage();const erros=[];p.on('pageerror',e=>erros.push(e.message));
await p.goto('file:///home/user/Vfx-project/sokonfx/dist/SokonFX.html');
await p.evaluate(async()=>{el('kind').value='Arcadia (partículas)';el('kind').oninput({});await arcadiaEsperar()});
const docs=arqs.map(a=>JSON.parse(fs.readFileSync(a)));const BG=process.env.BG?'data:image/png;base64,'+fs.readFileSync(process.env.BG).toString('base64'):null;
const n=Math.round((+t1-+t0)*+fps);
for(let i=0;i<n;i+=6){
 const us=await p.evaluate(async([fs_,t0,fps,i,n,BG])=>{let bgi=null;if(BG){bgi=new Image();bgi.src=BG;await bgi.decode()}const W=arcadia.janela,A=W.AFX;
  if(!window.__docs){window.__docs=[];for(const f of fs_)window.__docs.push(await new Promise(r=>A.Model.loadEffectFile(f,r)));window.__eng=window.__docs.map(()=>new A.Engine())}
  const out=[];
  for(let j=i;j<Math.min(i+6,n);j++){
   const S=320,c=document.createElement('canvas');c.width=S*window.__docs.length;c.height=S;const x=c.getContext('2d');x.fillStyle='#5a5a64';x.fillRect(0,0,c.width,c.height);if(bgi)for(let k=0;k<window.__docs.length;k++)x.drawImage(bgi,k*S,0,S,S);
   window.__docs.forEach((d,k)=>{const q=W.document.createElement('canvas');q.width=q.height=512;window.__eng[k].render(d,t0+j/fps,q.getContext('2d'));x.drawImage(q,96,96,320,320,k*S,0,S,S)});
   out.push(c.toDataURL())}
  return out},[docs,+t0,+fps,i,n,BG]);
 us.forEach((u,k)=>fs.writeFileSync(`${pasta}/${String(i+k).padStart(3,'0')}.png`,Buffer.from(u.split(',')[1],'base64')));
}
console.log(n,'quadros',erros.length?erros:'');await b.close()})();
