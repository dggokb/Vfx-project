// node mecha.cjs saida.json -> UMA mecha só (laranja-escuro, corte duro), presa na direita, apontando para trás (esquerda).
// Cabelo ao vento: a mecha não sai do lugar; uma onda corre da raiz (direita) até a ponta (esquerda) e a ponta chicoteia.
// 6 desenhos a 10/s, como o GIF do dono.
const fs=require('fs');const [out]=process.argv.slice(2);
const ESC=[206,92,28];const P=.1,NF=6,T=NF*P;const L=[];let n=0;
const hold=v=>({keys:v.map((x,i)=>({t:+(i*P).toFixed(4),v:x,i:{m:'lin'},o:{m:'hold'}}))});
const cam=sp=>L.push({id:'lr_m'+(n++),type:'sprite',name:'mecha',on:true,solo:false,start:0,end:T+.01,blend:'normal',opacity:1,glowL:0,glowLR:16,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{...sp,color:ESC,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
const R=[420,0],LEN=820,W0=70,NSEG=48,AMP=34,LAM=.75;
const P_=[...Array(NF+1)].map((_,f)=>[...Array(NSEG+1)].map((_,i)=>{const s=i/NSEG;
  return [R[0]-s*LEN, R[1]+AMP*Math.pow(s,1.2)*Math.sin(2*Math.PI*(s/LAM-(f%NF)/NF))]}));
for(let i=0;i<NSEG;i++){const xs=[],ys=[],rs=[];
  for(let f=0;f<=NF;f++){const a=P_[f][i],b=P_[f][i+1];xs.push((a[0]+b[0])/2);ys.push((a[1]+b[1])/2);rs.push(Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI)}
  const s=(i+.5)/NSEG,w=W0*Math.pow(1-s,.9)+3,seg=LEN/NSEG*3.2;
  cam({sprite:{kind:'shape',id:'dot',p:{}},size:w*128/124,x:hold(xs),y:hold(ys),scale:1,aspect:seg/w,rot:hold(rs)});}
const ids=L.map(l=>l.id);
const corte={id:'lr_corte',type:'postfx',name:'corte',blend:'normal',start:0,end:T+.01,targets:ids,
  fx:{effect:'pixelate',pxW:1116,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}};
const doc={id:'fx_mecha',name:'Uma mecha ao vento',comp:{w:1116,h:308,dur:T,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:[corte,...L]};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
