// Onda Máxima (Issen): o projétil do Super do personagem base (no jogo: efeitos/super_player_base, a esfera dourada
// com raios), refeito com os dois repositórios escolhidos pelo dono (skill .claude/skills/issen-threejs).
//  - ISSEN (vendor/issen, MIT): o desenho. Campo de energia que corre e afunila para a frente (drawCrackleField), a
//    paleta de 5 tons, raios em árvore (lightningBolt) que fervem a 24 por segundo, faíscas, e o compositor.
//  - threejs-vfx (só ideias e números): Storm Lance (vários fios de raio do rabo até a cabeça, sorteio novo a 24 por
//    segundo, pisca em degrau 1−0,3·hash(floor(t·34)), faíscas soltas ao longo do raio e não de um ponto), Nova Beam
//    (discos de choque em fract(i/n + t·v) correndo pelo corpo, e a cor de destaque contra a cor do corpo).
// Laço: 16 desenhos que fecham a volta (os discos e as faíscas andam em ciclos inteiros por volta).
registrarGerador({
 nome:'Onda Máxima (Issen)',
 perfil:{tint:'#ffb43c',particles:24},
 params:[
  {id:'omPaleta',rotulo:'Cor',tipo:'select',padrao:'gold',opcoes:[['gold','Dourado (Super do base)'],['cor','Da cor da energia'],['blue','Azul elétrico'],['red','Carmim'],['violet','Violeta']]},
  {id:'omRaio',rotulo:'Cor dos raios',tipo:'select',padrao:'white',opcoes:[['mesma','A mesma do corpo'],['white','Branco-azulado (contraste do feixe)'],['gold','Dourado']]},
  {id:'omTamanho',rotulo:'Tamanho',tipo:'range',min:60,max:140,padrao:100,unidade:'%'},
  {id:'omRaios',rotulo:'Raios em volta',tipo:'range',min:0,max:6,padrao:3},
  {id:'omDiscos',rotulo:'Discos de choque',tipo:'range',min:0,max:4,padrao:3},
  {id:'omLuz',rotulo:'Força da luz',tipo:'range',min:60,max:300,padrao:110,unidade:'%'},
  {id:'omBrilho',rotulo:'Brilho em volta',tipo:'range',min:0,max:200,padrao:80,unidade:'%'},
  {id:'omSemente',rotulo:'Variação',tipo:'range',min:1,max:40,padrao:11},
 ],
 desenhar(ctx,{i,n,p}){
  const I=ISSEN,L=I.arquivo['fx/lightning.js'],Pt=I.arquivo['fx/particles.js'],{clamp,lerp,hash1,hash2,rgba,TAU}=I;
  const m=ctx.getTransform(),k=Math.hypot(m.a,m.b)||1,lado=Math.round(512*k);
  const fps=+el('fps').value||24,t=i/fps,s=p.omTamanho/100,sem=+p.omSemente,fase=i/n; // fase 0..1 da volta
  const P=L.pal(p.omPaleta==='cor'?[1,3,5].map(j=>parseInt(p.cor.slice(j,j+2),16)):p.omPaleta);
  const PR=p.omRaio==='mesma'?P:L.pal(p.omRaio);
  const [cena,xc]=issenTela('cena',lado),[luz,xl]=issenTela('luz',lado);
  // Câmera de tela: 1 metro = U px, origem no centro da cabeça. O ISSEN desenha em pixels da tela (setTransform 1).
  const U=100*k*s,hx=300*k,hy=256*k;
  const cam={x:0,y:0,z:-10,focal:U*10,project:(x,y)=>({x:hx+x*U,y:hy+y*U,s:U,z:10}),toScreen:c=>c.setTransform(1,0,0,1,0,0)};
  const S={t,frame:i,W:lado,H:lado,L:{scene:xc,emit:xl,back:xl,ui:xl},post:{},env:{},cam};
  const R=.62*U,tb=L.boilStep(t),pisca=1-.3*hash1(Math.floor(t*34)+sem); // pisca em degrau (Storm Lance)
  // 1) corpo: campo de energia do ISSEN correndo para a direita e afunilando na cabeça (rabo de cometa)
  L.drawCrackleField(S,{cx:hx-1.15*U,cy:hy,rx:1.75*U,ry:.82*U,angle:0,color:P,t,seed:sem+17,funnel:.55,density:.9,haze:.12,streamers:0,
   width:1.4,shake:false,k:.85,glitter:.8});
  // 2) cabeça: faixas chapadas concêntricas com borda ondulada própria (cena por baixo, luz por cima), núcleo branco pequeno
  const blob=(x,raio,amp,sd)=>{x.beginPath();const N=72;for(let j=0;j<=N;j++){const a=j/N*TAU,r=raio*(1+amp*(hash2(j%N*1.7+sd,tb*.61)-.5)+.06*Math.cos(a));
   const X=hx+Math.cos(a)*r*1.06,Y=hy+Math.sin(a)*r*.96;j?x.lineTo(X,Y):x.moveTo(X,Y)}x.closePath()};
  xc.save();xc.setTransform(1,0,0,1,0,0);
  for(const [cor,rr,amp] of [[P.dark,1.16,.12],[P.deep,1.0,.1],[P.mid,.82,.09]]){xc.fillStyle=rgba(cor);blob(xc,R*rr,amp,sem+rr*9);xc.fill()}
  xc.restore();
  xl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';
  for(const [cor,rr,amp,a] of [[P.hot,.6,.12,.55],[P.core,.3,.2,.95]]){xl.fillStyle=rgba(cor,a*pisca);blob(xl,R*rr,amp,sem*3+rr*7);xl.fill()}
  L.starGlint(xl,hx+R*.06,hy,R*.5*pisca,P,.8,hash1(tb)*.4);
  // 3) frente: dois crescentes de choque abrindo para a frente (o acerto de anime tem direção)
  for(const [rr,lw,cor,a] of [[1.25,.09,P.hot,.85],[1.42,.045,P.core,.6]]){
   xl.strokeStyle=rgba(cor,a);xl.lineWidth=R*lw;xl.lineCap='round';xl.beginPath();
   const amp=.12*(hash2(rr*5+sem,tb)-.5);xl.ellipse(hx+R*.05,hy,R*rr*(.62+amp),R*rr,0,-1.15,1.15);xl.stroke();
  }
  // 4) discos de choque correndo pelo corpo para trás (Nova Beam: fract(i/n + t·v)); ciclos inteiros por volta
  const nd=+p.omDiscos;
  for(let d=0;d<nd;d++){
   const f=(d/nd+fase*2)%1,x=hx-R*.6-f*2.3*U,ry=R*(1.05-.55*f)*(1+.55*f*.4),a=(1-f)*(f<.08?f/.08:1);
   if(a<.02)continue;
   xl.strokeStyle=rgba(P.hot,.7*a);xl.lineWidth=R*.05*(1-f*.6);xl.beginPath();xl.ellipse(x,hy,ry*.28,ry,0,0,TAU);xl.stroke();
   xl.strokeStyle=rgba(P.core,.5*a);xl.lineWidth=R*.018;xl.stroke();
  }
  xl.restore();
  // 5) raios (Storm Lance): fios do rabo até a frente da cabeça, contornando por cima e por baixo; mais 2 arcos que
  //    saltam para fora. lightningBolt ferve a 24 por segundo sozinho.
  const nr=+p.omRaios;
  for(let r=0;r<nr;r++){
   const lado2=r%2?1:-1,h=hash2(r+sem,3.1);
   const a={x:hx-lerp(1.3,2.2,h)*U,y:hy+lado2*lerp(.08,.3,hash2(r,7))*U};
   const b={x:hx+R*lerp(.6,1.0,hash2(r,tb*.3)),y:hy+lado2*R*lerp(.1,.6,hash2(r*3,tb*.7))};
   L.lightningBolt(S,xl,{a,b,seed:sem*31+r*7,width:lerp(1.9,1.0,r/Math.max(1,nr))*k*s,branches:.45,jitter:.26,bend:lado2*lerp(.05,.14,h),
    color:PR,t,k:pisca*(r?.75:1),flareA:0,flareB:.35,shake:false,under:false});
  }
  if(nr>0)for(let r=0;r<2;r++){
   const ang=(r?1:-1)*lerp(.6,1.4,hash2(r+sem,tb))+ (r?0:0),a={x:hx+Math.cos(ang)*R*.95,y:hy+Math.sin(ang)*R*.95};
   const len=lerp(.5,.95,hash2(r*9+sem,tb))*U,b={x:a.x+Math.cos(ang)*len,y:a.y+Math.sin(ang)*len};
   if(hash2(r*13+sem,tb)<.35)continue; // nem todo desenho tem arco saltando
   L.lightningBolt(S,xl,{a,b,seed:sem*53+r*11,width:1.3*k*s,branches:.6,jitter:.32,color:PR,t,k:pisca*.8,flareA:.3,flareB:0,shake:false,under:false});
  }
  // 6) faíscas soltas ao longo do corpo (não de um ponto só), andando para trás; ciclos inteiros por volta
  xl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';
  for(let f=0;f<22;f++){
   const h1=hash2(f,sem),h2=hash2(f*3.7,sem+1),ph=(h1+fase*(1+Math.floor(h2*2)))%1;
   const x=hx-R*.35-ph*2.6*U,y=hy+(h2-.5)*R*2.1*(1-.4*ph),comp=lerp(10,34,hash2(f,2))*k*s;
   const a=Math.sin(Math.PI*ph);if(a<.05)continue;
   L.sparkDash(xl,x+comp,y,x,y,lerp(1.2,2.4,hash2(f,5))*k*s,P,a*.85);
  }
  xl.restore();
  const comp=issenCompor(cena,luz,lado,p.omLuz/100,p.omBrilho/100);
  ctx.save();ctx.drawImage(comp,-256,-256,512,512);ctx.restore();
 }
});
