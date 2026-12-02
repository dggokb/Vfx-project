// node escuro.cjs saida.json -> SÓ a camada de fora: laranja-escuro, uma cor, uma silhueta (corte duro).
// Desenhada, não copiada: ponta em seta, haste fina para trás e espinhos de asa abrindo para trás em cima e embaixo.
// Coordenadas da imagem do dono (279x77, centro y=38, ponta x=260); comp 4x.
const fs=require('fs');const [out]=process.argv.slice(2);
const K=4,X=x=>x*K-558,Y=y=>(y-38)*K,ESC=[206,92,28];const L=[];let n=0;
const cam=sp=>L.push({id:'lr_e'+(n++),type:'sprite',name:'escuro',on:true,solo:false,start:0,end:1,blend:'normal',opacity:1,glowL:0,glowLR:16,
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
  esp(140,y(23),220,y(6),7);esp(166,y(32),218,y(8),6);esp(132,y(13),216,y(5),5);esp(192,y(27),226,y(6),5);esp(176,y(17),224,y(6),5);esp(152,y(8),210,y(5),4);}
const ids=L.map(l=>l.id);
const corte={id:'lr_corte',type:'postfx',name:'corte',blend:'normal',start:0,end:1,targets:ids,
  fx:{effect:'pixelate',pxW:1116,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}};
const doc={id:'fx_seta_escuro',name:'Flecha: camada de fora',comp:{w:1116,h:308,dur:1,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:[corte,...L]};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
