// node fogo.cjs saida.json -> poder de fogo completo, pelas regras do guia (poder_guia.md):
// CARGA (0-.35): fagulhas convergem para a mão, de grande/fraco para pequeno/forte; clarão de 2-3 quadros antes do disparo.
// DISPARO (.35): estouro de chamas para a frente na mão. VOO (.35-1.05): cabeça = foco (massa que ferve, núcleo branco
// na frente, borda escura), línguas de cauda secundárias, brasas soltas. IMPACTO (1.05): clarão, estouro radial, anel, brasas.
// Camadas de cor do estilo: escura > média > clara > branca, cada uma com corte duro; halo e brasas sem corte (secundários).
const fs=require('fs');const [out]=process.argv.slice(2);
const C=pts=>({pts:pts.map(([t,v])=>({t,v}))}),cor=c=>({stops:[{t:0,c},{t:1,c}]});
const lin=p=>({keys:p.map(([t,v])=>({t:+t.toFixed(4),v,i:{m:'lin'},o:{m:'lin'}}))}),hold=p=>({keys:p.map(([t,v])=>({t:+t.toFixed(4),v,i:{m:'lin'},o:{m:'hold'}}))});
const W=1200,H=440,DUR=1.7,TL=.35,TH=1.05,X0=-215,X1=255,Y0=-8,V=(X1-X0)/(TH-TL);
const bx=(d=0)=>lin([[0,X0+d],[TL,X0+d],[TH,X1+d]]);
const em=o=>({x:0,y:Y0,shape:'point',sx:0,sy:0,dir:'dir',angle:0,spread:0,speed:0,speedRnd:0,rate:0,bursts:[],seed:1,subStep:true,...o});
const pt=o=>({life:1,lifeRnd:0,render:'sprite',sprite:{kind:'shape',id:'dot',p:{}},size:20,sizeRnd:0,sizeOL:C([[0,1],[1,1]]),opacityOL:C([[0,1],[1,1]]),drag:0,gravX:0,gravY:0,rotRnd:0,spin:0,spinRnd:0,...o});
const PAL={esc:[96,14,6],med:[242,92,14],cla:[255,198,70],br:[255,250,226]};
const TONS=[['esc',1,0,0],['med',.8,5,-1],['cla',.56,11,-3],['br',.3,15,-3]];   // escala, avanço para a frente, subida
const L=[];let sd=1;
function grupo(t,k,dx,dy,partes){const ids=[];
  const G=[];for(const [id,e,p] of partes(k)){const lid=`lr_${t}_${id}`;ids.push(lid);
    const ex=e.x&&e.x.keys?{keys:e.x.keys.map(q=>({...q,v:q.v+dx}))}:(e.x||0)+dx;
    G.push({id:lid,type:'emitter',name:`${id} ${t}`,blend:'normal',start:0,end:DUR,em:{...e,x:ex,y:(e.y??Y0)+dy,seed:e.seed+sd},pt:{...p,grad:cor(PAL[t])}});}
  L.push({id:'lr_corte_'+t,type:'postfx',name:'corte '+t,blend:'normal',start:0,end:DUR,targets:ids,
    fx:{effect:'pixelate',pxW:W,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}});L.push(...G);}
const chama=(o)=>pt({sprite:{kind:'shape',id:'flame',p:{taper:.45}},alignVel:true,stretch:.8,...o});
const partes=k=>[
  // CARGA: fagulhas de fora para dentro da mão (anel que fecha)
  ['carga',em({x:X0,shape:'ring',sx:120*k,sy:90*k,dir:'in',speed:420,speedRnd:.3,rate:hold([[0,180],[TL-.04,0]]),seed:3}),
    chama({life:.22,size:30*k,sizeOL:C([[0,.5],[.6,1],[1,.2]]),drag:2})],
  // núcleo da carga: cresce de pequeno a cheio
  ['nucleo_carga',em({x:X0,shape:'circle',sx:6,sy:6,dir:'omni',speed:20,rate:hold([[0,0],[.08,160],[TL,0]]),seed:5}),
    pt({life:.05,size:lin([[0,10*k],[.08,14*k],[TL,58*k]]).keys?58*k:58*k,sizeRnd:.25,sizeOL:C([[0,1],[1,.8]])})],
  // DISPARO: estouro para a frente
  ['disparo',em({x:X0+10,shape:'circle',sx:10,sy:10,angle:0,spread:55,speed:760,speedRnd:.45,bursts:[{t:TL,n:34}],seed:7}),
    chama({life:.13,lifeRnd:.3,size:40*k,sizeRnd:.3,sizeOL:C([[0,.6],[.25,1],[1,.1]]),drag:9})],
  // a massa precisa andar COM a bola: emissor com direção para a frente e velocidade V
  ['cabeca2',em({x:bx(),shape:'circle',sx:14*k,sy:14*k,angle:0,spread:6,speed:V,rate:hold([[0,0],[TL,260],[TH,0]]),seed:11}),
    pt({life:.07,lifeRnd:.3,size:66*k,sizeRnd:.2})],
  // línguas da cauda: nascem na cabeça, ficam para trás e sobem um pouco
  ['cauda',em({x:bx(-6),shape:'circle',sx:20*k,sy:22*k,angle:180,spread:26,speed:120,speedRnd:.5,rate:hold([[0,0],[TL,230],[TH,0]]),seed:13}),
    chama({life:.2*(1.4-k*.6),lifeRnd:.3,size:52*k,sizeRnd:.3,stretch:1.3,sizeOL:C([[0,1],[.55,.7],[1,.1]]),drag:1.5,gravY:-180,turbMode:'curl',turbAmp:700,turbScale:40,turbFreq:1.5})],
  // IMPACTO: estouro radial e línguas que sobem
  ['estouro',em({x:X1,shape:'circle',sx:14,sy:14,dir:'out',speed:880,speedRnd:.5,bursts:[{t:TH,n:46},{t:TH+.04,n:20}],seed:15}),
    chama({life:.2*(1.3-k*.4),lifeRnd:.35,size:56*k,sizeRnd:.35,sizeOL:C([[0,.6],[.2,1],[1,.1]]),drag:7,gravY:-260,turbMode:'curl',turbAmp:500,turbScale:40})],
  ['bola_impacto',em({x:X1,shape:'circle',sx:20,sy:20,dir:'omni',speed:60,bursts:[{t:TH,n:10}],seed:17}),
    pt({life:.12,lifeRnd:.3,size:110*k,sizeRnd:.3,sizeOL:C([[0,1],[1,.3]]),drag:4})]];
for(const [t,k,dx,dy] of TONS.slice().reverse())grupo(t,k,dx,dy,partes);
// clarões (branco puro, 2-3 quadros): antes do disparo e no impacto
const sprite=(id,o)=>L.push({id,type:'sprite',name:id,on:true,solo:false,blend:'add',glowL:0,glowLR:24,fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,...o,
  sp:{sprite:{kind:'shape',id:'soft',p:{}},scale:1,aspect:1,rot:0,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0,...o.sp}});
sprite('lr_clarao_carga',{start:TL-.05,end:TL,opacity:1,sp:{size:170,x:X0,y:Y0,color:[255,250,230]}});
sprite('lr_clarao_hit',{start:TH,end:TH+.05,opacity:1,sp:{size:330,x:X1,y:Y0,color:[255,250,230]}});
// anel de choque do impacto (cresce rápido e some)
L.push({id:'lr_anel',type:'sprite',name:'anel',on:true,solo:false,start:TH,end:TH+.16,blend:'normal',opacity:hold([[0,1],[.12,.6]]),glowL:.5,glowLR:12,fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,
  sp:{sprite:{kind:'shape',id:'ring',p:{th:.14}},size:300,x:X1,y:Y0,scale:lin([[0,.2],[.05,.75],[.16,1.15]]),aspect:.45,rot:0,color:PAL.cla,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
// secundários (sem corte): halo que acompanha, brasas
L.push({id:'lr_halo',type:'emitter',name:'halo',blend:'add',start:0,end:DUR,em:em({x:bx(10),rate:hold([[0,60],[TH,0]]),seed:19}),
  pt:pt({life:.1,sprite:{kind:'shape',id:'soft',p:{}},size:230,opacityOL:C([[0,.22],[1,0]]),grad:cor([255,120,30])})});
L.push({id:'lr_brasas',type:'emitter',name:'brasas',blend:'add',start:0,end:DUR,em:em({x:bx(),shape:'circle',sx:24,sy:24,angle:180,spread:70,speed:220,speedRnd:.6,rate:hold([[0,0],[TL,40],[TH,0]]),bursts:[{t:TH,n:40}],seed:21}),
  pt:pt({life:.45,lifeRnd:.4,size:7,sizeRnd:.6,sprite:{kind:'shape',id:'ember',p:{}},sizeOL:C([[0,1],[1,.2]]),drag:2.5,gravY:-120,turbMode:'curl',turbAmp:500,turbScale:40,grad:cor([255,214,140])})});
const ordem=[...L.filter(l=>/clarao|halo|brasas/.test(l.id)),L.find(l=>l.id==='lr_anel'),...L.filter(l=>!/clarao|halo|brasas|anel/.test(l.id))];
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc:{id:'fx_fogo_poder',name:'Poder de fogo',comp:{w:W,h:H,dur:DUR,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:ordem},tex:{}}));
