// node seta2.cjs saida.json -> a flecha da referência, peça por peça, nas coordenadas medidas na imagem (279x77, centro y=38,
// ponta x=260). Comp = 4x a imagem. Cada peça é uma camada de imagem (chama do Arcadia ou triângulo), com brilho por camada.
const fs=require('fs');const [out]=process.argv.slice(2);
const K=4,X=x=>x*K-558,Y=y=>(y-38)*K;
const L=[];let n=0;
const BR=[255,255,250],LA=[244,140,56],LC=[248,170,90],LE=[196,96,40];
function cam(o){L.push({id:'lr_s'+(n++),type:'sprite',name:'peça',on:true,solo:false,start:0,end:1,blend:'normal',opacity:o.op??1,glowL:o.gl??0,glowLR:o.glr??16,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{...o.sp,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}})}
// chama de (x1,y1) até (x2,y2) em coordenadas da imagem; h = altura em px da imagem
function ch(x1,y1,x2,y2,h,cor,o={}){const ax=X(x1),ay=Y(y1),bx=X(x2),by=Y(y2),C=Math.hypot(bx-ax,by-ay),a=Math.atan2(by-ay,bx-ax),A=h*K;
  const sy=A/52,sx=C/110;cam({...o,sp:{sprite:{kind:'shape',id:'flame',p:{var:o.v||0,taper:o.tp??.4}},size:128*sy,x:ax+Math.cos(a)*64*sx,y:ay+Math.sin(a)*64*sx,scale:1,aspect:sx/sy,rot:a*180/Math.PI,color:cor}})}
// triângulo com a ponta em (xp,38) e a traseira em xb, meia-altura h
function tri(xp,xb,h,cor,o={}){const len=(xp-xb)*K,base=len/87;cam({...o,sp:{sprite:{kind:'shape',id:'poly',p:{n:3}},size:128*base,x:X(xp)-58*base,y:0,scale:1,aspect:(2*h*K)/(100*base),rot:90,color:cor}})}
// ---- de trás para a frente (no fim inverto: o último desenhado fica por cima) ----
// estrias externas finas (penas), laranja-escuro
ch(196,15,138,10,3,LE,{gl:.6,glr:10,v:1});ch(206,19,166,4,3,LE,{gl:.6,glr:10,v:2});ch(188,12,160,8,2,LE,{gl:.5,glr:8,v:3});
ch(196,61,138,65,3,LE,{gl:.6,glr:10,v:2});ch(206,57,166,71,3,LE,{gl:.6,glr:10,v:3});ch(188,63,160,67,2,LE,{gl:.5,glr:8,v:1});
// asas laranja: chamas com a base grossa escondida embaixo da cabeça e a ponta indo para trás em diagonal
for(const sg of [-1,1]){const y=d=>38+sg*d;
  for(const [x1,d1,x2,d2,h,c,gl] of [[232,4,150,20,22,LE,.4],[226,5,168,23,17,LE,.35],
                                     [232,4,160,17,17,LA,.3],[226,6,176,21,14,LA,.25],[222,6,148,12,12,LA,.25],[218,8,186,25,9,LA,.25]])
    ch(x1,y(d1),x2,y(d2),h,c,{gl,glr:14,tp:.35,v:(x2+d2)%4});}
// estrias laranja que saem da massa para trás
ch(214,24,160,17,5,LA,{gl:.5,glr:10,v:0});ch(222,26,176,20,4,LA,{gl:.5,glr:10,v:3});
ch(214,52,160,59,5,LA,{gl:.5,glr:10,v:1});ch(222,50,176,56,4,LA,{gl:.5,glr:10,v:2});
// haste laranja em volta do raio, afinando para a esquerda
ch(214,38,40,38,22,LA,{gl:.4,glr:12,tp:.75,op:.9});ch(212,38,60,38,12,LC,{gl:.3,glr:10,tp:.7});
// raio branco
ch(214,38,36,38,5,BR,{gl:.5,glr:6,tp:.7});
// rabicho fraco
ch(22,37,0,37,1,BR,{op:.35});
// cabeça branca e as farpas brancas da traseira
tri(262,224,11,BR,{gl:.5,glr:10});ch(234,38,200,38,21,BR,{gl:.3,glr:8,tp:.45,v:1});
// traseira da cabeça em pontas: chamas brancas com a base dentro do triângulo, indo para trás
for(const [x1,d1,x2,d2,h] of [[232,3,200,8,7],[232,-3,200,-8,7],[230,5,206,10.5,5],[230,-5,206,-10.5,5],[236,6,216,11,4],[236,-6,216,-11,4]])
  ch(x1,38+d1,x2,38+d2,h,BR,{gl:.35,glr:8,tp:.2,v:(x2+d2*3)&3});
for(const [x1,y1,x2,y2,h] of [[214,30,190,25,2.2],[222,29,203,24,2],[232,30,216,26,1.8],[208,33,192,30,2],
                                [214,46,190,51,2.2],[222,47,203,52,2],[232,46,216,50,1.8],[208,43,192,46,2]])
  ch(x1,y1,x2,y2,h*.75,BR,{gl:.2,glr:5,tp:.15,v:(x1+y1)%4});
const doc={id:'fx_seta',name:'Projétil flecha',comp:{w:1116,h:308,dur:1,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:L.reverse()};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
