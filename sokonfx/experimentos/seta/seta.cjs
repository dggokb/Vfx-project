// node seta.cjs saida.json -> o projétil-flecha da referência, parado, só com camadas de imagem do Arcadia.
// Comp 1120x308 (4x a referência). Ponta da cabeça em (488,0); o raio vai para a esquerda.
const fs=require('fs');const [out]=process.argv.slice(2);
const L=[];let n=0;
const BR=[255,255,250],AM=[252,190,110],LA=[244,140,52],LE=[205,112,46];
// chama do Arcadia: base redonda à esquerda, ponta em +X; comprimento ~108 e altura ~62 na tela de 128.
// fl: base em (x0,y0), ponta para o ângulo a (graus), comprimento C, altura A.
function fl(x0,y0,a,C,A,cor,op=1,taper=.55,v=0,blend='normal',gl=0,glr=18){
  const sy=A/52,sx=C/110,r=a*Math.PI/180;
  L.push({id:'lr_s'+(n++),type:'sprite',name:'peça '+n,on:true,solo:false,start:0,end:1,blend,opacity:op,glowL:gl,glowLR:glr,
    fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,
    sp:{sprite:{kind:'shape',id:'flame',p:{var:v,taper}},size:128*sy,x:x0+Math.cos(r)*64*sx,y:y0+Math.sin(r)*64*sx,scale:1,aspect:sx/sy,rot:a,color:cor,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
}
function brilho(x,y,w,h,cor,op){L.push({id:'lr_s'+(n++),type:'sprite',name:'brilho',on:true,solo:false,start:0,end:1,blend:'add',opacity:op,glowL:0,glowLR:24,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{sprite:{kind:'shape',id:'soft',p:{}},size:h,x,y,scale:1,aspect:w/h,rot:0,color:cor,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}})}
const T=488;
function tri(cx,len,alt,cor,op,gl,glr){const base=len/87;L.push({id:'lr_s'+(n++),type:'sprite',name:'cabeça',on:true,solo:false,start:0,end:1,blend:'normal',opacity:op,
  glowL:gl,glowLR:glr,fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,
  sp:{sprite:{kind:'shape',id:'poly',p:{n:3}},size:128*base,x:cx,y:0,scale:1,aspect:alt/(100*base),rot:90,color:cor,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}})}
// meia-altura do triângulo da cabeça em x (para esconder as bases das lâminas dentro dele)
const HX0=T-190,HH=35,meia=x=>Math.max(0,HH*(T-x)/(T-HX0));
// ordem de desenho: o primeiro da lista fica POR CIMA. Monto de trás para a frente e inverto no fim.
// brilho geral

// lâminas laranja grandes, abertas para trás (em cima e embaixo)
// leque laranja: as lâminas nascem juntas atrás da cabeça, perto do eixo, e se abrem para trás separadas
{const P=[[T-150,6,8,360,30,LA],[T-170,12,14,330,26,LE],[T-160,18,19,300,26,LA],[T-185,24,25,270,22,LE],[T-175,30,30,240,22,LA],[T-200,34,36,200,18,LE],[T-140,10,11,250,22,LE]];
 P.forEach(([x,dy,ang,C,A,c],k)=>{for(const s_ of [-1,1])fl(x,s_*dy*.8,180-s_*ang*.72,C*.92,A*1.15,c,.97,.15,(k+(s_>0?2:0))%4,'normal',.45,16)})}
// lâminas laranja-claras médias, por cima das laranja
// raio: brilho laranja e miolo branco, afinando para a esquerda
fl(T-200,0,180,730,44,LA,.9,.5,0,'normal',.7,14);
fl(T-190,0,180,720,22,BR,1,.5,0,'normal',.5,8);
// tracinhos fracos no fim do raio
fl(-440,0,180,110,3,BR,.35,.6,0);
// cabeça branca pontuda
fl(T-120,0,180,140,14,BR,1,.5,0,'normal',.4,8);
tri(T-2-58*190/87,190,72,BR,1,.35,12);
for(const [x,dy,a,C,A,v] of [[T-170,-30,200,120,14,0],[T-185,-18,194,140,13,1],[T-190,-6,188,120,12,2],[T-170,30,160,120,14,2],[T-185,18,166,140,13,3],[T-190,6,172,120,12,1],
                              [T-140,-26,205,90,12,3],[T-140,26,155,90,12,0]])
  fl(x,dy,a,C,A,BR,1,.15,v,'normal',.3,10);

// brilho quente da cabeça

const doc={id:'fx_seta',name:'Projétil flecha',comp:{w:1120,h:308,dur:1,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:L.reverse()};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
