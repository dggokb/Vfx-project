// node anima3.cjs base.json saida.json -> a PRÓPRIA FORMA se mexe: cada lâmina laranja (e cada farpa branca) vive um ciclo:
// nasce curta junto da cabeça, cresce até o tamanho aprovado, se solta e escorre para trás afinando e sumindo; uma cópia
// com meio ciclo de atraso cobre o vão. Assim a silhueta é a aprovada, mas está sempre escorrendo para trás.
// Desenhos a 24/s (hold). Loop de 0,8 s. Por cima: brasas/faíscas e riscos do raio.
const fs=require('fs');const [inp,out]=process.argv.slice(2);const j=JSON.parse(fs.readFileSync(inp));const d=j.doc;
const DUR=.8,P=1/24,N=Math.round(DUR/P)+1;
let sd=29;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const hold=v=>({keys:v.map((x,i)=>({t:+(i*P).toFixed(4),v:x,i:{m:'lin'},o:{m:'hold'}}))});
const novas=[];const PX=420,ASA=[0,-5,-9,-4,2,6,3,-2,-6,-3];
for(const l of d.layers){const s=l.sp,c=s.color,branco=Math.min(...c)>190;l.end=DUR+.01;
  if(s.sprite.id==='poly'){const tip=s.x+58*s.size/128,sc=[...Array(N)].map(()=>.96+rnd()*.08);   // ponta presa: cresce para trás
   s.scale=hold(sc);s.x=hold(sc.map(k=>tip-58*s.size*k/128));continue}
  const r=s.rot*Math.PI/180,ux=Math.cos(r),uy=Math.sin(r),meio=64*(s.size/128)*s.aspect,len=2*meio;
  const raio=s.aspect>15||(s.size>200&&s.x<0)||len>500;
  if(raio){s.scale=hold([...Array(N)].map(()=>.92+rnd()*.14));continue}
  if(branco){const bx0=s.x-ux*meio,by0=s.y-uy*meio,sc=[...Array(N)].map(()=>.9+rnd()*.15);   // farpas brancas da cabeça: só respiram, presas na base
    s.scale=hold(sc);s.x=hold(sc.map(k=>bx0+ux*meio*k));s.y=hold(sc.map(k=>by0+uy*meio*k));continue}
  const bx=s.x-ux*meio,by=s.y-uy*meio,op0=l.opacity,rot0=s.rot;
  const per=branco?.4:.4;                         // ciclo divide o loop
  const faz=(lay,ph)=>{const xs=[],ys=[],sc=[],op=[],rs=[];
    for(let i=0;i<N;i++){const u=((i*P)/per+ph)%1;let k,off,o;
      if(u<.2){k=.2+.8*(u/.2);off=0;o=op0}
      else if(u<.5){k=1;off=(u-.2)/.3*.15*len;o=op0}
      else{const w=(u-.5)/.5;k=1-.6*w;off=.15*len+w*.9*len;o=op0*(1-w*w)}
      // bater de asa: tudo gira em volta da cabeça (abre e fecha), troca seca a cada 2 desenhos
      const ab=branco?0:ASA[Math.floor(i/2)%ASA.length]*Math.sign(by||1);
      const bxx=bx+ux*off,byy=by+uy*off;let cx=bxx+ux*meio*k,cy=byy+uy*meio*k;
      const a=ab*Math.PI/180,dx=cx-PX,dy=cy;cx=PX+dx*Math.cos(a)-dy*Math.sin(a);cy=dx*Math.sin(a)+dy*Math.cos(a);
      xs.push(cx);ys.push(cy);sc.push(k);op.push(o);rs.push(rot0+ab)}
    lay.sp.x=hold(xs);lay.sp.y=hold(ys);lay.sp.scale=hold(sc);lay.opacity=hold(op);lay.sp.rot=hold(rs)};
  const ph=rnd();faz(l,ph);
  if(!branco&&s.size>60){const c2=JSON.parse(JSON.stringify(l));c2.id+='_b';faz(c2,(ph+.5)%1);novas.push(c2);}
}
d.layers=[...d.layers,...novas];
// brasas, faíscas e riscos por cima (partículas)
const C=pts=>({pts:pts.map(([t,v])=>({t,v}))}),cor=(a,b)=>({stops:[{t:0,c:a},{t:1,c:b||a}]});
const em=o=>({x:0,y:0,shape:'point',sx:0,sy:0,dir:'dir',angle:180,spread:0,speed:0,speedRnd:0,rate:0,bursts:[],seed:1,subStep:true,...o});
const pt=o=>({life:1,lifeRnd:0,render:'sprite',sprite:{kind:'shape',id:'dot',p:{}},size:20,sizeRnd:0,sizeOL:C([[0,1],[1,1]]),opacityOL:C([[0,1],[1,1]]),drag:0,gravX:0,gravY:0,rotRnd:0,spin:0,spinRnd:0,...o});
const P2=(id,e,p)=>({id:'lr_'+id,type:'emitter',name:id,blend:'add',start:0,end:DUR+.01,em:em(e),pt:pt(p)});
d.layers.unshift(
 P2('risco',{x:300,y:0,shape:'box',sx:20,sy:10,speed:3200,speedRnd:.3,rate:40,seed:31},{life:.18,lifeRnd:.3,size:14,sizeRnd:.4,sprite:{kind:'shape',id:'streak',p:{}},alignVel:true,stretch:3.5,opacityOL:C([[0,.9],[1,0]]),grad:cor([255,250,230])}),
 P2('brasa',{x:260,y:0,shape:'box',sx:80,sy:60,spread:40,speed:900,speedRnd:.6,rate:45,seed:41},{life:.45,lifeRnd:.4,size:9,sizeRnd:.6,sprite:{kind:'shape',id:'ember',p:{}},sizeOL:C([[0,1],[1,.2]]),opacityOL:C([[0,1],[.6,.8],[1,0]]),drag:4,turbMode:'curl',turbAmp:500,turbScale:40,grad:cor([255,230,170],[255,120,40])}),
 P2('faisca',{x:380,y:0,shape:'box',sx:40,sy:30,spread:26,speed:1800,speedRnd:.5,rate:25,seed:43},{life:.16,lifeRnd:.4,size:10,render:'trail',sizeOT:C([[0,0],[.5,1],[1,0]]),opacityOL:C([[0,1],[1,0]]),drag:5,grad:cor([255,255,240],[255,170,80])}));
d.comp.dur=DUR;d.id='fx_seta_voo3';
fs.writeFileSync(out,JSON.stringify(j));
