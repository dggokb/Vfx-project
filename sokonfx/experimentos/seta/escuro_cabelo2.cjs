// node escuro_cabelo.cjs saida.json -> camada de fora como CABELO AO VENTO (ref. do dono: cabelo dos Cavaleiros do Zodíaco):
// cada espinho aprovado vira uma mecha curva presa na raiz (dentro do V); uma onda corre da raiz até a ponta (da direita
// para a esquerda) e a ponta chicoteia. Limited animation: 6 desenhos a 10/s (0,6 s, emenda).
// Mecha = corrente de elipses que afinam (mesma cor, corte duro) + triângulo na ponta.
const fs=require('fs');const [out]=process.argv.slice(2);
const K=4,X=x=>x*K-558,Y=y=>(y-38)*K,ESC=[206,92,28];const P=.1,NF=6,T=NF*P;const L=[];let n=0;
const hold=v=>({keys:v.map((x,i)=>({t:+(i*P).toFixed(4),v:x,i:{m:'lin'},o:{m:'hold'}}))});
const cam=sp=>L.push({id:'lr_e'+(n++),type:'sprite',name:'escuro',on:true,solo:false,start:0,end:T+.01,blend:'normal',opacity:1,glowL:0,glowLR:16,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{...sp,color:ESC,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
function esp(ax,ay,bx,by,hw){const AX=X(ax),AY=Y(ay),BX=X(bx),BY=Y(by),H=Math.hypot(BX-AX,BY-AY),base=H/87,phi=Math.atan2(AY-BY,AX-BX);
  cam({sprite:{kind:'shape',id:'poly',p:{n:3}},size:128*base,x:AX+(BX-AX)*2/3,y:AY+(BY-AY)*2/3,scale:1,aspect:hw*K/(50.2*base),rot:phi*180/Math.PI+90})}
esp(261,38,196,38,24);esp(40,38,214,38,6);
// mechas: [ponta x, ponta d, raiz x, raiz d, meia-largura] da forma aprovada, mais compridas
const M=[[140,23,220,6,7],[166,32,218,8,6],[132,13,216,5,5],[192,27,226,6,5],[176,17,224,6,5],[152,8,210,5,4]];
let sd=9;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const NSEG=14;
// cada mecha (forma de cabelo do GIF: longa, curva, afinando) DESLIZA para trás ao longo do próprio eixo:
// nasce dentro do V, anda até passar da ponta e some; duas mechas por trilho, meio ciclo de diferença.
for(const sg of [-1,1])M.forEach(([ax,ad,bx,bd,hw],m)=>{
  const R=[X(bx),Y(38+sg*bd)],A0=[X(ax),Y(38+sg*ad)],len=Math.hypot(A0[0]-R[0],A0[1]-R[1]),dx=(A0[0]-R[0])/len,dy=(A0[1]-R[1])/len;
  const nx=-dy*sg,ny=dx*sg,curv=(3+rnd()*3)*K,ph=rnd(),D=.6*len;
  for(const c of [0,.5]){
    const P_=[...Array(NF+1)].map((_,f)=>{const u=((f%NF)/NF+c+ph)%1,off=D*(u-.3),k=u<.17?.45+.55*u/.17:u>.7?Math.max(.05,(1-u)/.3):1;
      return [...Array(NSEG+1)].map((_,i)=>{const s=i/NSEG,w=curv*Math.pow(s,1.5)*Math.sin(Math.PI*s*.8)*k;
        return [R[0]+dx*(off+s*len*k)+nx*w,R[1]+dy*(off+s*len*k)+ny*w,k]})});
    for(let i=0;i<NSEG;i++){const xs=[],ys=[],rs=[],sc=[];
      for(let f=0;f<=NF;f++){const a=P_[f][i],b=P_[f][i+1];xs.push((a[0]+b[0])/2);ys.push((a[1]+b[1])/2);rs.push(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI);sc.push(Math.max(.001,a[2]))}
      const s=(i+.5)/NSEG,w=hw*K*2*Math.pow(1-s,.8)+2,seg=len/NSEG*2.4;
      cam({sprite:{kind:'shape',id:'dot',p:{}},size:w*128/124,x:hold(xs),y:hold(ys),scale:hold(sc),aspect:seg/w,rot:hold(rs)});}
  }
});
const ids=L.map(l=>l.id);
const corte={id:'lr_corte',type:'postfx',name:'corte',blend:'normal',start:0,end:T+.01,targets:ids,
  fx:{effect:'pixelate',pxW:1116,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}};
const doc={id:'fx_seta_cabelo',name:'Flecha: camada de fora, cabelo ao vento',comp:{w:1116,h:308,dur:T,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:[corte,...L]};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
