// node lanca.cjs <fogo|agua|gelo|raio> saida.json -> o poder lançado do elemento, pela física aprovada:
// sai da mão (x0) em T0, voa reto até o alvo (x1) em TH e se desfaz no alvo do jeito do elemento. O emissor anda de
// verdade: o que nasce fica no mundo, então o que é leve/solto fica para trás sozinho (sem vento falso).
const fs=require('fs');const [el,out]=process.argv.slice(2);
const C=pts=>({pts:pts.map(([t,v])=>({t,v}))});
const cor=c=>({stops:[{t:0,c},{t:1,c}]});
const W=1200,H=440,DUR=1.7,T0=.06,TH=1.0,X0=-250,X1=230,V=(X1-X0)/(TH-T0);
const PAL={fogo:{esc:[86,12,4],med:[255,96,12],cla:[255,226,110],hal:[255,110,30]},
 agua:{esc:[8,34,96],med:[24,132,236],cla:[170,240,255],hal:[40,130,230]},
 gelo:{esc:[16,44,92],med:[104,176,238],cla:[236,250,255],hal:[120,190,245]},
 raio:{esc:[64,40,6],med:[255,196,30],cla:[255,252,214],hal:[255,206,70]}}[el];
const lin=pairs=>({keys:pairs.map(([t,v])=>({t,v,i:{m:'lin'},o:{m:'lin'}}))});
const hold=pairs=>({keys:pairs.map(([t,v])=>({t,v,i:{m:'lin'},o:{m:'hold'}}))});
const bx=(dx=0)=>lin([[0,X0+dx],[T0,X0+dx],[TH,X1+dx]]);           // x da bola ao longo do tempo
const emV=r=>hold([[0,0],[T0,r],[TH,0]]);                             // taxa: liga na saída, desliga no alvo
const em=o=>({x:0,y:0,shape:'point',sx:0,sy:0,dir:'omni',angle:0,spread:0,speed:0,speedRnd:0,rate:0,bursts:[],seed:1,subStep:true,...o});
const pt=o=>({life:1,lifeRnd:0,render:'sprite',sprite:{kind:'shape',id:'dot',p:{}},size:20,sizeRnd:0,sizeOL:C([[0,1],[1,1]]),opacityOL:C([[0,1],[1,1]]),
  drag:0,gravX:0,gravY:0,rotRnd:0,spin:0,spinRnd:0,...o});
const sc=(v,k)=>typeof v==='number'?v*k:v&&v.keys?{keys:v.keys.map(q=>({...q,v:q.v*k}))}:v;
function tom(nome,cor_,k,dx,dy,partes,forcas,trans){
  const ids=[],ls=[];
  for(const [id,e,p] of partes){
    const ex=e.x&&e.x.keys?{keys:e.x.keys.map(q=>({...q,v:q.v+dx}))}:(e.x||0)+dx;
    const l={id:`lr_${nome}_${id}`,type:'emitter',name:`${id} ${nome}`,blend:'normal',start:0,end:DUR,
      em:{...e,x:ex,y:(e.y||0)+dy,sx:sc(e.sx||0,k),sy:sc(e.sy||0,k),...(e.sub?{sub:{...e.sub,pt:{...e.sub.pt,size:e.sub.pt.size*k,grad:cor(cor_)}}}:{})},
      pt:{...p,size:p.size*k,grad:cor(cor_),...(trans?{opacityOL:C([[0,trans],[1,trans]])}:{})}};
    ids.push(l.id);ls.push(l);
  }
  const f=forcas?[{id:`lr_${nome}_forca`,type:'force',name:'força '+nome,on:true,solo:false,start:0,end:DUR,blend:'normal',opacity:1,targets:ids,
    ff:{fields:forcas.map((x,i)=>({id:'f'+i,on:true,falloff:.5,sx:120,sy:120,...x,x:bx(dx),y:dy}))}}]:[];
  if(trans)return [...f,...ls];
  return [{id:`lr_${nome}_corte`,type:'postfx',name:'corte '+nome,blend:'normal',start:0,end:DUR,targets:ids,
    fx:{effect:'pixelate',pxW:W,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}},...f,...ls];
}
const halo=(sz,op,alvo)=>[{id:'lr_halo',type:'emitter',name:'halo',blend:'add',start:0,end:DUR,em:em({x:bx(),rate:emV(60),seed:2}),
  pt:pt({life:.12,sprite:{kind:'shape',id:'soft',p:{}},size:sz,opacityOL:C([[0,op],[1,0]]),grad:cor(PAL.hal)})},
  {id:'lr_halo_alvo',type:'emitter',name:'halo alvo',blend:'add',start:0,end:DUR,em:em({x:X1,bursts:[{t:TH,n:1}],seed:3}),
  pt:pt({life:.35,sprite:{kind:'shape',id:'soft',p:{}},size:alvo,sizeOL:C([[0,.6],[1,1.3]]),opacityOL:C([[0,op*2],[1,0]]),grad:cor(PAL.hal)})}];
let ord=[];
if(el==='fogo'){
  // voo: chama nasce na bola com parte da velocidade dela e o ar a freia: fica para trás e sobe (empuxo); base calma,
  // ponta rasgada (curl); quente vive pouco (perto da bola), frio vai mais longe (rastro de pontas escuras).
  const chama=(life,size,seed)=>['chama',em({x:bx(),shape:'circle',sx:40,sy:36,dir:'dir',angle:0,spread:70,speed:620,speedRnd:.3,rate:emV(260),seed}),
    pt({life,lifeRnd:.3,size,sizeRnd:.3,sprite:{kind:'shape',id:'flame',p:{}},alignVel:true,stretch:.6,sizeOL:C([[0,.6],[.2,1],[1,.2]]),
      drag:5,gravY:-520,turbMode:'curl',turbAmp:1300,turbScale:55,turbOct:2,turbRise:140,turbRamp:.85,turbFreq:1.2})];
  const nucleo=['nucleo',em({x:bx(),shape:'circle',sx:10,sy:10,dir:'dir',angle:0,speed:V*.9,rate:emV(140),seed:31}),pt({life:.05,size:64,sizeRnd:.2})];
  const brasa=['brasa',em({x:bx(),shape:'circle',sx:40,sy:36,dir:'dir',angle:0,spread:80,speed:500,speedRnd:.6,rate:emV(16),seed:9}),
    pt({life:.8,lifeRnd:.3,size:7,sizeRnd:.4,sizeOL:C([[0,1],[1,.3]]),drag:3,gravY:-300,turbMode:'curl',turbAmp:900,turbScale:40,turbFreq:2})];
  // alvo: a chama estoura para todos os lados e sobe
  const estouro=(life,size)=>['estouro',em({x:X1,shape:'circle',sx:24,sy:24,dir:'out',speed:520,speedRnd:.5,bursts:[{t:TH,n:70}],seed:41}),
    pt({life,lifeRnd:.35,size,sizeRnd:.35,sprite:{kind:'shape',id:'flame',p:{}},alignVel:true,stretch:.5,sizeOL:C([[0,.6],[.2,1],[1,.2]]),
      drag:4,gravY:-420,turbMode:'curl',turbAmp:1100,turbScale:50,turbFreq:1.4,turbRamp:.6})];
  ord=[...tom('cla',PAL.cla,1,5,3,[chama(.13,44,5),nucleo,brasa,estouro(.22,48)]),
       ...tom('med',PAL.med,1,2,1,[chama(.26,58,5),nucleo,estouro(.4,62)]),
       ...tom('esc',PAL.esc,1,0,0,[chama(.42,66,5),nucleo,estouro(.6,70)]),...halo(260,.16,420)];
}
if(el==='agua'){
  // voo: uma massa coesa que anda com a bola (nasce na velocidade dela, força para o centro que anda junto) e ondula;
  // gotas se soltam com menos velocidade, ficam para trás alongadas e caem.
  const massa=['massa',em({x:bx(),shape:'circle',sx:46,sy:46,dir:'dir',angle:0,speed:V,speedRnd:.04,rate:emV(200),seed:3}),
    pt({life:.32,lifeRnd:.2,size:68,sizeRnd:.2,sizeOL:C([[0,.4],[.25,1],[.8,1],[1,.4]]),turbAmp:260,turbFreq:.7})];
  const gota=['gota',em({x:bx(),shape:'circle',sx:50,sy:50,dir:'dir',angle:0,spread:70,speed:620,speedRnd:.35,rate:emV(22),seed:7}),
    pt({life:.8,lifeRnd:.3,size:13,sizeRnd:.4,sizeOL:C([[0,.6],[.15,1],[1,.6]]),drag:1.2,gravY:900,stretch:1.1,alignVel:true})];
  // alvo: a massa bate e espirra (água não quica nem some: espalha e cai)
  const respingo=['respingo',em({x:X1,shape:'circle',sx:30,sy:40,dir:'dir',angle:180,spread:170,speed:520,speedRnd:.5,bursts:[{t:TH,n:46}],seed:43}),
    pt({life:.75,lifeRnd:.3,size:17,sizeRnd:.5,sizeOL:C([[0,.7],[.15,1],[1,.5]]),drag:1,gravY:1300,stretch:1,alignVel:true})];
  const lencol=['lencol',em({x:X1,shape:'circle',sx:20,sy:50,dir:'dir',angle:180,spread:120,speed:260,speedRnd:.4,bursts:[{t:TH,n:40}],seed:44}),
    pt({life:.25,lifeRnd:.3,size:60,sizeRnd:.3,sizeOL:C([[0,1],[1,.2]]),drag:3,gravY:600})];
  const F=[{mode:'collapse',strength:900,falloff:.3},{mode:'drive',strength:220,falloff:.6}];
  ord=[...tom('cla',PAL.cla,.4,10,-12,[massa],F),
       ...tom('med',PAL.med,.82,4,-5,[massa,gota,respingo,lencol],F),
       ...tom('esc',PAL.esc,1,0,0,[massa,gota,respingo,lencol],F),...halo(240,.12,300)];
}
if(el==='gelo'){
  // voo: o cristal é sólido e viaja inteiro (camadas de imagem que andam juntas, girando devagar como corpo rígido),
  // cresce na saída da mão; lascas soltam com parte da velocidade, caem duras; a névoa fria nasce parada, fica para
  // trás e desce. Translúcido: base e corpo a 40-45%, reflexo opaco. Alvo: o cristal estilhaça em cacos que caem.
  let sd=11;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  const CR=[{a:0,L:150,w:1.5,v:0,r:0},...[...Array(9)].map((_,i)=>({a:i/9*360+rnd()*24,L:95+rnd()*80,w:.9+rnd()*.5,v:(rnd()*4|0),r:.34}))];
  const sprites=[];
  const tons=[['esc',PAL.esc,1.12,0,0,.62],['med',PAL.med,.8,1,-1,.6],['cla',PAL.cla,.3,3,-4,1]];
  for(const [nome,c,k,dx,dy,op] of tons.slice().reverse()){
    for(let i=0;i<CR.length;i++){
      const {a,L,w,v,r}=CR[i];const xs=[],ys=[],rs=[];
      for(let t=0;t<=TH+1e-9;t+=.05){const ang=(a+50*t)*Math.PI/180,g=Math.min(1,Math.max(0,(t-T0)/.14));
        const x=(t<T0?X0:X0+(X1-X0)*(t-T0)/(TH-T0))+Math.cos(ang)*L*r*g+dx,y=Math.sin(ang)*L*r*g+dy;xs.push([+t.toFixed(3),x]);ys.push([+t.toFixed(3),y]);rs.push([+t.toFixed(3),a+90+50*t])}
      sprites.push({id:`lr_${nome}_cristal${i}`,type:'sprite',name:`cristal ${nome} ${i}`,on:true,solo:false,start:0,end:TH+.02,blend:'normal',opacity:op,glowL:0,glowLR:24,
        fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,
        sp:{sprite:{kind:'shape',id:'shard',p:{var:v}},size:L*k*(nome==='cla'?1:1),x:lin(xs),y:lin(ys),
          scale:lin([[0,0],[T0,.1],[T0+.14,1],[TH,1]]),aspect:nome==='cla'?.28:.42*w,rot:lin(rs),color:c,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
    }
  }
  const lasca=(rate,size,seed)=>['lasca',em({x:bx(),shape:'circle',sx:44,sy:44,dir:'dir',angle:0,spread:80,speed:640,speedRnd:.4,rate:emV(rate),seed}),
    pt({life:.7,lifeRnd:.3,size,sizeRnd:.4,sprite:{kind:'shape',id:'shard',p:{}},drag:2.5,gravY:900,rotRnd:1,spin:300,spinRnd:1})];
  const caco=(n,size,seed)=>['caco',em({x:X1,shape:'circle',sx:40,sy:40,dir:'out',speed:460,speedRnd:.5,bursts:[{t:TH,n}],seed}),
    pt({life:.75,lifeRnd:.3,size,sizeRnd:.5,sprite:{kind:'shape',id:'shard',p:{}},drag:1.5,gravY:1300,rotRnd:1,spin:420,spinRnd:1})];
  const nevoa=(x,rate,bursts,seed)=>({id:'lr_nevoa'+seed,type:'emitter',name:'névoa',blend:'normal',start:0,end:DUR,
    em:em({x,shape:'circle',sx:40,sy:30,dir:'omni',speed:20,speedRnd:.5,rate,bursts,seed}),
    pt:pt({life:1.1,lifeRnd:.3,size:46,sizeRnd:.3,sprite:{kind:'shape',id:'smoke',p:{}},sizeOL:C([[0,.4],[1,1.4]]),
      opacityOL:C([[0,0],[.2,.45],[1,0]]),drag:1,gravY:90,turbMode:'curl',turbAmp:120,turbScale:70,rotRnd:1,spin:8,spinRnd:1,grad:cor([220,240,255])})});
  ord=[...sprites,
       ...tom('lcla',PAL.cla,.4,2,-3,[lasca(8,22,4),caco(26,30,46)]),
       ...tom('lmed',PAL.med,1,0,0,[lasca(8,22,4),caco(26,30,46)],null,.55),
       nevoa(bx(),emV(30),[],12),nevoa(X1,0,[{t:TH,n:16}],13),...halo(240,.1,320)];
}
if(el==='raio'){
  // voo: a bola é um núcleo que pisca; arcos de quinas secas estalam dela, aparecem inteiros, ficam 1-2 quadros e
  // somem (nascem parados no mundo: o arco anterior fica um instante para trás enquanto a bola anda);
  // alvo: descarga, arcos grandes para todos os lados por um instante.
  let sd=7;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
  function arco(nn,r0,r1,amp,tIni,tFim,dt,prob,fixo){
    const bursts=[],ch=[...Array(nn)].map(()=>({x:[],y:[]})),gch=[...Array(4)].map(()=>({x:[],y:[]}));
    for(let t=tIni;t<tFim;t+=dt){const tt=+t.toFixed(3);let a=rnd()*Math.PI*2,x=Math.cos(a)*r0,y=Math.sin(a)*r0;const l=[[x,y]];const p=(r1-r0)/(nn-1);
      for(let i=1;i<nn;i++){const d=a+(rnd()*2-1)*amp;const s=p*(.55+rnd()*.9);x+=Math.cos(d)*s;y+=Math.sin(d)*s;l.push([x,y])}
      l.forEach(([px,py],i)=>{ch[i].x.push([tt,px]);ch[i].y.push([tt,py])});
      let [gx,gy]=l[2+((rnd()*2)|0)];const ga=a+(rnd()<.5?-1:1)*(.5+rnd()*.5);
      for(let i=0;i<4;i++){if(i){const d=ga+(rnd()*2-1)*amp*.8;const s=p*(.5+rnd()*.6);gx+=Math.cos(d)*s;gy+=Math.sin(d)*s}gch[i].x.push([tt,gx]);gch[i].y.push([tt,gy])}
      if(rnd()<prob)bursts.push({t:tt,n:Math.round(150*r1/140)});}
    const mk=ks=>ks.map(k=>({x:hold(k.x),y:hold(k.y)}));
    return [{nodes:mk(ch),bursts,fixo},{nodes:mk(gch),bursts:bursts.map(b=>({t:b.t,n:Math.round(b.n*.4)})),fixo}];
  }
  const arcos=[];
  const add=(nome,[c,g],w)=>{for(const [id,cm,ww] of [[nome,c,w],[nome+'g',g,w*.65]])
    arcos.push([id,em({x:cm.fixo!=null?cm.fixo:bx(),shape:'point',bursts:cm.bursts,seed:40+arcos.length,
      path:{on:true,mode:'emit',closed:false,smooth:false,nodes:cm.nodes,along:'even',jitter:0,aim:'none',attract:0,lock:0,flow:0,fast:true}}),
      pt({life:.075,size:ww})])};
  for(let k=0;k<3;k++)add('voo'+k,arco(8,14,95+rnd()*25,1.0,T0,TH,.1,.8,null),7.5);
  for(let k=0;k<5;k++)add('alvo'+k,arco(10,20,190+rnd()*50,1.0,TH,TH+.25,.08,.95,X1),9);
  const nucleo=['nucleo',em({x:bx(),shape:'circle',sx:14,sy:14,dir:'dir',angle:0,speed:V*.9,rate:emV(170),seed:22}),pt({life:.05,size:36,sizeRnd:.5})];
  ord=[...tom('cla',PAL.cla,.45,0,0,[...arcos,nucleo]),
       ...tom('med',PAL.med,1,0,0,[...arcos,nucleo]),
       ...tom('esc',PAL.esc,2.0,0,0,arcos),...tom('escn',PAL.esc,1.18,0,0,[nucleo]),...halo(230,.18,460)];
}
const doc={id:'fx_lanca_'+el,name:'Poder lançado '+el,comp:{w:W,h:H,dur:DUR,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:ord};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
