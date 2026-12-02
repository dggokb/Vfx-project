// node ajusta.cjs entrada.json saida.json segundos -> ajusta posição, tamanho, ângulo, cor, opacidade e brilho de cada
// camada para a imagem renderizada ficar o mais parecida possível com a referência (diferença por pixel), por subida de encosta.
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const [inp,out,seg]=process.argv.slice(2);const b=await chromium.launch();const p=await b.newPage();
await p.goto('file:///home/user/Vfx-project/sokonfx/dist/SokonFX.html');
await p.evaluate(async()=>{el('kind').value='Arcadia (partículas)';el('kind').oninput({});await arcadiaEsperar()});
const ref='data:image/png;base64,'+fs.readFileSync('/tmp/claude-0/-home-user/f9947400-06fd-547d-ab13-3f3ac1f6a27d/images/14.png').toString('base64');
const r=await p.evaluate(async([f,ref,seg])=>{const W=arcadia.janela,A=W.AFX;const d=await new Promise(r=>A.Model.loadEffectFile(f,r));
 const im=new Image();im.src=ref;await im.decode();const RW=im.width,RH=im.height;
 const rc=document.createElement('canvas');rc.width=RW;rc.height=RH;const rx=rc.getContext('2d');rx.drawImage(im,0,0);const R=rx.getImageData(0,0,RW,RH).data;const M=R.map((_,i)=>0);for(let i=0;i<R.length;i+=4)M[i]=Math.min(R[i],R[i+1],R[i+2])>205?0:1;
 const q=W.document.createElement('canvas');q.width=d.comp.w;q.height=d.comp.h;const qx=q.getContext('2d');
 const sm=document.createElement('canvas');sm.width=RW;sm.height=RH;const sx=sm.getContext('2d');sx.imageSmoothingQuality='high';
 const eng=new A.Engine();
 const loss=()=>{qx.setTransform(1,0,0,1,0,0);qx.clearRect(0,0,q.width,q.height);eng.render(d,.1,qx);
   sx.fillStyle='rgb(71,71,71)';sx.fillRect(0,0,RW,RH);sx.drawImage(q,0,0,RW,RH);const D=sx.getImageData(0,0,RW,RH).data;let s=0;
   for(let i=0;i<D.length;i+=4){if(!M[i])continue;const a=D[i]-R[i],b=D[i+1]-R[i+1],c=D[i+2]-R[i+2];s+=Math.abs(a)+Math.abs(b)+Math.abs(c)}return s/(RW*RH)};
 const sps=d.layers.filter(l=>l.type==='sprite');
 const campos=[];for(const l of sps){const s=l.sp;
   campos.push([s,'x',6],[s,'y',4],[s,'size',.06,'r'],[s,'aspect',.06,'r'],[s,'rot',2],[l,'opacity',.05,'c01'],[l,'glowL',.08,'c03']);
   if(Array.isArray(s.color))for(let k=0;k<3;k++)campos.push([s.color,k,8,'c255'])}
 let best=loss();const L0=best;let it=0,ok=0;const t0=performance.now();
 while(performance.now()-t0<seg*1000){it++;const n=1+(Math.random()<.3?2:0);const mud=[];
   for(let j=0;j<n;j++){const [o,k,st,m]=campos[(Math.random()*campos.length)|0];const v0=o[k];let v;
     const g=(Math.random()*2-1);
     if(m==='r')v=v0*(1+g*st);else v=v0+g*st;
     if(m==='c01')v=Math.min(1,Math.max(0,v));if(m==='c03')v=Math.min(3,Math.max(0,v));if(m==='c255')v=Math.min(255,Math.max(0,Math.round(v)));
     mud.push([o,k,v0]);o[k]=v}
   const L=loss();if(L<best){best=L;ok++}else for(const [o,k,v0] of mud.reverse())o[k]=v0;}
 return {doc:d,L0,best,it,ok}},[JSON.parse(fs.readFileSync(inp)),ref,+seg]);
console.log('erro',Math.round(r.L0),'->',Math.round(r.best),'iterações',r.it,'aceitas',r.ok);
const j=JSON.parse(fs.readFileSync(inp));j.doc.layers=r.doc.layers;fs.writeFileSync(out,JSON.stringify(j));await b.close()})();
