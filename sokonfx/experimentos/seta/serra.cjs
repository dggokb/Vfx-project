// node serra.cjs saida.json -> camada de fora: as pontas ANDAM da direita para a esquerda com tamanho fixo, como uma serra:
// cada ponta nasce escondida atrás do V, atravessa a asa inteira até o fim e só então some; 4 por lado, espaçadas por igual.
// Parados: só a ponta em V e a haste. 12 desenhos a 10/s (1,2 s, emenda).
const fs=require('fs');const [out]=process.argv.slice(2);
const K=4,X=x=>x*K-558,Y=y=>(y-38)*K,ESC=[206,92,28];const P=.1,NF=12,T=NF*P;const L=[];let n=0;
const hold=v=>({keys:v.map((x,i)=>({t:+(i*P).toFixed(4),v:x,i:{m:'lin'},o:{m:'hold'}}))});
const cam=sp=>L.push({id:'lr_e'+(n++),type:'sprite',name:'escuro',on:true,solo:false,start:0,end:T+.01,blend:'normal',opacity:1,glowL:0,glowLR:16,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{...sp,color:ESC,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
function esp(ax,ay,bx,by,hw){const AX=X(ax),AY=Y(ay),BX=X(bx),BY=Y(by),H=Math.hypot(BX-AX,BY-AY),base=H/87,phi=Math.atan2(AY-BY,AX-BX);
  cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size:128*base,x:AX+(BX-AX)*2/3,y:AY+(BY-AY)*2/3,scale:1,aspect:hw*K/(50.2*base),rot:phi*180/Math.PI+90})}
esp(261,38,196,38,24);esp(40,38,214,38,6);
for(const sg of [-1,1]){esp(128,38+sg*15,224,38+sg*4,12);}
const NS=4,LEN=56,HW=10,TILT=18;
for(const sg of [-1,1])for(let i=0;i<NS;i++){
  const Hm=LEN*K,base=Hm/87,size=128*base,aspect=HW*K/(50.2*base);const xs=[],ys=[],sc=[],rs=[];
  for(let f=0;f<=NF;f++){const u=((f%NF)/NF+i/NS)%1;
    const bx=212-86*u,bd=6+9*u;                                  // a base atravessa a asa: de dentro do V até o fim
    const k=u>.85?Math.max(.001,(1-u)/.15):1;                      // tamanho fixo; só some no fim do caminho
    const a=(TILT+8*u)*Math.PI/180,B=[X(bx),Y(38+sg*bd)],A=[B[0]-Math.cos(a)*Hm*k,B[1]+sg*Math.sin(a)*Hm*k];
    xs.push(A[0]+(B[0]-A[0])*2/3);ys.push(A[1]+(B[1]-A[1])*2/3);sc.push(k);rs.push(Math.atan2(A[1]-B[1],A[0]-B[0])*180/Math.PI+90)}
  cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size,x:hold(xs),y:hold(ys),scale:hold(sc),aspect,rot:hold(rs)});
}
const ids=L.map(l=>l.id);
const corte={id:'lr_corte',type:'postfx',name:'corte',blend:'normal',start:0,end:T+.01,targets:ids,
  fx:{effect:'pixelate',pxW:1116,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}};
const doc={id:'fx_seta_serra',name:'Flecha: camada de fora, pontas andando',comp:{w:1116,h:308,dur:T,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:[corte,...L]};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
