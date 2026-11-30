// node lanca2.cjs <fogo|agua|gelo|raio> saida.json -> poder de jogo de luta com forma própria, feito da física do elemento.
// fogo: cometa | água: projétil em espiral | gelo: espinhos brotando do chão | raio: serpente de raio.
const fs=require('fs');const [el,out]=process.argv.slice(2);
const C=pts=>({pts:pts.map(([t,v])=>({t,v}))});
const cor=c=>({stops:[{t:0,c},{t:1,c}]});
const W=1200,H=440,DUR=1.7,T0=.06,TH=1.0,X0=-250,X1=230,V=(X1-X0)/(TH-T0),G=180;
const PAL={fogo:{esc:[86,12,4],med:[255,96,12],cla:[255,226,110],hal:[255,110,30]},
 agua:{esc:[8,34,96],med:[24,132,236],cla:[170,240,255],hal:[40,130,230]},
 gelo:{esc:[16,44,92],med:[104,176,238],cla:[236,250,255],hal:[120,190,245]},
 raio:{esc:[64,40,6],med:[255,196,30],cla:[255,252,214],hal:[255,206,70]}}[el];
const EXT={fogo:{ban:[176,28,6],luz:[255,252,236]},agua:{ban:[14,78,168],luz:[250,255,255]},gelo:{ban:[50,100,170],luz:[255,255,255]},raio:{ban:[210,120,10],luz:[255,255,255]}}[el];
const lin=p=>({keys:p.map(([t,v])=>({t:+t.toFixed(4),v,i:{m:'lin'},o:{m:'lin'}}))});
const hold=p=>({keys:p.map(([t,v])=>({t:+t.toFixed(4),v,i:{m:'lin'},o:{m:'hold'}}))});
const hx=t=>t<T0?X0:X0+(X1-X0)*Math.min(1,(t-T0)/(TH-T0));
const bx=()=>lin([[0,X0],[T0,X0],[TH,X1]]);
const emV=r=>hold([[0,0],[T0,r],[TH,0]]);
const em=o=>({x:0,y:0,shape:'point',sx:0,sy:0,dir:'omni',angle:0,spread:0,speed:0,speedRnd:0,rate:0,bursts:[],seed:1,subStep:true,...o});
const pt=o=>({life:1,lifeRnd:0,render:'sprite',sprite:{kind:'shape',id:'dot',p:{}},size:20,sizeRnd:0,sizeOL:C([[0,1],[1,1]]),opacityOL:C([[0,1],[1,1]]),
  drag:0,gravX:0,gravY:0,rotRnd:0,spin:0,spinRnd:0,...o});
const sc=(v,k)=>typeof v==='number'?v*k:v&&v.keys?{keys:v.keys.map(q=>({...q,v:q.v*k}))}:v;
const sh=(v,d)=>v&&v.keys?{keys:v.keys.map(q=>({...q,v:q.v+d}))}:(v||0)+d;
let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
function tom(nome,cor_,k,dx,dy,partes,trans){
  const ids=[],ls=[];
  for(const [id,e,p] of partes){
    const l={id:`lr_${nome}_${id}`,type:'emitter',name:`${id} ${nome}`,blend:'normal',start:0,end:DUR,
      em:{...e,x:sh(e.x,dx),y:sh(e.y,dy),sx:sc(e.sx||0,k),sy:sc(e.sy||0,k),...(e.sub?{sub:{...e.sub,pt:{...e.sub.pt,size:e.sub.pt.size*k,grad:cor(cor_)}}}:{})},
      pt:{...p,size:p.size*k,grad:cor(cor_),...(trans?{opacityOL:C([[0,trans],[1,trans]])}:{})}};
    ids.push(l.id);ls.push(l);
  }
  if(trans)return ls;
  return [{id:`lr_${nome}_corte`,type:'postfx',name:'corte '+nome,blend:'normal',start:0,end:DUR,targets:ids,
    fx:{effect:'pixelate',pxW:W,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}},...ls];
}
const halo=(sz,op,alvo,x=bx(),y=0)=>[{id:'lr_halo',type:'emitter',name:'halo',blend:'add',start:0,end:DUR,em:em({x,y,rate:emV(60),seed:2}),
  pt:pt({life:.12,sprite:{kind:'shape',id:'soft',p:{}},size:sz,opacityOL:C([[0,op],[1,0]]),grad:cor(PAL.hal)})},
  {id:'lr_halo_alvo',type:'emitter',name:'halo alvo',blend:'add',start:0,end:DUR,em:em({x:X1,bursts:[{t:TH,n:1}],seed:3}),
  pt:pt({life:.3,sprite:{kind:'shape',id:'soft',p:{}},size:alvo,sizeOL:C([[0,.6],[1,1.3]]),opacityOL:C([[0,op*2],[1,0]]),grad:cor(PAL.hal)})}];
let ord=[];
const corte_anel=ids=>({id:'lr_corte_anel',type:'postfx',name:'corte anel',blend:'normal',start:0,end:DUR,targets:ids,
  fx:{effect:'pixelate',pxW:W,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}});
const laminas=(id,r,s,life,rate,seed,sprite='flame',stretch=1.1,abre=120)=>[id,em({x:bx(),shape:'circle',sx:r,sy:r,dir:'dir',angle:180,spread:abre,speed:260,speedRnd:.4,rate:emV(rate),seed}),
  pt({life,lifeRnd:.3,size:s,sizeRnd:.3,sprite:{kind:'shape',id:sprite,p:{}},alignVel:true,stretch,sizeOL:C([[0,1],[1,.35]]),drag:2})];
const luz=(s,dx,dy)=>({id:'lr_luz',type:'emitter',name:'ponto de luz',blend:'normal',start:0,end:DUR,
  em:em({x:sh(bx(),dx),y:dy,shape:'circle',sx:4,sy:4,dir:'dir',angle:0,speed:V,rate:emV(160),seed:77}),pt:pt({life:.05,size:s,sprite:{kind:'shape',id:'flame',p:{}},rot:-90,grad:cor(EXT.luz)})});
const impacto=(y=0,esc=1)=>[['laminas',em({x:X1,y,shape:'circle',sx:14*esc,sy:14*esc,dir:'out',speed:2400*esc,speedRnd:.45,bursts:[{t:TH,n:12}],seed:91}),
    pt({life:.12,lifeRnd:.3,render:'trail',size:30*esc,sizeRnd:.4,sizeOT:C([[0,0],[.7,1],[1,0]]),drag:14})],
  ['nucleo_imp',em({x:X1,y,shape:'circle',sx:20*esc,sy:20*esc,dir:'out',speed:300,bursts:[{t:TH,n:6}],seed:92}),
    pt({life:.07,size:120*esc,sizeRnd:.3,sizeOL:C([[0,1],[1,.3]]),drag:8})]];

if(el==='fogo'){
  // COMETA: cabeça redonda e densa que anda com a bola (nasce na velocidade dela, vive pouco: fica na frente);
  // a cauda nasce na cabeça quase parada no ar: a cabeça se afasta e ela fica para trás, afinando com a idade e subindo
  // (empuxo); a ponta da cauda rasga (curl cresce com a idade). Quente vive menos: claro perto da cabeça, escuro na ponta.
  const cabeca=(s)=>['cabeca',em({x:bx(),shape:'circle',sx:46,sy:46,dir:'dir',angle:0,speed:V,rate:emV(220),seed:3}),pt({life:.07,lifeRnd:.3,size:s,sizeRnd:.15})];
  const cauda=(life,s,seed)=>['cauda',em({x:bx(),shape:'circle',sx:52,sy:58,dir:'dir',angle:180,spread:24,speed:90,speedRnd:.5,rate:emV(240),seed}),
    pt({life,lifeRnd:.25,size:s,sizeRnd:.2,sprite:{kind:'shape',id:'flame',p:{}},alignVel:true,stretch:1.4,sizeOL:C([[0,1],[.5,.7],[1,.05]]),
      drag:1.5,gravY:-380,turbMode:'curl',turbAmp:900,turbScale:45,turbOct:2,turbRise:120,turbRamp:.9,turbFreq:1.4})];
  const brasa=['brasa',em({x:bx(),shape:'circle',sx:30,sy:30,dir:'dir',angle:180,spread:70,speed:160,speedRnd:.6,rate:emV(22),seed:9}),
    pt({life:.6,lifeRnd:.3,size:7,sizeRnd:.4,sizeOL:C([[0,1],[1,.3]]),drag:2,gravY:-260,turbMode:'curl',turbAmp:700,turbScale:40,turbFreq:2})];
  const estouro=(life,s)=>['estouro',em({x:X1,shape:'circle',sx:20,sy:20,dir:'out',speed:620,speedRnd:.5,bursts:[{t:TH,n:80}],seed:41}),
    pt({life,lifeRnd:.35,size:s,sizeRnd:.35,sprite:{kind:'shape',id:'flame',p:{}},alignVel:true,stretch:.5,sizeOL:C([[0,.7],[.2,1],[1,.15]]),
      drag:4,gravY:-500,turbMode:'curl',turbAmp:900,turbScale:45,turbFreq:1.4,turbRamp:.6})];
  const L=(life,s=96)=>laminas('lam',40,s,life,260,17,'flame',1.3,140);
  const corte=laminas('corte',34,40,.06,70,23,'flame',1.6,60);
  ord=[luz(30,26,-22),
       ...tom('cortef',PAL.esc,1,0,4,[corte]),
       ...tom('cla',PAL.cla,.5,16,-14,[cabeca(70),L(.07,120),cauda(.12,104,5),brasa,estouro(.2,86),...impacto()]),
       ...tom('med',PAL.med,.8,6,-6,[cabeca(100),L(.11),cauda(.24,104,5),estouro(.34,86),...impacto()]),
       ...tom('ban',EXT.ban,.95,-2,2,[cabeca(100),L(.14),cauda(.34,104,5),estouro(.46,86),...impacto()]),
       ...tom('esc',PAL.esc,1.06,-8,8,[cabeca(100),L(.17),cauda(.46,104,5),estouro(.56,86),...impacto()]),...halo(420,.14,600)];
}

if(el==='agua'){
  // PROJÉTIL EM ESPIRAL: bala d'água na frente (massa que anda com ela); dois fios saem da bala girando em hélice
  // (y em seno, um oposto ao outro), nascem parados no ar e ficam: a esteira atrás vira água torcida, que afina e
  // solta gotas que caem. Alvo: a bala espirra e cai (água não quica nem some).
  const A=50,P=.2,ys=s=>{const k=[];for(let t=0;t<=TH+.001;t+=.01)k.push([t,s*A*Math.sin(2*Math.PI*t/P)*Math.min(1,Math.max(0,(t-T0)/.1))]);return lin(k)};
  const bala=['bala',em({x:bx(),shape:'circle',sx:50,sy:40,dir:'dir',angle:0,speed:V,rate:emV(260),seed:3}),pt({life:.08,lifeRnd:.3,size:96,stretch:.7,alignVel:true,sizeRnd:.15})];
  const fio=(s,seed)=>['fio'+seed,em({x:bx(),y:ys(s),shape:'point',dir:'dir',angle:0,speed:V*.18,rate:emV(260),seed}),
    pt({life:.34,lifeRnd:.1,size:30,sizeOL:C([[0,1],[.6,.6],[1,.15]]),drag:3})];
  const gota=['gota',em({x:bx(),shape:'circle',sx:60,sy:60,dir:'dir',angle:200,spread:60,speed:180,speedRnd:.5,rate:emV(26),seed:7}),
    pt({life:.7,lifeRnd:.3,size:11,sizeRnd:.4,sizeOL:C([[0,.6],[.15,1],[1,.6]]),drag:1,gravY:1000,stretch:1,alignVel:true})];
  const respingo=['respingo',em({x:X1,shape:'circle',sx:26,sy:34,dir:'dir',angle:180,spread:170,speed:760,speedRnd:.5,bursts:[{t:TH,n:80}],seed:43}),
    pt({life:.7,lifeRnd:.3,size:24,sizeRnd:.5,sizeOL:C([[0,.7],[.15,1],[1,.5]]),drag:1,gravY:1300,stretch:1,alignVel:true})];
  const lencol=['lencol',em({x:X1,shape:'circle',sx:30,sy:80,dir:'dir',angle:180,spread:140,speed:420,speedRnd:.4,bursts:[{t:TH,n:60}],seed:44}),
    pt({life:.24,lifeRnd:.3,size:100,sizeRnd:.3,sizeOL:C([[0,1],[1,.2]]),drag:3,gravY:600})];
  const B=(s)=>['bala',em({x:bx(),shape:'circle',sx:34,sy:30,dir:'dir',angle:0,speed:V,rate:emV(260),seed:3}),pt({life:.08,lifeRnd:.3,size:s,stretch:2.6,alignVel:true,sizeRnd:.15})];
  const L=(life,s=34)=>laminas('lam',36,s,life,300,17,'dot',8,70);
  const corte=laminas('corte',30,22,.06,80,23,'dot',3,40);
  ord=[luz(22,24,-18),

       ...tom('cla',PAL.cla,.45,16,-12,[B(40),L(.06,26),fio(1,11),fio(-1,12),...impacto()]),
       ...tom('med',PAL.med,.82,6,-6,[B(60),L(.1),fio(1,11),fio(-1,12),gota,respingo,lencol,...impacto()]),
       ...tom('ban',EXT.ban,.95,-2,2,[B(60),L(.13),fio(1,11),fio(-1,12),gota,respingo,lencol,...impacto()]),
       ...tom('esc',PAL.esc,1.06,-8,8,[B(60),L(.16),fio(1,11),fio(-1,12),gota,respingo,lencol,...impacto()]),...halo(380,.12,560)];
}

if(el==='gelo'){
  // ESPINHOS NO CHÃO: o gelo cresce do chão em fileira da mão até o adversário (cada espinho brota de uma vez, passa
  // um pouco do tamanho e assenta, como cristal que trinca), crescendo de tamanho; no adversário, um feixe de espinhos
  // grandes. Depois cada espinho estilhaça em cacos duros que caem. Translúcido: base e corpo a 60-70%, reflexo opaco.
  // No pé de cada espinho, névoa fria rente ao chão e lascas que pulam.
  const N=8,esp=[];
  for(let i=0;i<N;i++){const f=i/(N-1);esp.push({x:-170+(X1-30+170)*f+(rnd()-.5)*16,h:110+180*f+rnd()*30,lean:(rnd()-.5)*22,t:T0+.1+(TH-.1-T0)*f,v:(rnd()*4)|0})}
  esp.push({x:X1+10,h:420,lean:-10,t:TH,v:1},{x:X1-44,h:300,lean:-28,t:TH+.03,v:2},{x:X1+66,h:330,lean:22,t:TH+.04,v:3});
  const QUEBRA=.42,sprites=[];
  const tons=[['luz',EXT.luz,.5,7,1,.08],['fac',PAL.cla,.9,-7,.75,.1],['cla',PAL.cla,.72,5,1,.3],['med',PAL.med,.94,2,.85,.72],['ban',EXT.ban,1,-2,.9,.9],['esc',PAL.esc,1.08,-6,.95,1.05]];
  for(const [nome,c,k,dx,op,asp] of tons)esp.forEach((e,i)=>{
    const th=e.lean*Math.PI/180,X=[],Y=[],Sc=[],h=e.h*k;
    const curva=[[0,0],[e.t,0],[e.t+.05,1.12],[e.t+.1,1],[e.t+QUEBRA,1]];
    for(const [t,s] of curva){X.push([t,e.x+dx+Math.sin(th)*h*s/2]);Y.push([t,G+14-Math.cos(th)*h*s/2]);Sc.push([t,s])}
    sprites.push({id:`lr_${nome}_esp${i}`,type:'sprite',name:`espinho ${nome} ${i}`,on:true,solo:false,start:0,end:e.t+QUEBRA,blend:'normal',
      opacity:op,glowL:0,glowLR:24,fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,
      sp:{sprite:{kind:'shape',id:'shard',p:{var:e.v}},size:h*asp,x:lin(X),y:lin(Y),scale:lin(Sc),aspect:1/asp,rot:e.lean-90,color:c,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
  });
  esp.forEach((e,i)=>{const th=e.lean*Math.PI/180,tip=[e.x+Math.sin(th)*e.h*.95,G+14-Math.cos(th)*e.h*.95];
    for(const [j,r0,L] of [[0,0,1],[1,90,.55]])sprites.unshift({id:'lr_ponta'+i+'_'+j,type:'sprite',name:'ponta '+i,on:true,solo:false,start:e.t+.04,end:e.t+.16,blend:'add',opacity:lin([[0,1],[.12,0]]),glowL:0,glowLR:24,
      fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{sprite:{kind:'shape',id:'streak',p:{}},size:(30+e.h*.22)*L,x:tip[0],y:tip[1],scale:lin([[0,.4],[.04,1.1],[.12,.5]]),aspect:1,rot:r0+e.lean,color:EXT.luz,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}})});
  const pe=esp.map(e=>({t:e.t,x:e.x,h:e.h}));
  const lasca=(s,seed)=>pe.map((e,i)=>['lasca'+i,em({x:e.x,y:G-6,shape:'line',sx:30,dir:'dir',angle:-90,spread:70,speed:300,speedRnd:.5,bursts:[{t:e.t,n:6}],seed:seed+i}),
    pt({life:.45,lifeRnd:.3,size:s,sizeRnd:.4,sprite:{kind:'shape',id:'shard',p:{}},drag:1,gravY:1400,rotRnd:1,spin:400,spinRnd:1})]);
  const caco=(s,seed)=>pe.map((e,i)=>['caco'+i,em({x:e.x,y:G-e.h*.45,shape:'box',sx:e.h*.12,sy:e.h*.42,dir:'out',speed:170,speedRnd:.6,bursts:[{t:e.t+QUEBRA,n:Math.round(5+e.h/20)}],seed:seed+i}),
    pt({life:.55,lifeRnd:.3,size:s,sizeRnd:.5,sprite:{kind:'shape',id:'shard',p:{}},drag:1,gravY:1500,rotRnd:1,spin:420,spinRnd:1})]);
  const nevoa={id:'lr_nevoa',type:'emitter',name:'névoa',blend:'normal',start:0,end:DUR,
    em:em({x:0,y:G-8,shape:'box',sx:4,sy:4,dir:'dir',angle:0,spread:180,speed:70,speedRnd:.6,bursts:[],seed:13}),
    pt:pt({life:1,lifeRnd:.3,size:50,sizeRnd:.3,sprite:{kind:'shape',id:'smoke',p:{}},sizeOL:C([[0,.4],[1,1.5]]),
      opacityOL:C([[0,0],[.2,.4],[1,0]]),drag:2,gravY:15,turbMode:'curl',turbAmp:80,turbScale:70,rotRnd:1,spin:8,spinRnd:1,grad:cor([220,240,255])})};
  const nevoas=pe.map((e,i)=>({...nevoa,id:'lr_nevoa'+i,em:{...nevoa.em,x:e.x,seed:13+i,bursts:[{t:e.t,n:5},{t:e.t+QUEBRA,n:3}]}}));
  ord=[...sprites,...tom('lcla',PAL.cla,.5,2,-3,[...lasca(26,60),...caco(36,80),...impacto(-20,.9)]),...tom('lmed',PAL.med,1,0,0,[...lasca(26,60),...caco(36,80)],.6),
       ...nevoas,{id:'lr_halo_alvo',type:'emitter',name:'halo alvo',blend:'add',start:0,end:DUR,em:em({x:X1,y:G-110,bursts:[{t:TH,n:1}],seed:3}),
       pt:pt({life:.3,sprite:{kind:'shape',id:'soft',p:{}},size:300,sizeOL:C([[0,.6],[1,1.3]]),opacityOL:C([[0,.2],[1,0]]),grad:cor(PAL.hal)})}];
}

if(el==='raio'){
  // SERPENTE: a cabeça do raio corre em zigue-zague (onda) da mão até o alvo; o corpo é o próprio raio, um caminho de
  // quinas secas da cauda até a cabeça, que muda a cada estalo (1-2 quadros) e some atrás; galhos curtos saem do corpo.
  // A cabeça é um núcleo piscando. Alvo: descarga, arcos grandes para todos os lados por um instante.
  const A=60,L=190,CAUDA=340,hy=x=>A*Math.sin((x-X0)/L*2*Math.PI)*Math.min(1,(x-X0)/60);
  const NN=16,dt=.05,ch=[...Array(NN)].map(()=>({x:[],y:[]})),gh=[...Array(4)].map(()=>({x:[],y:[]})),bu=[],gb=[];
  for(let t=T0;t<TH;t+=dt){const x1=hx(t),x0=Math.max(X0,x1-CAUDA),len=x1-x0;if(len<8)continue;
    const l=[];for(let i=0;i<NN;i++){const f=i/(NN-1),x=x0+len*f+(i&&i<NN-1?(rnd()-.5)*len/NN*.8:0);l.push([x,hy(x)+(i<NN-1?(rnd()-.5)*26:0)])}
    l.forEach(([x,y],i)=>{ch[i].x.push([t,x]);ch[i].y.push([t,y])});
    let [gx,gy]=l[(NN*.4+rnd()*NN*.4)|0];const ga=(rnd()<.5?-1:1)*(.9+rnd()*.6)+Math.PI*(rnd()<.5?0:1);
    for(let i=0;i<4;i++){if(i){gx+=Math.cos(ga+(rnd()-.5)*1.4)*24;gy+=Math.sin(ga+(rnd()-.5)*1.4)*24}gh[i].x.push([t,gx]);gh[i].y.push([t,gy])}
    bu.push({t:+t.toFixed(4),n:Math.round(len*1.1)});if(rnd()<.7)gb.push({t:+t.toFixed(4),n:24});}
  const pathEm=(nodes,bursts,seed)=>em({x:0,shape:'point',bursts,seed,path:{on:true,mode:'emit',closed:false,smooth:false,
    nodes:nodes.map(k=>({x:hold(k.x),y:hold(k.y)})),along:'even',jitter:0,aim:'none',attract:0,lock:0,flow:0,fast:true}});
  const corpo=['corpo',pathEm(ch,bu,40),pt({life:.06,size:15})],galho=['galho',pathEm(gh,gb,41),pt({life:.05,size:9})];
  // descarga no alvo (arcos radiais, como na física aprovada)
  function arco(nn,r0,r1,amp,tIni,tFim,dtt,prob){
    const bursts=[],c=[...Array(nn)].map(()=>({x:[],y:[]}));
    for(let t=tIni;t<tFim;t+=dtt){let a=rnd()*Math.PI*2,x=X1+Math.cos(a)*r0,y=Math.sin(a)*r0;const p=(r1-r0)/(nn-1);c[0].x.push([t,x]);c[0].y.push([t,y]);
      for(let i=1;i<nn;i++){const d=a+(rnd()*2-1)*amp;const s=p*(.55+rnd()*.9);x+=Math.cos(d)*s;y+=Math.sin(d)*s;c[i].x.push([t,x]);c[i].y.push([t,y])}
      if(rnd()<prob)bursts.push({t:+t.toFixed(4),n:Math.round(150*r1/140)})}
    return [c,bursts];}
  const desc=[];for(let k=0;k<5;k++){const [c,b]=arco(10,30,230+rnd()*70,1.0,TH,TH+.25,.06,.95);desc.push(['desc'+k,pathEm(c,b,50+k),pt({life:.07,size:14})])}
  const YN=lin([...Array(48)].map((_,i)=>{const t=T0+(TH-T0)*i/47;return [t,hy(hx(t))]}));
  const estrela=(s)=>['estrela',em({x:bx(),y:YN,shape:'circle',sx:8,sy:8,dir:'omni',speed:2600,speedRnd:.5,rate:emV(260),seed:24}),pt({life:.035,lifeRnd:.3,render:'trail',size:s,sizeRnd:.4,sizeOT:C([[0,0],[.5,1],[1,0]]),drag:18})];
  const nucleo=['nucleo',em({x:bx(),y:lin([...Array(48)].map((_,i)=>{const t=T0+(TH-T0)*i/47;return [t,hy(hx(t))]})),shape:'circle',sx:24,sy:24,dir:'dir',angle:0,speed:V,rate:emV(220),seed:22}),pt({life:.05,size:70,sizeRnd:.4})];
  const brilho=[corpo,galho,...desc].map(([id,e,p])=>({id:'lr_brilho_'+id,type:'emitter',name:'brilho '+id,blend:'add',start:0,end:DUR,em:e,
    pt:{...p,sprite:{kind:'shape',id:'soft',p:{}},size:p.size*2.2,opacityOL:C([[0,.22],[1,.22]]),grad:cor(PAL.hal)}}));
  ord=[{...luz(20,0,0),em:{...luz(20,0,0).em,y:YN}},
       ...tom('cla',PAL.cla,.5,0,0,[corpo,galho,...desc,nucleo,estrela(14),...impacto()]),
       ...tom('med',PAL.med,.8,0,0,[corpo,galho,...desc,nucleo,estrela(24),...impacto()]),
       ...tom('ban',EXT.ban,1,-3,3,[nucleo,estrela(30)]),
       ...tom('esc',PAL.esc,1.15,-6,6,[nucleo]),
       ...brilho,...halo(380,.16,640,bx(),lin([...Array(48)].map((_,i)=>{const t=T0+(TH-T0)*i/47;return [t,hy(hx(t))]})))];
}

// ANEL DE CHOQUE definido: elipse vertical (o choque é de frente para o golpe), borda dura (corte), três tons bem
// separados — borda escura por fora, corpo, brilho fino por dentro —, cresce rápido e some de uma vez.
const yA=el==='gelo'?-20:0;
const aneis=[['esc',PAL.esc,1.1,.3,-4],['med',PAL.med,1,.2,0],['cla',EXT.luz,.9,.07,3]].map(([n,c,k,th,dx])=>({id:'lr_anel_'+n,type:'sprite',name:'anel '+n,on:true,solo:false,start:TH,end:TH+.24,
  blend:'normal',opacity:hold([[0,1],[.2,0]]),glowL:0,glowLR:24,fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,
  sp:{sprite:{kind:'shape',id:'ring',p:{th}},size:330*k,x:X1+dx,y:yA,scale:lin([[0,.12],[.04,.62],[.1,.92],[.2,1.12]]),aspect:.42,rot:0,color:c,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}}));
ord=[corte_anel(aneis.map(a=>a.id)),aneis[2],aneis[1],aneis[0],...ord];
const doc={id:'fx_poder_'+el,name:'Poder '+el,comp:{w:W,h:H,dur:DUR,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:ord};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
