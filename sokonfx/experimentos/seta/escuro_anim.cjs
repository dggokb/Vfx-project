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
// fixos: ponta em V e haste
esp(261,38,214,38,17.5);esp(40,38,214,38,6);
// raiz das asas parada (curta): segura a massa e esconde os cantos do V
for(const sg of [-1,1]){const y=d=>38+sg*d;esp(178,y(20),216,y(6),9);esp(186,y(14),212,y(5),8);esp(196,y(25),214,y(8),7);esp(170,y(10),206,y(5),7);}
// espinhos que correm
let sd=5;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const NS=10;
for(const sg of [-1,1])for(let i=0;i<NS;i++){
  const ph=i/NS+(rnd()-.5)*.06,Lmax=65+rnd()*28,tilt=12+rnd()*12,hw=7+rnd()*3,wph=rnd()*Math.PI*2;
  const Hm=Lmax*K,base=Hm/87,size=128*base,aspect=hw*K/(50.2*base);
  const xs=[],ys=[],sc=[],rs=[];
  for(let f=0;f<=NF;f++){const u=((f%NF)/NF+ph+1)%1;
    const bxi=220-40*u,bdi=5+5*u;                                   // a base escorre ao longo da raiz da asa
    const k=Math.pow(Math.sin(Math.PI*u),.7);                         // nasce, cresce, some
    const ang=(tilt+6*u+5*Math.sin(2*Math.PI*(2*f/NF)+wph))*Math.PI/180;  // balança como cabelo ao vento e abre ao ir para trás
    const BX=X(bxi),BY=Y(38+sg*bdi),dx=-Math.cos(ang),dy=sg*Math.sin(ang),AX=BX+dx*Hm*k,AY=BY+dy*Hm*k;
    xs.push(AX+(BX-AX)*2/3);ys.push(AY+(BY-AY)*2/3);sc.push(Math.max(.001,k));rs.push(Math.atan2(AY-BY,AX-BX)*180/Math.PI+90)}
  cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size,x:hold(xs),y:hold(ys),scale:hold(sc),aspect,rot:hold(rs)});
}
const ids=L.map(l=>l.id);
const corte={id:'lr_corte',type:'postfx',name:'corte',blend:'normal',start:0,end:T+.01,targets:ids,
  fx:{effect:'pixelate',pxW:1116,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}};
const doc={id:'fx_seta_escuro_anim',name:'Flecha: camada de fora animada',comp:{w:1116,h:308,dur:T,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:[corte,...L]};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
