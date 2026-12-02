// node escuro.cjs saida.json -> SÓ a camada de fora: laranja-escuro, uma cor, uma silhueta (corte duro).
// Desenhada, não copiada: ponta em seta, haste fina para trás e espinhos de asa abrindo para trás em cima e embaixo.
// Coordenadas da imagem do dono (279x77, centro y=38, ponta x=260); comp 4x.
const fs=require('fs');const [out]=process.argv.slice(2);
const P=.1,NF=8,T=NF*P;const hold=v=>({keys:v.map((x,i)=>({t:+(i*P).toFixed(4),v:x,i:{m:'lin'},o:{m:'hold'}}))});
const K=4,X=x=>x*K-558,Y=y=>(y-38)*K,ESC=[206,92,28];const L=[];let n=0;
const cam=sp=>L.push({id:'lr_e'+(n++),type:'sprite',name:'escuro',on:true,solo:false,start:0,end:T+.01,blend:'normal',opacity:1,glowL:0,glowLR:16,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{...sp,color:ESC,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
function ch(x1,y1,x2,y2,h,tp=.2,v=0){const ax=X(x1),ay=Y(y1),bx=X(x2),by=Y(y2),C=Math.hypot(bx-ax,by-ay),a=Math.atan2(by-ay,bx-ax),sy=h*K/52,sx=C/110;
  cam({sprite:{kind:'shape',id:'flame',p:{var:v,taper:tp}},size:128*sy,x:ax+Math.cos(a)*64*sx,y:ay+Math.sin(a)*64*sx,scale:1,aspect:sx/sy,rot:a*180/Math.PI})}
function tri(xp,xb,h){const base=(xp-xb)*K/87;cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size:128*base,x:X(xp)-58*base,y:0,scale:1,aspect:(2*h*K)/(100*base),rot:90})}
// espinho triangular: ponta (ax,ay) e meio da base (bx,by) com meia-largura hw, tudo em coordenadas da imagem
function esp(ax,ay,bx,by,hw){const AX=X(ax),AY=Y(ay),BX=X(bx),BY=Y(by),H=Math.hypot(BX-AX,BY-AY),base=H/87,phi=Math.atan2(AY-BY,AX-BX);
  cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size:128*base,x:AX+(BX-AX)*2/3,y:AY+(BY-AY)*2/3,scale:1,aspect:hw*K/(50.2*base),rot:phi*180/Math.PI+90})}
// ponta da seta (aponta para a frente)
esp(261,38,196,38,24);
// haste fina para trás
esp(40,38,214,38,6);
// espinhos das asas: base escondida dentro da ponta, ponta para trás e para fora
for(const sg of [-1,1]){const y=d=>38+sg*d;
  (sg<0?null:esp(140,y(23),220,y(6),7));esp(166,y(32),218,y(8),6);esp(132,y(13),216,y(5),5);esp(192,y(27),226,y(6),5);esp(176,y(17),224,y(6),5);esp(152,y(8),210,y(5),4);}
// a ÚNICA mecha animada: a grande de cima. Mesmo tamanho; anda da direita para a esquerda ao longo da própria linha,
// saindo de dentro do V até passar do fim, e recomeça. 8 desenhos a 10/s.
{const ax=140,ad=23,bx=220,bd=6,hw=7;const A=[X(ax),Y(38-ad)],B=[X(bx),Y(38-bd)],len=Math.hypot(A[0]-B[0],A[1]-B[1]),dx=(A[0]-B[0])/len,dy=(A[1]-B[1])/len;
 const base=len/87,size=128*base,aspect=hw*K/(50.2*base),rot=Math.atan2(dy,dx)*180/Math.PI+90;const xs=[],ys=[],sc=[];
 for(let f=0;f<=NF;f++){const u=(f%NF)/NF,off=len*.55*u,k=u<.15?.5+.5*u/.15:u>.55?Math.max(.001,(1-u)/.45):1;
   const bx_=B[0]+dx*off,by_=B[1]+dy*off,ax_=bx_+dx*len*k,ay_=by_+dy*len*k;xs.push(ax_+(bx_-ax_)*2/3);ys.push(ay_+(by_-ay_)*2/3);sc.push(k)}
 cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size,x:hold(xs),y:hold(ys),scale:hold(sc),aspect,rot});}
const ids=L.map(l=>l.id);
const corte={id:'lr_corte',type:'postfx',name:'corte',blend:'normal',start:0,end:T+.01,targets:ids,
  fx:{effect:'pixelate',pxW:1116,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}};
const doc={id:'fx_seta_escuro',name:'Flecha: camada de fora',comp:{w:1116,h:308,dur:T,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:[corte,...L]};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
