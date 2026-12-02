// node anima.cjs base.json saida.json -> a flecha aprovada (seta6) em loop de voo: cada peça muda de desenho a 12 por segundo.
// As chamas esticam e encolhem com a BASE parada (a ponta é que mexe); as penas e asas também sobem e descem um pouco;
// o raio pulsa; a cabeça branca pisca leve. Loop de 0,5 s (6 desenhos), emendado.
const fs=require('fs');const [inp,out]=process.argv.slice(2);const j=JSON.parse(fs.readFileSync(inp));const d=j.doc;
const DUR=.5,PASSO=1/12,NK=Math.round(DUR/PASSO);
let sd=17;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const hold=v=>({keys:v.map((x,i)=>({t:+(i*PASSO).toFixed(4),v:x,i:{m:'lin'},o:{m:'hold'}}))});
const ciclo=(a,b)=>{const ph=rnd()*Math.PI*2,f=1+((rnd()*2)|0);return [...Array(NK+1)].map((_,i)=>{const t=(i%NK)/NK;return a+(b-a)*(.5+.5*Math.sin(2*Math.PI*f*t+ph)+(rnd()-.5)*.35)})};
for(const l of d.layers){const s=l.sp,c=s.color,branco=Math.min(...c)>190,id=s.sprite.id;l.end=DUR+.001;
  if(id==='poly'){s.scale=hold(ciclo(.96,1.04));l.opacity=hold(ciclo(.92,1));continue}
  const r=s.rot*Math.PI/180,ux=Math.cos(r),uy=Math.sin(r),meio=64*(s.size/128)*s.aspect;   // da base ao centro, com escala 1
  const bx=s.x-ux*meio,by=s.y-uy*meio;
  const raio=s.aspect>15||(s.size>200&&Math.abs(Math.abs(s.rot)-180)<3&&s.x<0);
  const [a,b]=raio?[.9,1.08]:branco?[.85,1.1]:[.75,1.15];
  const sc=ciclo(a,b),dy=raio?sc.map(()=>0):ciclo(-3,3);
  s.scale=hold(sc);s.x=hold(sc.map(k=>bx+ux*meio*k));s.y=hold(sc.map((k,i)=>by+uy*meio*k+dy[i]));
  l.opacity=hold(ciclo(l.opacity*.85,Math.min(1,l.opacity*1.05)));
}
d.comp.dur=DUR;d.id='fx_seta_voo';d.name='Flecha em voo (loop)';
fs.writeFileSync(out,JSON.stringify(j));
