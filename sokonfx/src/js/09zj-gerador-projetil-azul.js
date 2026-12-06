// Projétil azul (Issen): peças novas para o S1 do personagem base no jogo, por cima do pacote que o dono fez no
// Sōkon (efeitos/onda_azul_*_player_base: nascimento, voo, saída e impacto). Não troca o corpo dele: acrescenta.
// Receita da skill .claude/skills/issen-threejs (threejs-vfx dá a estrutura e o tempo, ISSEN dá o desenho), com as
// regras da vfx-anime-pro e as camadas de cor aprovadas no jogo (vfx-luta, regra 16: marinho, roxo, azul royal,
// ciano, ciano claro). Origem de cada peça (export "origem"), em unidades da folha do voo dele (tamanho 100%):
//  - disparo (16 desenhos, ~0,3 s): carga que se fecha (grande e fraca para pequena e forte), um clarão curto e o
//    cone de cunhas na direção do tiro. Desenho nas mãos (240,256); exportar com a origem em 150, onde o jogo toca a saída do dono.
//  - cabeça (laço de 16): núcleo branco pequeno com aro ciano, crescentes na frente, dois fios de raio com pisca em
//    degrau (Storm Lance) e discos de choque correndo para trás pelo corpo (Nova Beam). Origem na ponta (440,256).
//  - acerto (~0,5 s): estouro duplo do Meteor em pequeno (o Super continua maior): clarão de 1 desenho, domo nas
//    camadas que racha em anel e vira lascas que esfriam do ciano ao marinho, leque para a frente, faíscas e fumaça
//    cinza-azulada em tufos que se soltam. Origem no contato (250,256).
//  - defesa (~0,4 s): sem domo; um escudo em crescente claro (branco é defesa) que racha em pedaços que deslizam
//    pela curva, e faíscas desviadas para cima e para baixo. Origem no contato (250,256).
registrarGerador({
 nome:'Projétil azul (Issen)',
 perfil:{tint:'#1e32fa',particles:24},
 params:[
  {id:'paPeca',rotulo:'Peça',tipo:'select',padrao:'acerto',opcoes:[['disparo','Disparo (clarão da saída)'],['cabeca','Cabeça do voo (laço, por cima do corpo)'],['acerto','Acerto'],['defesa','Defesa']]},
  {id:'paPaleta',rotulo:'Cor',tipo:'select',padrao:'camadas',opcoes:[['camadas','Camadas azuis do jogo'],['cor','Da cor da energia']]},
  {id:'paTamanho',rotulo:'Tamanho',tipo:'range',min:60,max:160,padrao:100,unidade:'%'},
  {id:'paLuz',rotulo:'Força da luz',tipo:'range',min:60,max:300,padrao:110,unidade:'%'},
  {id:'paBrilho',rotulo:'Brilho em volta',tipo:'range',min:0,max:200,padrao:70,unidade:'%'},
  {id:'paSemente',rotulo:'Variação',tipo:'range',min:1,max:40,padrao:5},
 ],
 desenhar(ctx,{i,n,p}){
  const I=ISSEN,L=I.arquivo['fx/lightning.js'],Pt=I.arquivo['fx/particles.js'],Im=I.arquivo['fx/impact.js'];
  const {clamp,lerp,hash1,hash2,rgba,TAU,E}=I;
  const m=ctx.getTransform(),k=Math.hypot(m.a,m.b)||1,lado=Math.round(512*k);
  const t=i/30,s=p.paTamanho/100,sem=+p.paSemente,u=k*s,peca=p.paPeca,tb=L.boilStep(t);
  const P=p.paPaleta==='cor'?L.pal([1,3,5].map(j=>parseInt(p.cor.slice(j,j+2),16)))
   :{dark:[10,10,90],deep:[74,10,210],mid:[30,50,250],hot:[10,190,250],core:[205,245,255]};
  const [cena,xc]=issenTela('cena',lado),[luz,xl]=issenTela('luz',lado);
  const O={disparo:[240,256],cabeca:[440,256],acerto:[250,256],defesa:[250,256]}[peca]||[256,256];
  const ox=O[0]*k,oy=O[1]*k,M=30*u; // 1 metro do ISSEN = 30 unidades da folha
  const cam={x:0,y:0,z:-10,focal:M*10,project:(x,y)=>({x:ox+x*M,y:oy+y*M,s:M,z:10}),toScreen:c=>c.setTransform(1,0,0,1,0,0)};
  const S={t,frame:i,W:lado,H:lado,L:{scene:xc,emit:xl,back:xl,ui:xl},post:{},env:{},cam};
  const soma=(f)=>{xl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';f(xl);xl.restore()};
  const chapa=(f)=>{xc.save();xc.setTransform(1,0,0,1,0,0);f(xc);xc.restore()};
  // forma de borda ondulada (fervendo a 24), com mais massa para a frente
  const blob=(x,cx,cy,raio,amp,sd,fr=.22,sx=1.08,sy=.94)=>{x.beginPath();const N=56;for(let j=0;j<=N;j++){const a=j/N*TAU;
   const r=raio*(1+amp*(hash2(j%N*1.3+sd,tb*.71)-.5))*(1+fr*Math.max(0,Math.cos(a)));
   const X=cx+Math.cos(a)*r*sx,Y=cy+Math.sin(a)*r*sy;j?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()};
  // as camadas de cor do jogo, deslocadas para o lado da luz (cima e frente)
  const camadas=(x,cx,cy,R,sd)=>{for(const [cor,rr,amp,dx,dy] of [[P.dark,1,.16,0,0],[P.deep,.8,.2,.07,-.05],[P.mid,.56,.18,.16,-.12],[P.hot,.3,.22,.26,-.2],[P.core,.12,.3,.31,-.24]]){
   x.fillStyle=rgba(cor);blob(x,cx+R*dx,cy+R*dy,R*rr,amp,sd+rr*11);x.fill()}
   x.strokeStyle=rgba(P.dark);x.lineCap='round';
   for(let j=0;j<3;j++){const a0=-2.3+j*.5+hash2(j,tb)*.3;x.lineWidth=R*(.05-.012*j);x.beginPath();x.arc(cx+R*.12,cy-R*.06,R*(.34+.13*j),a0,a0+lerp(.9,1.5,hash2(j*3,tb)));x.stroke()}};
  // cunha chapada (base dupla, ponta fina): fundo escuro na cena, luz por cima
  const cunha=(x,bx,by,ang,len,w,cor,a=1)=>{const nx=-Math.sin(ang),ny=Math.cos(ang),ex=bx+Math.cos(ang)*len,ey=by+Math.sin(ang)*len;
   x.fillStyle=rgba(cor,a);x.beginPath();x.moveTo(bx+nx*w,by+ny*w);x.lineTo(ex,ey);x.lineTo(bx-nx*w,by-ny*w);x.closePath();x.fill()};
  const tom=f=>f<.25?P.core:f<.5?P.hot:f<.75?P.mid:P.deep; // esfria em degraus
  const lascas=(t0,vida,nl,R,frenteP,sd)=>chapa(x=>{for(let j=0;j<nl;j++){
   const h1=hash2(j,sd*3),h2=hash2(j*2.7,sd),tam=j%3,fr=h2<frenteP;
   const ang=(fr?0:Math.PI)+(hash2(j*5.3,sd)-.5)*(fr?2.2:2.6),vi=vida*lerp(.8,1.05,h1),tau=(t-t0)/vi;if(tau<0||tau>1)continue;
   const dist=R*[.8,1.4,2][tam]*lerp(.8,1.15,h1)*E.outCubic(clamp(tau*1.2));
   const X=ox+Math.cos(ang)*(R*.45+dist),Y=oy+Math.sin(ang)*(R*.4+dist)*.8+R*.2*tau*tau;
   const z=R*[.2,.12,.07][tam]*(tau<.7?1:1-(tau-.7)/.3);if(z<.6*k)continue;
   const g=ang+tau*(3+4*h2)*(j%2?1:-1),pts=[[1.6,0],[-.6,.75],[-.9,-.45]].map(([a,b])=>[X+(a*Math.cos(g)-b*Math.sin(g))*z,Y+(a*Math.sin(g)+b*Math.cos(g))*z]);
   x.fillStyle=rgba(P.dark);x.beginPath();pts.forEach(([a,b],q)=>q?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.fill();
   const l2=Math.sin(g*2+j)>0?1:2;x.fillStyle=rgba(tom(tau));x.beginPath();x.moveTo(pts[0][0],pts[0][1]);x.lineTo(pts[l2][0],pts[l2][1]);x.lineTo(X,Y);x.closePath();x.fill()}});

  if(peca==='disparo'){
   const R=55*u;
   // carga: um anel que se fecha (grande e fraco para pequeno e forte) nos 3 primeiros desenhos
   if(i<3)soma(x=>{const f=i/3,r=R*lerp(1.6,.35,E.inCubic(f));x.lineCap='round';
    for(let j=0;j<6;j++){const a0=j/6*TAU+tb*.4;x.strokeStyle=rgba(P.hot,.35+.5*f);x.lineWidth=R*lerp(.03,.08,f);x.beginPath();x.arc(ox,oy,r,a0,a0+.7);x.stroke()}
    L.glowDot(x,ox,oy,R*lerp(.2,.45,f),P.mid,.4*f)});
   // o clarão curto no disparo (1 desenho cheio, 2 só a borda)
   if(i>=3&&i<6)soma(x=>Pt.burstFlash(x,ox+R*.25,oy,R*(i===3?.95:.8+.12*(i-4)),{color:P,spikes:9,seed:sem+i,tb,aspect:1.5,inner:.24,mode:i===3?'fill':'line',alpha:i===3?.85:.7-.2*(i-4)}));
   // o cone de cunhas na direção do tiro, ângulos novos a cada 2 desenhos, afinando até sumir
   if(i>=3&&i<11){const f=(i-3)/8,cres=E.outQuart(clamp(f*3)),fina=Math.pow(1-f,1.3),tb2=Math.floor(i/2);
    for(let j=0;j<7;j++){const h=hash2(j+sem,tb2),ang=(hash2(j*3.1+sem,tb2)-.5)*1.1,len=R*lerp(1,2.4,Math.pow(h,2.2))*cres,w=R*lerp(.07,.16,hash2(j*7,sem))*fina;
     if(w<.6)continue;const bx=ox+Math.cos(ang)*R*.2,by=oy+Math.sin(ang)*R*.2;
     chapa(x=>{cunha(x,bx,by,ang,len,w*1.3,P.dark);cunha(x,bx,by,ang,len*.95,w,P.deep)});
     soma(x=>{cunha(x,bx,by,ang,len*.9,w*.5,P.hot,.9);cunha(x,bx,by,ang,len*.8,w*.18,P.core)})}}
   // crescentes abrindo para a frente
   if(i>=4&&i<10)soma(x=>{const f=(i-4)/6;x.lineCap='round';for(const [rr,lw,cor] of [[1,.07,P.hot],[1.25,.035,P.core]]){
    x.strokeStyle=rgba(cor,(1-f)*.85);x.lineWidth=R*lw*(1-f*.6);x.beginPath();x.ellipse(ox+R*(.3+f*1.2),oy,R*rr*.35*(1+f),R*rr*(.7+f*.6),0,-1.2,1.2);x.stroke()}});
   if(i>=3)Pt.drawParticles(S,{kind:'sparks',seed:sem+3,origin:{x:.2,y:0,z:0},t,t0:.1,count:18,color:P,speed:9,dir:{x:1,y:-.05,z:0},cone:.6,gravity:5,drag:3,life:.32,size:.05,tail:.04});
  }

  if(peca==='cabeca'){
   const R=24*u,fase=i/n,pisca=1-.3*hash1(Math.floor(t*34)+sem),hx=ox-R*1.05;
   // discos de choque correndo para trás pelo corpo (ciclos inteiros por volta)
   soma(x=>{for(let d=0;d<3;d++){const f=(d/3+fase)%1,X=hx-R*.6-f*R*8,ry=R*(1.5-.6*f),a=(1-f)*(f<.1?f/.1:1);if(a<.03)continue;
    x.strokeStyle=rgba(P.hot,.55*a);x.lineWidth=R*.1*(1-f*.6);x.beginPath();x.ellipse(X,oy,ry*.28,ry,0,0,TAU);x.stroke();
    x.strokeStyle=rgba(P.core,.45*a);x.lineWidth=R*.035;x.stroke()}});
   // dois fios de raio do corpo até a ponta, cada desenho do raio segurado por 2 (de 1 em 1 a forma pulava demais), pisca em degrau
   for(let r=0;r<2;r++){const lado2=r?1:-1,h=hash2(r+sem,3.1);
    L.lightningBolt(S,xl,{a:{x:hx-R*lerp(5,7.5,h),y:oy+lado2*R*lerp(.3,.9,hash2(r,tb*.5))},b:{x:ox-R*.15,y:oy+lado2*R*.25},seed:sem*31+r*7,width:lerp(1.6,1.1,r)*k*s,
     branches:.35,jitter:.24,bend:lado2*lerp(.05,.12,h),color:P,t:Math.floor(i/2)*2/30,k:pisca*(r?.7:.95),flareA:0,flareB:.3,shake:false,under:false})}
   // núcleo: pequeno, branco com aro ciano, por cima de uma faixa azul (o ponto onde o olho cai)
   chapa(x=>{for(const [cor,rr,amp] of [[P.dark,1.25,.14],[P.mid,1,.16]]){x.fillStyle=rgba(cor);blob(x,hx,oy,R*rr,amp,sem+rr*9,.3,1.25,.9);x.fill()}});
   soma(x=>{for(const [cor,rr,amp,a] of [[P.hot,.72,.16,.8],[P.core,.38,.22,.95]]){x.fillStyle=rgba(cor,a*pisca);blob(x,hx+R*.12,oy,R*rr,amp,sem*3+rr*7,.35,1.3,.88);x.fill()}
    L.starGlint(x,hx+R*.2,oy,R*.9*pisca,P,.7,hash1(tb)*.4);
    // crescentes de choque abrindo para a frente
    x.lineCap='round';for(const [rr,lw,cor,a] of [[1.45,.12,P.hot,.75],[1.7,.06,P.core,.55]]){const amp=.14*(hash2(rr*5+sem,tb)-.5);
     x.strokeStyle=rgba(cor,a);x.lineWidth=R*lw;x.beginPath();x.ellipse(hx+R*.25,oy,R*rr*(.55+amp),R*rr,0,-1.1,1.1);x.stroke()}});
  }

  if(peca==='acerto'){
   const R=62*u,td=t/.5;
   // clarão de 1 desenho cheio, depois só a borda (2 desenhos)
   if(i<3)soma(x=>Pt.burstFlash(x,ox+R*.25,oy,R*(i?.95+.15*i:1.1),{color:P,spikes:11,seed:sem+i,tb,aspect:1.45,inner:.24,mode:i?'line':'fill',alpha:i?.8-.2*(i-1):.85}));
   // domo nas camadas: cresce em 2 desenhos, racha em anel e some
   if(td<.85){const [dom,xd]=issenTela('domo',lado),Rd=R*lerp(.5,1.15,E.outQuart(clamp(td/.18)))*(1+.25*td);
    camadas(xd,ox,oy,Rd,sem);
    const furo=clamp((td-.14)/.6);
    if(furo>0){xd.globalCompositeOperation='destination-out';xd.fillStyle='#000';blob(xd,ox+R*.15*furo,oy,Rd*lerp(.25,1.25,E.outCubic(furo)),.3,sem*7+tb);xd.fill();
     xd.lineWidth=R*.08;xd.strokeStyle='#000';xd.globalAlpha=clamp(furo*3);for(let j=0;j<5;j++){const a=(j+hash2(j,sem))/5*TAU;xd.beginPath();xd.moveTo(ox,oy);xd.lineTo(ox+Math.cos(a)*R*2,oy+Math.sin(a)*R*2);xd.stroke()}
     xd.globalAlpha=1;xd.globalCompositeOperation='source-over'}
    xc.drawImage(dom,0,0);soma(x=>{x.globalAlpha=clamp(1-td*2.2)*.3;x.drawImage(dom,0,0)})}
   // leque de cunhas para a frente (2 curtas para trás)
   if(i>=1&&i<=6){const f=(i-1)/5,cres=E.outQuart(clamp(f*3)),fina=Math.pow(1-f,1.3),tb2=Math.floor(i/2);
    for(let j=0;j<8;j++){const atras=j>=6,h=hash2(j+sem,tb2),ang=(atras?Math.PI:0)+(hash2(j*3.1+sem,tb2)-.5)*(atras?1.3:1.6);
     const len=R*(atras?lerp(.8,1.1,h):lerp(1.2,2.4,Math.pow(h,2.4)))*cres,w=R*lerp(.09,.2,hash2(j*7,sem))*fina;if(w<.6)continue;
     const bx=ox+Math.cos(ang)*R*.35,by=oy+Math.sin(ang)*R*.3;
     chapa(x=>{cunha(x,bx,by,ang,len,w*1.25,P.dark);cunha(x,bx,by,ang,len*.97,w,P.deep)});soma(x=>{cunha(x,bx,by,ang,len*.92,w*.55,P.hot,.9);cunha(x,bx,by,ang,len*.85,w*.2,P.core)})}}
   Im.drawEnergyBurst(S,{x:ox+R*.1,y:oy,t,t0:0,dur:.32,r:R*1.6,color:P,squash:.85,ringSquash:.62,ringRot:-.1,rings:1,streaks:.3,sparkles:.4,prism:0,seed:sem*13+5,k:.8});
   if(t>.08)lascas(.08,.4,12,R,.65,sem);
   Pt.drawParticles(S,{kind:'sparks',seed:sem+3,origin:{x:.3,y:0,z:0},t,t0:.02,count:20,color:P,speed:10,dir:{x:1,y:-.08,z:0},cone:.85,gravity:7,drag:2.6,life:.38,size:.05,tail:.045});
   // fumaça cinza-azulada em tufos (a do pacote do dono tinha fumaça): sobe devagar e solta tufos inteiros
   //    Poucos tufos de tamanhos bem diferentes (o grande engole os pequenos; muitos iguais lê "cacho de uva", F5)
   if(t>.12){const lista=[],tam=[.62,.36,.28,.2];for(let j=0;j<4;j++){const h=hash2(j,sem+2),nasc=.12+j*.025,vida=.36-.05*j,tau=(t-nasc)/vida;if(tau<0||tau>1)continue;
     const ang=[-.35,.5,2.7,-2.4][j]+(h-.5)*.5;lista.push({q:{x:ox+Math.cos(ang)*R*lerp(.35,.8,h)*(1+.25*tau),y:oy+Math.sin(ang)*R*.5-R*.45*tau},r:R*tam[j]*(1+.3*tau),a:1-tau*tau,seed:j*7+sem})}
    // tufo chapado de borda ondulada em 3 tons (sombra, corpo e luz para cima e para trás), sem bolinhas
    chapa(x=>{for(const [cor,dx,dy,rr] of [[[18,20,58],0,0,1],[[44,50,100],-.08,-.12,.76],[[92,104,158],-.17,-.24,.46]])for(const d of lista){
     const r=d.r*(.45+.55*d.a);x.fillStyle=rgba(cor);blob(x,d.q.x+r*dx,d.q.y+r*dy,r*rr,.1,d.seed+rr*5,0,1.1,.9);x.fill()}})}
  }

  if(peca==='defesa'){
   const R=80*u,f=clamp(t/.4);
   if(i<2)soma(x=>Pt.burstFlash(x,ox,oy,R*(i?.7:.85),{color:P,spikes:9,seed:sem+i,tb,aspect:.7,inner:.3,mode:i?'line':'fill',alpha:i?.6:.75}));
   // o escudo: crescente claro virado para quem atirou (−x), que racha em 4 pedaços que deslizam pela curva
   if(f<.8){const g=E.outCubic(clamp(f*4)),fim=clamp((f-.2)/.6),np=4;
    for(let j=0;j<np;j++){const a0=Math.PI+(-1.15+j*2.3/np)+.04,a1=a0+2.3/np-.08,des=(j-(np-1)/2)*.28*fim,r=R*(.8+.12*g);
     const w=R*.16*(1-fim)*g;if(w<.6)continue;
     const arco=(x,ww,cor,a)=>{x.strokeStyle=rgba(cor,a);x.lineWidth=ww;x.lineCap='round';x.beginPath();x.ellipse(ox+R*.45+fim*R*.25,oy,r*.55,r,0,a0+des,a1+des);x.stroke()};
     chapa(x=>arco(x,w*1.6,P.dark,1));chapa(x=>arco(x,w*1.15,P.mid,1));soma(x=>{arco(x,w*.6,P.hot,.9);arco(x,w*.25,P.core,1)})}}
   // faíscas desviadas para cima e para baixo (para trás de quem defende não passa nada)
   for(const [dy,sd] of [[-1,1],[1,2]])Pt.drawParticles(S,{kind:'sparks',seed:sem*5+sd,origin:{x:-.3,y:0,z:0},t,t0:.0,count:11,color:'white',speed:9,dir:{x:-.45,y:dy,z:0},cone:.55,gravity:6,drag:2.8,life:.3,size:.045,tail:.04});
  }
  const comp=issenCompor(cena,luz,lado,p.paLuz/100,p.paBrilho/100);
  ctx.save();ctx.drawImage(comp,-256,-256,512,512);ctx.restore();
 }
});
