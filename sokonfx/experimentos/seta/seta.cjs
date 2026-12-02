// node seta.cjs saida.json -> o projétil-flecha da referência, parado, só com camadas de imagem do Arcadia.
// Comp 1120x308 (4x a referência). Ponta da cabeça em (488,0); o raio vai para a esquerda.
const fs=require('fs');const [out]=process.argv.slice(2);
const L=[];let n=0;
const BR=[255,255,250],AM=[255,236,180],LA=[246,140,44],LE=[238,112,30];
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
const HX0=T-210,HH=48,meia=x=>Math.max(0,HH*(T-x)/(T-HX0));
// ordem de desenho: o primeiro da lista fica POR CIMA. Monto de trás para a frente e inverto no fim.
// brilho geral

// lâminas laranja grandes, abertas para trás (em cima e embaixo)
for(const [dy,a,C,A,v] of [[-10,189,380,30,0],[-16,194,350,28,1],[-22,199,320,26,2],[-28,204,280,24,3],[-34,209,230,22,0],[-6,186,300,26,2],
                           [10,171,380,30,2],[16,166,350,28,3],[22,161,320,26,0],[28,156,280,24,1],[34,151,230,22,2],[6,174,300,26,1]])
  fl(T-120-Math.abs(dy)*2,dy*.8,a,C,A,LA,.95,.22,v,'normal',.8,22);
// lâminas laranja-claras médias, por cima das laranja
for(const [dy,a,C,A,v] of [[-8,190,260,22,0],[-16,196,220,20,2],[-24,202,170,18,1],[8,170,260,22,1],[16,164,220,20,3],[24,158,170,18,0]])
  fl(T-110-Math.abs(dy)*2,dy*.8,a,C,A,AM,.95,.22,v,'normal',.5,14);
// raio: brilho laranja e miolo branco, afinando para a esquerda
fl(T-60,0,180,860,62,LA,.9,.5,0,'normal',.9,16);
fl(T-60,0,180,840,24,BR,1,.5,0,'normal',.6,8);
// tracinhos fracos no fim do raio
fl(-440,0,180,110,3,BR,.35,.6,0);
// lâminas brancas curtas jogadas para trás, coladas na cabeça
for(const [x,dy,a,C,A,v] of [[T-90,-12,192,220,20,0],[T-110,-22,199,190,18,1],[T-130,-30,206,150,16,2],[T-90,12,168,220,20,2],[T-110,22,161,190,18,3],[T-130,30,154,150,16,1],[T-70,-4,186,250,16,3],[T-70,4,174,250,16,0]])
  fl(x,Math.sign(dy)*Math.min(Math.abs(dy),meia(x)-4),a,C,A,BR,1,.2,v,'normal',.5,12);
// cabeça branca pontuda
tri(T-140,210,96,BR,1,.7,18);

// brilho quente da cabeça

const doc={id:'fx_seta',name:'Projétil flecha',comp:{w:1120,h:308,dur:1,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:L.reverse()};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
