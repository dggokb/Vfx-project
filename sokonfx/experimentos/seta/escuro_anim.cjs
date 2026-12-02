// node escuro_anim.cjs saida.json -> a camada de fora (laranja-escuro, corte duro) com as pontas correndo da frente para trás:
// cada espinho nasce junto da ponta em V, cresce, escorre para trás balançando (cabelo ao vento / aura) e some atrás;
// os espinhos estão em fases diferentes, então sempre há uns nascendo e outros sumindo. A ponta em V e a haste ficam.
// Loop emendado de T segundos, desenhos a 24/s.
const fs=require('fs');const [out]=process.argv.slice(2);
const K=4,X=x=>x*K-558,Y=y=>(y-38)*K,ESC=[206,92,28];const T=.75,P=1/24,NF=Math.round(T/P);
const L=[];let n=0;
const hold=v=>({keys:v.map((x,i)=>({t:+(i*P).toFixed(4),v:x,i:{m:'lin'},o:{m:'hold'}}))});
const cam=sp=>L.push({id:'lr_e'+(n++),type:'sprite',name:'escuro',on:true,solo:false,start:0,end:T+.01,blend:'normal',opacity:1,glowL:0,glowLR:16,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{...sp,color:ESC,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
function esp(ax,ay,bx,by,hw){const AX=X(ax),AY=Y(ay),BX=X(bx),BY=Y(by),H=Math.hypot(BX-AX,BY-AY),base=H/87,phi=Math.atan2(AY-BY,AX-BX);
  cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size:128*base,x:AX+(BX-AX)*2/3,y:AY+(BY-AY)*2/3,scale:1,aspect:hw*K/(50.2*base),rot:phi*180/Math.PI+90})}
// a forma aprovada (escuro2): ponta em V, haste e 6 espinhos por lado. Cada espinho vira um FLUXO na própria direção:
// duas cópias dele correm da frente para trás ao longo do eixo do espinho (meio ciclo de diferença), nascendo dentro
// do V e sumindo na ponta. A silhueta fica a aprovada, mas as pontas estão sempre andando para trás.
esp(261,38,196,38,24);esp(40,38,214,38,6);
const ESP=[[140,23,220,6,7],[166,32,218,8,6],[132,13,216,5,5],[192,27,226,6,5],[176,17,224,6,5],[152,8,210,5,4]];
let s2=3;const r2=()=>{s2=(s2*16807)%2147483647;return s2/2147483647};
for(const sg of [-1,1])ESP.forEach(([ax,ad,bx,bd,hw],i)=>{
  const A=[X(ax),Y(38+sg*ad)],Bp=[X(bx),Y(38+sg*bd)],len=Math.hypot(A[0]-Bp[0],A[1]-Bp[1]),dx=(A[0]-Bp[0])/len,dy=(A[1]-Bp[1])/len;
  const base=len/87,size=128*base,aspect=hw*K/(50.2*base),rot=Math.atan2(dy,dx)*180/Math.PI+90,ph=r2(),D=.55*len;
  for(const c of [0,.5]){const xs=[],ys=[],sc=[];
    for(let f=0;f<=NF;f++){const u=((f%NF)/NF+c+ph)%1,off=D*(u-.35),k=u<.15?.4+.6*u/.15:u>.75?(1-u)/.25:1;
      const bx_=Bp[0]+dx*off,by_=Bp[1]+dy*off,ax_=bx_+dx*len*k,ay_=by_+dy*len*k;
      xs.push(ax_+(bx_-ax_)*2/3);ys.push(ay_+(by_-ay_)*2/3);sc.push(Math.max(.001,k))}
    cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size,x:hold(xs),y:hold(ys),scale:hold(sc),aspect,rot});}
});
const ids=L.map(l=>l.id);
const corte={id:'lr_corte',type:'postfx',name:'corte',blend:'normal',start:0,end:T+.01,targets:ids,
  fx:{effect:'pixelate',pxW:1116,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}};
const doc={id:'fx_seta_escuro_anim',name:'Flecha: camada de fora animada',comp:{w:1116,h:308,dur:T,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:[corte,...L]};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
