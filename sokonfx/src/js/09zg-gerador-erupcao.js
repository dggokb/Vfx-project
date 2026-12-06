// Erupção de cristais: junta os dois repositórios escolhidos pelo dono (skill .claude/skills/issen-threejs).
//  - Do threejs-vfx (Frost Lance, src/abilities/IceAbility.js): a ESTRUTURA. Uma frente de fratura corre pelo chão
//    em linha; os cristais brotam atrás dela, pequenos e densos no pé de quem lança e abrindo numa parede de lâminas
//    no fim, com um aglomerado no ponto de impacto; cada um nasce quando a frente passa, com passa-do-ponto; segura
//    e depois quebra em onda, do perto para o longe.
//  - Do ISSEN (vendor/issen, MIT): o DESENHO. Cristais são poliedros 3D de verdade projetados pela câmera do Issen
//    e pintados em 3 tons chapados por faceta (camada de cena) com aro, brilho e ponta acesa na camada de luz;
//    estilhaços, onda de choque no chão, faíscas e brilhos; formas fervendo a 24 por segundo; e o compositor
//    (cena por baixo, luz somada, brilho em níveis) de issenCompor, no 09zf.
// O tempo do efeito se ajusta ao número de quadros: D = n/fps, e cada fase é uma fração de D.
registrarGerador({
 nome:'Erupção de cristais',
 perfil:{tint:'#50b4ff',particles:24},
 params:[
  {id:'ecPaleta',rotulo:'Cristal',tipo:'select',padrao:'ice',opcoes:[['ice','Gelo (azul)'],['crimson','Carmim'],['amethyst','Ametista']]},
  {id:'ecTamanho',rotulo:'Tamanho',tipo:'range',min:60,max:140,padrao:100,unidade:'%'},
  {id:'ecQuantidade',rotulo:'Cristais na linha',tipo:'range',min:8,max:34,padrao:20},
  {id:'ecFim',rotulo:'Fim',tipo:'select',padrao:'quebra',opcoes:[['quebra','Quebra em estilhaços (Issen)'],['afunda','Afunda no chão (threejs-vfx)']]},
  {id:'ecLuz',rotulo:'Força da luz',tipo:'range',min:60,max:300,padrao:110,unidade:'%'},
  {id:'ecBrilho',rotulo:'Brilho em volta',tipo:'range',min:0,max:200,padrao:70,unidade:'%'},
  {id:'ecSemente',rotulo:'Variação',tipo:'range',min:1,max:40,padrao:5},
 ],
 desenhar(ctx,{i,n,p}){
  const I=ISSEN,{clamp,lerp,hash1,hash2,rgba,E}=I,C=I.arquivo['fx/crystals.js'],P=I.arquivo['fx/particles.js'];
  const m=ctx.getTransform(),k=Math.hypot(m.a,m.b)||1,lado=Math.round(512*k);
  const fps=+el('fps').value||24,t=i/fps,D=Math.max(.4,n/fps),s=p.ecTamanho/100,sem=+p.ecSemente,G=p.ecPaleta;
  const [cena,xc]=issenTela('cena',lado),[luz,xl]=issenTela('luz',lado);
  // Câmera do Issen: metros, x para a direita, y para BAIXO, z para dentro. Chão em y=0, visto um pouco de cima.
  const cam=new I.Camera(lado,lado);cam.y=-1.1;cam.z=-11;cam.cy=lado*.4;
  const S={t,frame:i,W:lado,H:lado,L:{scene:xc,emit:xl,back:xl,ui:xl},post:{},env:{},cam};
  const tb=P.boil(t);
  // Linha do golpe e fases (frações de D), na receita do Frost Lance.
  const x0=-3.6*s,x1=2.3*s,tF0=.03*D,tI=.34*D,tS0=.64*D;
  const frenteU=tt=>clamp((tt-tF0)/(tI-tF0));
  const frenteS=tt=>Math.pow(frenteU(tt),1.3); // sai parada e acelera: "eased off a standstill"
  const xDe=sl=>lerp(x0,x1,sl);
  const cris=erupcaoCristais(sem,+p.ecQuantidade,s);
  // --- marca de gelo no chão (cena) e fenda acesa (luz) até a frente
  const sF=frenteS(t),fimMarca=1-clamp((t-tS0-.2*D)/(.3*D));
  if(sF>0&&fimMarca>0){
   const Gp=C.GEM[G]||C.GEM.ice,segs=28,cima=[],baixo=[],fenda=[];
   for(let j=0;j<=segs;j++){
    const sl=sF*j/segs,x=xDe(sl),w=(.12+.42*sl)*s*(.75+.5*hash2(j*1.7+sem,tb*.37));
    const zc=(hash2(j*.9,sem)-.5)*.12;
    cima.push(cam.project(x,0,zc-w));baixo.push(cam.project(x,0,zc+w));
    fenda.push(cam.project(x+(hash2(j,tb)-.5)*.06,0,zc+(hash2(j*3.1,tb+1)-.5)*.14*s));
   }
   xc.save();xc.setTransform(1,0,0,1,0,0);xc.globalAlpha=.85*fimMarca;
   for(const [cor,enc] of [[Gp.dark,1],[Gp.body,.55]]){
    xc.fillStyle=rgba(cor);xc.beginPath();
    cima.forEach((q,j)=>{const b=baixo[j],cx=(q.x+b.x)/2,cy=(q.y+b.y)/2,X=cx+(q.x-cx)*enc,Y=cy+(q.y-cy)*enc;j?xc.lineTo(X,Y):xc.moveTo(X,Y)});
    for(let j=baixo.length-1;j>=0;j--){const q=cima[j],b=baixo[j],cx=(q.x+b.x)/2,cy=(q.y+b.y)/2;xc.lineTo(cx+(b.x-cx)*enc,cy+(b.y-cy)*enc)}
    xc.fill();
   }
   xc.restore();
   const pl=Gp.glow;
   xl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';xl.lineJoin='round';
   for(const [cor,lw,a] of [[pl.mid,6,.35],[pl.hot,2.6,.8],[pl.core,1.1,1]]){
    xl.strokeStyle=rgba(cor,a*fimMarca);xl.lineWidth=lw*k*s;xl.beginPath();fenda.forEach((q,j)=>j?xl.lineTo(q.x,q.y):xl.moveTo(q.x,q.y));xl.stroke();
   }
   // cabeça da frente: estrela e faíscas enquanto corre
   if(t<tI+.02){const q=fenda[fenda.length-1];P.drawStar(xl,q.x,q.y,26*k*s*(.8+.4*hash1(tb)),{color:pl,alpha:.9,rot:hash1(tb*1.3)*.6,aspect:1.4,diag:.3})}
   xl.restore();
  }
  if(t>=tF0)P.drawParticles(S,{kind:'sparks',seed:sem+3,origin:{x:x0,y:-.05,z:0},t,t0:tF0,count:18,speed:7*s,dir:{x:1,y:-.6,z:0},cone:.6,life:.35,size:.03*s,tail:.05,color:(C.GEM[G]||C.GEM.ice).glow,emitDur:tI-tF0,box:null});
  // --- cristais: nascem quando a frente passa, passam do ponto, seguram e quebram em onda
  const vivos=[];
  for(const c of cris){
   // nasce quando a frente passa (+ atraso sorteado até 0,09 s); o aglomerado do fim nasce todo no impacto
   const t0=(c.fim?tI:tF0+Math.pow(c.s,1/1.3)*(tI-tF0))+c.atraso*Math.min(1,D);
   const ts=c.fim?tS0+.15*D+c.atraso*D*.4:tS0+c.s*.13*D+c.atraso*D*.4;
   const afunda=p.ecFim==='afunda';
   if(t<t0)continue;
   const base={x:xDe(c.s)+c.dx*s,y:0,z:c.dz*s};
   if(t>=ts&&!afunda){
    // quebra: estouro serrilhado de 2 desenhos + estilhaços que caem e giram
    const dt=t-ts,q=cam.project(base.x+c.dir.x*c.L*.5,base.y+c.dir.y*c.L*.5,base.z);
    if(q&&dt<4/24&&c.L>.9*s){ // só os grandes estouram; os pequenos só soltam estilhaçosxl.save();xl.setTransform(1,0,0,1,0,0);xl.globalCompositeOperation='lighter';
     P.burstFlash(xl,q.x,q.y,Math.min(110*k,c.L*q.s*.32)*(1+.25*Math.floor(dt*24)),{color:(C.GEM[G]||C.GEM.ice).glow,alpha:dt<2/24?1:.6,seed:c.seed,tb:Math.floor(dt*24),spikes:9,mode:dt<2/24?undefined:'line'});xl.restore()}
    C.drawShards(S,{seed:c.seed,origin:{x:base.x+c.dir.x*c.L*.45,y:base.y+c.dir.y*c.L*.45,z:base.z},t,t0:ts,count:Math.round(6+c.L*7),spread:c.L*.28,speed:2.2+c.L*1.6,dir:{x:.35,y:-1,z:0},cone:1.1,gravity:9,drag:.9,size:c.L*.11,life:1.1,palette:G,glow:.8,flash:0,glitter:.5});
    continue;
   }
   // Receita do IceAbility: sobe com outQuint em 0,17 s e depois uma mola amortecida (1 + 0,26·sen(14τ)·e^(−τ/0,55));
   // o cristal SAI DO CHÃO deslizando (a parte de baixo fica escondida), não cresce do zero; escala vai de 0,86 a 1.
   const sobe=Math.max(.06,Math.min(.17,.2*D)),tau=t-t0,ga=clamp(tau/sobe);
   let emerge=E.outQuint(ga);if(ga>=1)emerge=1+.26*Math.sin((tau-sobe)*14)*Math.exp(-(tau-sobe)/.55);
   if(afunda&&t>ts)emerge*=1-E.inCubic(clamp((t-ts)/Math.max(.08,.18*D)));
   if(emerge<=.01)continue;
   const L=c.L*(.86+.14*Math.min(1,emerge)),afund=(emerge-1)*c.L*.85;
   const crack=!afunda&&t>=ts-1/24?2:!afunda&&t>=ts-2/24?1:0;
   const meio=L*.5+afund;
   const centro={x:base.x+c.dir.x*meio,y:base.y+c.dir.y*meio,z:base.z+c.dir.z*meio};
   vivos.push({z:centro.z,c,centro,L,crack,base,flash:clamp(1-tau/.1)});
  }
  vivos.sort((a,b)=>b.z-a.z);
  for(const v of vivos){
   // corta o que está abaixo do chão, na profundidade da base do cristal
   const chao=cam.project(v.base.x,0,v.base.z).y;
   for(const x of [xc,xl]){x.save();x.setTransform(1,0,0,1,0,0);x.beginPath();x.rect(0,0,lado,chao);x.clip()}
   C.drawGem(S,v.c.geom,v.centro,erupcaoBase(v.c.dir,v.c.roll),v.L,{pal:G,glow:1,alpha:1,flash:v.flash,tb,seed:v.c.seed,width:v.c.largura,tip:.45,crack:v.crack});
   xc.restore();xl.restore();
  }
  // --- impacto no fim da linha: onda no chão, clarão e névoa
  if(t>=tI){
   I.arquivo['fx/shockwave.js'].drawShockwave(S,{x:x1,y:0,z:0,t,t0:tI,maxR:2.4*s,color:(C.GEM[G]||C.GEM.ice).glow,thickness:.32*s,duration:.5,plane:'ground',rings:2,wall:.5*s,dust:.7,seed:sem});
   P.drawParticles(S,{kind:'glitter',seed:sem+9,box:{x0:x0,x1:x1,y0:-1.6*s,y1:-.1,z0:-.4,z1:.4},t,t0:tI,count:40,life:1.4,size:.06*s,color:(C.GEM[G]||C.GEM.ice).glow});
  }
  const comp=issenCompor(cena,luz,lado,p.ecLuz/100,p.ecBrilho/100);
  ctx.save();ctx.drawImage(comp,-256,-256,512,512);ctx.restore();
 }
});
// Base de 3 eixos para um cristal que aponta em d, girado em roll em volta dele (mesma conta do basis() do Issen).
function erupcaoBase(d,roll){
 const V=ISSEN.arquivo['fx/particles.js'].V;
 const ref=Math.abs(d.y)<.92?{x:0,y:-1,z:0}:{x:0,y:0,z:1};
 const u0=V.norm(V.cross(d,ref)),w0=V.cross(d,u0),c=Math.cos(roll),s=Math.sin(roll);
 return {d,u:{x:u0.x*c+w0.x*s,y:u0.y*c+w0.y*s,z:u0.z*c+w0.z*s},w:{x:w0.x*c-u0.x*s,y:w0.y*c-u0.y*s,z:w0.z*c-u0.z*s}};
}
// Lista de cristais da linha (guardada por semente, quantidade e tamanho). Receita do Frost Lance: tamanho cresce com
// a distância (pequeno e denso no pé, parede no fim) e um aglomerado em leque no ponto de impacto.
const erupcaoCache={};
function erupcaoCristais(sem,qtd,s){
 const chave=sem+'_'+qtd+'_'+s;if(erupcaoCache[chave])return erupcaoCache[chave];
 const {RNG,lerp}=ISSEN,{V}=ISSEN.arquivo['fx/particles.js'],{gemGeometry}=ISSEN.arquivo['fx/crystals.js'];
 const r=new RNG(sem*911+qtd),lista=[];
 const novo=(sl,L,ang,lateral,fim)=>{
  const seed=sem*1000+lista.length*17+3;
  const dir=V.norm({x:Math.sin(ang),y:-Math.cos(ang),z:lateral});
  lista.push({s:sl,L,dir,roll:r.range(0,6.28),seed,largura:r.range(.75,1.15),fim,atraso:r.range(0,.09),
   dx:r.range(-.08,.08),dz:r.range(-.35,.35)*(.3+sl),
   geom:gemGeometry(seed,{sides:r.next()<.5?5:6,rad:r.range(.13,.19),front:r.range(.2,.32),chisel:r.next()<.4})});
 };
 // IceAbility: 22% vão para o aglomerado do impacto; o resto em along=((j+r)/N)^0,85 (junta perto do alvo);
 // altura lerp(0,5; 3,1; s^1,7) com inchaço no pico, inclinação 0,42·(0,35+0,65s) para longe de quem lança.
 const nFim=Math.max(3,Math.round(qtd*.22)),nLinha=qtd-nFim;
 for(let j=0;j<nLinha;j++){
  const sl=.04+.92*Math.pow((j+r.next())/nLinha,.85);
  const inchar=1+.45*Math.max(0,Math.min(1,(sl-.72)/.28));
  const L=lerp(.5,3.1,Math.pow(sl,1.7))*.55*inchar*r.range(.7,1.3)*s;
  novo(sl,L,.42*(.35+.65*sl)*r.range(.4,1.3),r.range(-.35,.35),false);
 }
 for(let j=0;j<nFim;j++)novo(r.range(.95,1),lerp(1.2,2.0,r.next())*s,lerp(-.75,.95,(j+r.range(0,1))/nFim),r.range(-.4,.4),true);
 return erupcaoCache[chave]=lista;
}
