// node voa.cjs efeito.json saida.json -> a mesma flecha andando de verdade pela comp (cenário em escala de jogo):
// todas as camadas andam juntas; as partículas nascem no mundo e ficam para trás (rastro de brasas e riscos de verdade).
const fs=require('fs');const [inp,out]=process.argv.slice(2);const j=JSON.parse(fs.readFileSync(inp));const d=j.doc;
const W=4000,H=1467,T0=.15,T1=1.75,X0=-2600,X1=2300,Y=H*.05,DUR=2;
const vx=t=>t<=T0?X0:X0+(X1-X0)*Math.min(1,(t-T0)/(T1-T0));
const val=(v,t)=>{if(typeof v==='number')return v;const k=v.keys;let r=k[0].v;for(const q of k)if(q.t<=t+1e-9)r=q.v;return r};
const passos=[...Array(Math.round(DUR*60)+1)].map((_,i)=>i/60);const LOOP=d.comp.dur;
const rep=v=>typeof v==='number'?v:{keys:passos.map(t=>({t,v:val(v,t%LOOP),i:{m:'lin'},o:{m:'hold'}}))};
for(const l of d.layers){l.end=DUR;
  if(l.type==='sprite'){const s=l.sp;const x0=s.x,y0=s.y;
    s.x={keys:passos.map(t=>({t,v:val(x0,t%LOOP)+vx(t),i:{m:'lin'},o:{m:'lin'}}))};s.y={keys:passos.map(t=>({t,v:val(y0,t%LOOP)+Y,i:{m:'lin'},o:{m:'lin'}}))};
    s.scale=rep(s.scale);s.rot=rep(s.rot);l.opacity=rep(l.opacity);
    if(typeof l.opacity!=='number'){}}
  if(l.type==='emitter'){const e=l.em;const ox=typeof e.x==='number'?e.x:0;
    e.x={keys:[{t:0,v:X0+ox,i:{m:'lin'},o:{m:'lin'}},{t:T0,v:X0+ox,i:{m:'lin'},o:{m:'lin'}},{t:T1,v:X1+ox,i:{m:'lin'},o:{m:'lin'}}]};e.y=(e.y||0)+Y;
    e.rate={keys:[{t:0,v:e.rate,i:{m:'lin'},o:{m:'hold'}},{t:T1,v:0,i:{m:'lin'},o:{m:'hold'}}]};}
}
d.comp={...d.comp,w:W,h:H,dur:DUR};d.id+='_cena';
fs.writeFileSync(out,JSON.stringify(j));
