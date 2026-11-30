// node fisica.cjs <elemento> saida.json -> o elemento como bola, pela física dele, na pintura aprovada (decisão 16):
// três tons recortados chapados (base escura, corpo, luz), halo por baixo. A bola "voa" para a direita: o vento
// relativo empurra o que é leve para trás (esquerda).
const fs=require('fs');const [el,out]=process.argv.slice(2);
const C=pts=>({pts:pts.map(([t,v])=>({t,v}))});
const cor=c=>({stops:[{t:0,c},{t:1,c}]});
const DUR=3.4;
const PAL={fogo:{esc:[86,12,4],med:[255,96,12],cla:[255,226,110],hal:[255,110,30]},
 agua:{esc:[8,34,96],med:[24,132,236],cla:[170,240,255],hal:[40,130,230]},
 gelo:{esc:[16,44,92],med:[104,176,238],cla:[236,250,255],hal:[120,190,245]},
 raio:{esc:[64,40,6],med:[255,196,30],cla:[255,252,214],hal:[255,206,70]}}[el];
const L=[];
const em=(o)=>({x:0,y:0,shape:'point',sx:0,sy:0,dir:'omni',angle:0,spread:0,speed:0,speedRnd:0,rate:0,bursts:[],seed:1,subStep:true,...o});
const pt=(o)=>({life:1,lifeRnd:0,render:'sprite',sprite:{kind:'shape',id:'dot',p:{}},size:20,sizeRnd:0,sizeOL:C([[0,1],[1,1]]),opacityOL:C([[0,1],[1,1]]),
  drag:0,gravX:0,gravY:0,rotRnd:0,spin:0,spinRnd:0,...o});
// um "tom": as mesmas partículas (mesma semente) com tamanho k e deslocamento (dx,dy), recortadas numa faixa chapada
function tom(nome,cor_,k,dx,dy,partes,forcas){
  const ids=[],ls=[];
  for(const [id,e,p] of partes){
    const l={id:`lr_${nome}_${id}`,type:'emitter',name:`${id} ${nome}`,blend:'normal',start:0,end:DUR,
      em:{...e,x:(e.x||0)+dx,y:(e.y||0)+dy,sx:(e.sx||0)*(e.shape==='ring'?1:k),sy:(e.sy||0)*(e.shape==='ring'?1:k)},pt:{...p,size:p.size*k,grad:cor(cor_)}};
    ids.push(l.id);ls.push(l);
  }
  const f=forcas?[{id:`lr_${nome}_forca`,type:'force',name:'força '+nome,on:true,solo:false,start:0,end:DUR,blend:'normal',opacity:1,targets:ids,
    ff:{fields:forcas.map((x,i)=>({id:'f'+i,on:true,falloff:.5,sx:200,sy:200,...x,x:(x.x||0)+dx,y:(x.y||0)+dy}))}}]:[];
  return [{id:`lr_${nome}_corte`,type:'postfx',name:'corte '+nome,blend:'normal',start:0,end:DUR,targets:ids,
    fx:{effect:'pixelate',pxW:512,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}},...f,...ls];
}
const halo=(sz,op)=>({id:'lr_halo',type:'emitter',name:'halo',blend:'add',start:0,end:DUR,em:em({rate:30,seed:2}),
  pt:pt({life:.5,sprite:{kind:'shape',id:'soft',p:{}},size:sz,opacityOL:C([[0,0],[.3,op],[1,0]]),grad:cor(PAL.hal)})});
let ord=[];
if(el==='fogo'){
  // FOGO: o ar quente sobe (empuxo), arrastado para trás pelo voo. Base calma, ponta rasgada (curl com turbRamp),
  // quente embaixo e no centro (branco/amarelo vive pouco), frio nas pontas (vermelho escuro vai mais longe).
  const base=(life,size,seed)=>[['chama',em({shape:'circle',sx:46,sy:40,dir:'omni',speed:60,speedRnd:.6,rate:150,seed}),
    pt({life,lifeRnd:.3,size,sizeRnd:.3,sprite:{kind:'shape',id:'flame',p:{}},alignVel:true,stretch:.9,
      sizeOL:C([[0,.5],[.2,1],[1,.2]]),drag:1.2,gravY:-420,gravX:-260,
      turbMode:'curl',turbAmp:1300,turbScale:55,turbOct:2,turbRise:140,turbRamp:.85,turbFreq:1.2})]];
  const nucleo=[['nucleo',em({shape:'circle',sx:12,sy:12,dir:'omni',speed:10,rate:60,seed:31}),pt({life:.3,size:46,sizeRnd:.2,turbAmp:60,turbFreq:3})]];
  const brasas=[['brasa',em({shape:'circle',sx:50,sy:40,dir:'omni',speed:80,speedRnd:.6,rate:10,seed:9}),
    pt({life:.9,lifeRnd:.3,size:7,sizeRnd:.4,sizeOL:C([[0,1],[1,.3]]),drag:.6,gravY:-260,gravX:-160,turbMode:'curl',turbAmp:900,turbScale:40,turbFreq:2})]];
  ord=[...tom('cla',PAL.cla,1,6,4,[...base(.22,46,5),...nucleo,...brasas]),
       ...tom('med',PAL.med,1,3,2,[...base(.45,62,5),...nucleo]),
       ...tom('esc',PAL.esc,1,0,0,[...base(.75,70,5),...nucleo]),halo(300,.14)];
}
if(el==='agua'){
  // ÁGUA: pesada e coesa. Uma massa que gira e ondula devagar (coesão = força para o centro, giro lento), as
  // gotas se soltam pela borda quando ela estica, saem alongadas na direção do voo e caem pela gravidade.
  const massa=[['massa',em({shape:'circle',sx:62,sy:62,dir:'omni',speed:30,speedRnd:.5,rate:110,seed:3}),
    pt({life:1.1,lifeRnd:.2,size:74,sizeRnd:.2,sizeOL:C([[0,.3],[.2,1],[.8,1],[1,.3]]),drag:2.5,turbAmp:200,turbFreq:.5})]];
  const gotas=[['gota',em({shape:'ring',sx:70,sy:10,dir:'out',speed:150,speedRnd:.5,rate:9,seed:7}),
    pt({life:.9,lifeRnd:.3,size:14,sizeRnd:.4,sizeOL:C([[0,.5],[.15,1],[1,.6]]),drag:.4,gravY:620,gravX:-120,stretch:1.2,alignVel:true})]];
  const F=[{mode:'collapse',strength:420,falloff:.3},{mode:'drive',strength:160,falloff:.6}];
  ord=[...tom('cla',PAL.cla,.4,14,-18,massa,F),
       ...tom('med',PAL.med,.82,5,-7,[...massa,...gotas],F),
       ...tom('esc',PAL.esc,1,0,0,[...massa,...gotas],F),halo(300,.12)];
}
if(el==='gelo'){
  // GELO: sólido, não flui. Cristais fixos em volta de um núcleo (não giram nem tremem), facetas pelos três
  // tons deslocados; brilho pisca nas faces; o que se mexe é a névoa fria, que é pesada e desce, arrastada para trás.
  const cristais=[['espinho',em({shape:'circle',sx:20,sy:20,dir:'out',speed:1400,speedRnd:.5,bursts:[{t:0,n:9}],seed:4}),
    pt({life:DUR+1,render:'trail',size:27,sizeRnd:.35,sizeOT:C([[0,1],[.6,.6],[1,0]]),drag:16})],
    ['nucleo',em({shape:'point',bursts:[{t:0,n:1}],seed:6}),pt({life:DUR+1,size:96,sprite:{kind:'shape',id:'poly',p:{}}})]];
  const brilho=[['brilho',em({shape:'circle',sx:70,sy:70,dir:'omni',rate:7,seed:8}),
    pt({life:.22,size:16,sizeRnd:.4,sprite:{kind:'shape',id:'star',p:{}},sizeOL:C([[0,0],[.4,1],[1,0]])})]];
  const nevoa={id:'lr_nevoa',type:'emitter',name:'névoa',blend:'normal',start:0,end:DUR,
    em:em({shape:'box',sx:70,sy:16,y:40,dir:'omni',speed:15,speedRnd:.5,rate:34,seed:12}),
    pt:pt({life:1.6,lifeRnd:.3,size:52,sizeRnd:.3,sprite:{kind:'shape',id:'smoke',p:{}},sizeOL:C([[0,.4],[1,1.3]]),
      opacityOL:C([[0,0],[.25,.55],[1,0]]),drag:.8,gravY:70,gravX:-80,turbMode:'curl',turbAmp:120,turbScale:70,rotRnd:1,spin:8,spinRnd:1,grad:cor([220,240,255])})};
  ord=[...tom('cla',PAL.cla,.45,6,-7,[...cristais,...brilho]),
       ...tom('med',PAL.med,.75,3,-3,cristais),
       ...tom('esc',PAL.esc,1,0,0,cristais),nevoa,halo(300,.12)];
}
if(el==='raio'){
  // RAIO: instantâneo. Cada arco nasce inteiro em um ou dois quadros (muito rápido e com freio, para de crescer e
  // fica parado), dura pouco e some de uma vez; aparece em rajadas, em outro lugar e com outra forma. Zigue-zague
  // forte e galhos. Núcleo pisca de tamanho.
  const tempos=[];let t=0;while(t<DUR){tempos.push({t:+t.toFixed(3),n:2+((t*97)|0)%2});t+=.09+((t*131)%1)*.06}
  const arcos=[['arco',em({shape:'circle',sx:12,sy:12,dir:'out',speed:2600,speedRnd:.25,bursts:tempos,seed:21,
      branch:{chance:14,spread:55,lifeScale:.7,sizeScale:.65,speedScale:.9,maxGen:2}}),
    pt({life:.2,lifeRnd:.25,render:'trail',size:11,sizeOT:C([[0,1],[.6,.8],[1,.25]]),drag:20,zigzag:6500,
      opacityOL:C([[0,1],[.55,1],[.6,.2],[.7,1],[1,0]])})]];
  const nucleo=[['nucleo',em({shape:'circle',sx:16,sy:16,dir:'omni',rate:140,seed:22}),
    pt({life:.05,size:40,sizeRnd:.5})]];
  ord=[...tom('cla',PAL.cla,.38,0,0,[...arcos,...nucleo]),
       ...tom('med',PAL.med,1,0,0,[...arcos,...nucleo]),
       ...tom('esc',PAL.esc,1.55,0,0,arcos),...tom('escn',PAL.esc,1.18,0,0,nucleo),halo(260,.16)];
}
const doc={id:'fx_fisica_'+el,name:'Física '+el,comp:{w:512,h:512,dur:DUR,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:ord};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
