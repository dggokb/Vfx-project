// Estouro Máximo (Issen): a explosão do Super do personagem base quando a Onda Máxima termina de bater no rival (no
// jogo: efeitos/super_estouro_player_base). Mesma receita da Onda Máxima (skill .claude/skills/issen-threejs):
//  - threejs-vfx (ideia e números): o estouro duplo do Meteor, um corpo lento (o domo que racha em anel e vira lascas)
//    com um clarão rápido e menor por cima; o anel de choque sai rápido e freia (outQuart).
//  - ISSEN (vendor/issen, MIT): o desenho. Clarão serrilhado (burstFlash), estouro de energia com riscos e anéis
//    quebrados (drawEnergyBurst), faíscas balísticas (drawParticles), paleta de 5 tons, ferver a 24 e o compositor.
//  - vfx-anime-pro: acerto com direção (leque de cunhas chapadas para onde o golpe vai, 60 a 70% da massa para a
//    frente), domo Kanada chapado que racha em anel, lascas angulares em 3 tamanhos que encolhem e esfriam em degraus.
// Não é laço: 16 desenhos que cobrem 0,75 s do estouro (a 24 por segundo toca em 0,67 s). A frente do golpe é +x (o jogo espelha).
registrarGerador({
 nome:'Estouro Máximo (Issen)',
 perfil:{tint:'#ffb43c',particles:40},
 params:[
  {id:'emPaleta',rotulo:'Cor',tipo:'select',padrao:'gold',opcoes:[['gold','Dourado (Super do base)'],['cor','Da cor da energia'],['blue','Azul elétrico'],['red','Carmim'],['violet','Violeta']]},
  {id:'emTamanho',rotulo:'Tamanho',tipo:'range',min:60,max:140,padrao:100,unidade:'%'},
  {id:'emLeque',rotulo:'Cunhas do leque',tipo:'range',min:0,max:14,padrao:9},
  {id:'emLascas',rotulo:'Lascas',tipo:'range',min:0,max:30,padrao:18},
  {id:'emFaiscas',rotulo:'Faíscas',tipo:'range',min:0,max:80,padrao:36},
  {id:'emLuz',rotulo:'Força da luz',tipo:'range',min:60,max:300,padrao:105,unidade:'%'},
  {id:'emBrilho',rotulo:'Brilho em volta',tipo:'range',min:0,max:200,padrao:70,unidade:'%'},
  {id:'emSemente',rotulo:'Variação',tipo:'range',min:1,max:40,padrao:7},
  {id:'emCamada',rotulo:'Camada',tipo:'select',padrao:'tudo',opcoes:[['tudo','Tudo junto'],['fundo','Só a massa (vai atrás dos lutadores)'],['frente','Só clarão, leque, lascas e faíscas (na frente)']]},
 ],
 desenhar(ctx,{i,n,p}){
  const I=ISSEN,L=I.arquivo['fx/lightning.js'],Pt=I.arquivo['fx/particles.js'],Im=I.arquivo['fx/impact.js'];
  const {clamp,lerp,hash1,hash2,rgba,TAU,E}=I;
  const m=ctx.getTransform(),k=Math.hypot(m.a,m.b)||1,lado=Math.round(512*k);
  const t=i*.05,s=p.emTamanho/100,sem=+p.emSemente;
  const P=L.pal(p.emPaleta==='cor'?[1,3,5].map(j=>parseInt(p.cor.slice(j,j+2),16)):p.emPaleta);
  const [cena,xc]=issenTela('cena',lado),[luz,xl]=issenTela('luz',lado);
  // Câmera de tela: 1 metro = U px, origem no centro do estouro (um pouco para trás: o leque abre para a frente).
  const U=100*k*s,hx=210*k,hy=256*k;
  const cam={x:0,y:0,z:-10,focal:U*10,project:(x,y)=>({x:hx+x*U,y:hy+y*U,s:U,z:10}),toScreen:c=>c.setTransform(1,0,0,1,0,0)};
  const S={t,frame:i,W:lado,H:lado,L:{scene:xc,emit:xl,back:xl,ui:xl},post:{},env:{},cam};
  const tb=L.boilStep(t),R=U;
  // A6 da vfx-anime-pro: a massa (domo, anel, disco) passa para trás do rival; clarão, leque, lascas e faíscas ficam
  // na frente. O jogo toca as duas folhas juntas, cada uma na sua camada.
  const fundo=p.emCamada!=='frente',frente=p.emCamada!=='fundo';
  const tom=f=>f<.25?P.core:f<.5?P.hot:f<.75?P.mid:P.deep; // a cor esfria em degraus (A4)
  // 1) clarão rápido (o 2º estouro do Meteor, ~0,55 do tamanho): serrilhado cheio só no 1º desenho, depois só a
  //    borda (cheio por 2 desenhos virava bolha branca sobre o domo)
  if(frente&&i<4){
   xl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';
   Pt.burstFlash(xl,hx+R*.25,hy,R*(i?.95+.15*i:1.15),{color:P,spikes:11,seed:sem+i,tb,aspect:1.45,inner:.24,mode:i?'line':'fill',alpha:i?.85-.2*(i-1):.8});
   xl.restore();
  }
  // 2) domo Kanada (o corpo lento): chapado em 3 tons na cena, cresce em 2 desenhos e racha em anel que se abre
  const td=t/.75;
  if(fundo&&td<.9){
   const [dom,xd]=issenTela('domo',lado);
   const Rd=R*lerp(.55,1.3,E.outQuart(clamp(td/.16)))*(1+.3*td)*(1+.06*Math.sin(tb*2.3));
   const blob=(x,raio,amp,sd,cx=hx,cy=hy)=>{x.beginPath();const N=64;for(let j=0;j<=N;j++){const a=j/N*TAU,f=Math.cos(a);
    const r=raio*(1+amp*(hash2(j%N*1.3+sd,tb*.71)-.5))*(1+.22*Math.max(0,f)); // mais massa para a frente
    const X=cx+Math.cos(a)*r*1.08,Y=cy+Math.sin(a)*r*.94;j?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()};
   // As camadas de cor do jogo (vfx-luta, regra 16): base escura dominante, faixas do tom vizinho em meia-lua, o
   // corpo de cor menor e deslocado para o lado da luz (cima e frente), o ponto claro pequeno e mais deslocado ainda,
   // e cortes da cor da base passando por cima do corpo.
   for(const [cor,rr,amp,ox,oy] of [[P.dark,1,.16,0,0],[P.deep,.8,.2,.07,-.05],[P.mid,.56,.18,.16,-.12],[P.hot,.3,.22,.26,-.2],[P.core,.12,.3,.31,-.24]]){
    xd.fillStyle=rgba(cor);blob(xd,Rd*rr,amp,sem+rr*11,hx+Rd*ox,hy+Rd*oy);xd.fill()}
   xd.strokeStyle=rgba(P.dark);xd.lineCap='round';
   for(let j=0;j<3;j++){const a0=-2.3+j*.5+hash2(j,tb)*.3,rr=Rd*(.34+.13*j);
    xd.lineWidth=Rd*(.05-.012*j);xd.beginPath();xd.arc(hx+Rd*.12,hy-Rd*.06,rr,a0,a0+lerp(.9,1.5,hash2(j*3,tb)));xd.stroke()}
   // o furo cresce mais rápido que o domo: vira anel grosso, depois fino, e some (A5)
   const furo=clamp((td-.12)/.7);
   if(furo>0){xd.globalCompositeOperation='destination-out';xd.fillStyle='#000';blob(xd,Rd*lerp(.25,1.25,E.outCubic(furo)),.3,sem*7+tb,hx+R*.18*furo,hy);xd.fill();
    // rachas radiais quebram o anel em pedaços
    xd.lineWidth=R*.07;xd.strokeStyle='#000';const nr=5;for(let j=0;j<nr;j++){const a=(j+hash2(j,sem))/nr*TAU;
     xd.beginPath();xd.moveTo(hx,hy);xd.lineTo(hx+Math.cos(a)*R*2,hy+Math.sin(a)*R*2);xd.globalAlpha=clamp(furo*3);xd.stroke()}
    xd.globalAlpha=1;xd.globalCompositeOperation='source-over'}
   xc.drawImage(dom,0,0);
   // a borda de dentro acende (luz somada), mais forte no começo
   xl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';xl.globalAlpha=clamp(1-td*2.2)*.3;xl.drawImage(dom,0,0);xl.restore();
  }
  // 3) leque de cunhas chapadas para a frente (o acerto de anime tem direção): ângulos novos a cada 2 desenhos (A2),
  //    pontas de comprimento cauda-longa (F1); some afinando, não desbotando
  const nl=+p.emLeque;
  if(frente&&nl>0&&i>=1&&i<=7){
   const f=(i-1)/6,cres=E.outQuart(clamp(f*3)),fina=Math.pow(1-f,1.3),tb2=Math.floor(i/2);
   for(let j=0;j<nl;j++){
    const h=hash2(j+sem,tb2),atras=j>=nl-2; // as 2 últimas são curtas e para trás
    const ang=(atras?Math.PI:0)+(hash2(j*3.1+sem,tb2)-.5)*(atras?1.4:1.6);
    const Lr=R*(atras?lerp(.9,1.3,h):lerp(1.4,2.75,Math.pow(h,2.4)))*cres,w=R*lerp(.09,.22,hash2(j*7,sem))*fina;
    if(w<.6)continue;
    const bx=hx+Math.cos(ang)*R*.35,by=hy+Math.sin(ang)*R*.3,ex=hx+Math.cos(ang)*(R*.35+Lr),ey=hy+Math.sin(ang)*(R*.3+Lr)*.85;
    const nx=-Math.sin(ang),ny=Math.cos(ang);
    const cunha=(x,ww,cor,a)=>{x.fillStyle=rgba(cor,a);x.beginPath();x.moveTo(bx+nx*ww,by+ny*ww);x.lineTo(ex,ey);x.lineTo(bx-nx*ww,by-ny*ww);x.closePath();x.fill()};
    xc.save();xc.setTransform(1,0,0,1,0,0);cunha(xc,w*1.25,P.deep,1);cunha(xc,w,P.mid,1);xc.restore();
    xl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';cunha(xl,w*.55,P.hot,.9);cunha(xl,w*.2,P.core,1);xl.restore();
   }
  }
  // 4) estouro de energia do ISSEN: riscos radiais e anéis quebrados (abre rápido e freia)
  if(frente)Im.drawEnergyBurst(S,{x:hx+R*.1,y:hy,t,t0:0,dur:.48,r:R*1.9,color:P,squash:.85,ringSquash:.62,ringRot:-.1,rings:2,streaks:.45,sparkles:.6,prism:0,seed:sem*13+5,k:.85});
  // 5) disco de choque vertical que corre para a frente (Nova Beam) e se quebra em arcos
  if(fundo&&t>.04&&t<.62){
   const f=(t-.04)/.58,x=hx+R*(.5+E.outQuart(f)*1.7),ry=R*lerp(.7,1.6,E.outQuart(f)),a=Math.pow(1-f,1.2);
   xl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';xl.lineCap='round';
   const na=4;for(let j=0;j<na;j++){const a0=(j+.12+.1*hash2(j,sem))/na*TAU+tb*.05,a1=a0+TAU/na*(.72-.35*f);
    xl.strokeStyle=rgba(P.hot,.85*a);xl.lineWidth=R*.07*(1-f*.7);xl.beginPath();xl.ellipse(x,hy,ry*.3,ry,0,a0,a1);xl.stroke();
    xl.strokeStyle=rgba(P.core,.7*a);xl.lineWidth=R*.025;xl.stroke()}
   xl.restore();
  }
  // 6) lascas angulares (o domo quebrado): 3 tamanhos, as grandes perto e lentas, as pequenas longe e rápidas, 65%
  //    para a frente; saem rápido e freiam, a face clara troca de lado, encolhem só no fim e esfriam em degraus (F4)
  const nls=+p.emLascas;
  if(frente&&nls>0&&t>.12){
   xc.save();xc.setTransform(1,0,0,1,0,0);
   for(let j=0;j<nls;j++){
    const h1=hash2(j,sem*3),h2=hash2(j*2.7,sem),tam=j%3,frente=h2<.65;
    const ang=(frente?0:Math.PI)+(hash2(j*5.3,sem)-.5)*(frente?2.2:2.6);
    const vida=lerp(.5,.62,h1),tau=(t-.12)/vida;if(tau>1)continue;
    const dist=R*[.9,1.5,2.15][tam]*lerp(.8,1.15,h1)*E.outCubic(clamp(tau*1.2));
    const x=hx+Math.cos(ang)*(R*.5+dist),y=hy+Math.sin(ang)*(R*.45+dist)*.8+R*.25*tau*tau;
    const z=R*[.2,.12,.065][tam]*(tau<.7?1:1-(tau-.7)/.3);if(z<.6*k)continue;
    const giro=ang+tau*(3+4*h2)*(j%2?1:-1),cor=tom(tau);
    const pts=[[1.6,0],[-.6,.75],[-.9,-.45]].map(([a,b])=>[x+(a*Math.cos(giro)-b*Math.sin(giro))*z,y+(a*Math.sin(giro)+b*Math.cos(giro))*z]);
    xc.fillStyle=rgba(P.dark);xc.beginPath();pts.forEach(([a,b],q)=>q?xc.lineTo(a,b):xc.moveTo(a,b));xc.closePath();xc.fill();
    // a face clara: metade da lasca, que troca de lado conforme gira
    const lado2=Math.sin(giro*2+j)>0?1:2;
    xc.fillStyle=rgba(cor);xc.beginPath();xc.moveTo(pts[0][0],pts[0][1]);xc.lineTo(pts[lado2][0],pts[lado2][1]);xc.lineTo(x,y);xc.closePath();xc.fill();
   }
   xc.restore();
  }
  // 7) faíscas balísticas do ISSEN, 70% para a frente
  const nf=+p.emFaiscas;
  if(frente&&nf>0){
   Pt.drawParticles(S,{kind:'sparks',seed:sem+3,origin:{x:.3,y:0,z:0},t,t0:.02,count:Math.round(nf*.7),color:P,speed:11,dir:{x:1,y:-.08,z:0},cone:.8,gravity:7,drag:2.4,life:.5,size:.035,tail:.05});
   Pt.drawParticles(S,{kind:'sparks',seed:sem+9,origin:{x:0,y:0,z:0},t,t0:.03,count:Math.round(nf*.3),color:P,speed:8,life:.42,size:.028,tail:.04});
  }
  const comp=issenCompor(cena,luz,lado,p.emLuz/100,p.emBrilho/100);
  ctx.save();ctx.drawImage(comp,-256,-256,512,512);ctx.restore();
 }
});
