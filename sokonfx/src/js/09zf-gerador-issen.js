// Energia Issen: os efeitos de energia do ISSEN 一閃 (Leon Lin, licença MIT; vendor/issen) dentro do
// Sōkon. Três tipos: raio (árvore de galhos em que o zigue-zague diminui a cada nível), corte em lua
// crescente (faixas de cor com borda irregular que racham em pedaços) e estouro de energia (estrela,
// riscos radiais, anéis quebrados e faíscas).
// O jeito Issen de pintar energia, que é o que muda o nível:
//  - duas camadas: a de baixo (cena) leva por cima de tudo o tom escuro e a cor saturada chapados; a de
//    cima (luz) soma núcleo branco, faixa quente e brilho. Sem a de baixo a luz somada vira pastel;
//  - paleta de 5 tons por cor: núcleo, quente, cor, fundo e borda escura;
//  - a forma "ferve" a 24 por segundo (sorteio novo a cada 1/24 s), como efeito desenhado à mão;
//  - o brilho é feito depois, da camada de luz, em vários níveis de borrão somados (o Issen faz isso em
//    WebGL; aqui é Canvas2D, para abrir offline no celular).
const ISSEN=ISSEN_MODULO();
const issenTelas={};
function issenTela(nome,lado){
 let c=issenTelas[nome];
 if(!c||c.width!==lado){c=issenTelas[nome]=document.createElement('canvas');c.width=c.height=lado}
 const x=c.getContext('2d');x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over';x.filter='none';x.clearRect(0,0,lado,lado);
 return [c,x];
}
// Faz no Canvas2D o que o compositor WebGL do Issen faz: cena por baixo, camada de luz somada com ganho e brilho
// em 5 níveis de borrão somados. Usado também pelo gerador Erupção de cristais.
function issenCompor(cena,luz,lado,ganho,brilho){
 const [comp,xo]=issenTela('comp',lado);
 xo.drawImage(cena,0,0);
 xo.globalCompositeOperation='lighter';
 for(let g=ganho;g>.01;g-=1){xo.globalAlpha=Math.min(1,g);xo.drawImage(luz,0,0)}
 if(brilho>0){
  let ant=luz;
  [.55,.45,.38,.3,.24].forEach((peso,n)=>{
   const l=Math.max(4,lado>>(n+1)),[c,x]=issenTela('brilho'+n,l);
   x.filter='blur(1.5px)';x.drawImage(ant,0,0,l,l);x.filter='none';ant=c;
   xo.globalAlpha=Math.min(1,peso*brilho);xo.drawImage(c,0,0,lado,lado);
  });
 }
 xo.globalAlpha=1;xo.globalCompositeOperation='source-over';
 return comp;
}
registrarGerador({
 nome:'Energia Issen',
 perfil:{tint:'#2a9cff',particles:24},
 params:[
  {id:'isTipo',rotulo:'Tipo',tipo:'select',padrao:'raio',opcoes:[['raio','Raio'],['corte','Corte em lua'],['estouro','Estouro de energia']]},
  {id:'isPaleta',rotulo:'Paleta',tipo:'select',padrao:'cor',opcoes:[['cor','Da cor da energia'],['blue','Azul elétrico'],['red','Carmim'],['violet','Violeta'],['gold','Dourado'],['white','Branco']]},
  {id:'isTamanho',rotulo:'Tamanho',tipo:'range',min:50,max:140,padrao:100,unidade:'%'},
  {id:'isLuz',rotulo:'Força da luz',tipo:'range',min:100,max:300,padrao:200,unidade:'%'},
  {id:'isBrilho',rotulo:'Brilho em volta',tipo:'range',min:0,max:200,padrao:100,unidade:'%'},
  {id:'isSemente',rotulo:'Variação',tipo:'range',min:1,max:40,padrao:7},
 ],
 desenhar(ctx,{i,p}){
  const m=ctx.getTransform(),k=Math.hypot(m.a,m.b)||1,lado=Math.round(512*k);
  const fps=+el('fps').value||24,t=i/fps,s=p.isTamanho/100,semente=+p.isSemente;
  const [cena,xc]=issenTela('cena',lado),[luz,xl]=issenTela('luz',lado);
  const cor=p.isPaleta==='cor'?[1,3,5].map(j=>parseInt(p.cor.slice(j,j+2),16)):p.isPaleta;
  const S={t,frame:i,W:512,H:512,L:{scene:xc,emit:xl,back:xl,ui:xl},post:{},env:{},
   cam:{toScreen:c=>c.setTransform(k,0,0,k,0,0),project:()=>null}};
  const {prog,E,clamp}=ISSEN;
  if(p.isTipo==='raio'){
   // Golpe de raio: acende, fica, pisca e some em 0,6 s; o galho principal aponta para a direita.
   const env=t<.04?t/.04:t<.3?1:clamp(1-(t-.3)/.3);
   const a={x:256-190*s,y:262},b={x:256+190*s,y:244};
   ISSEN.lightningBolt(S,xl,{a,b,seed:semente,width:3.4*s,branches:.75,bend:.08,color:cor,t,k:env,shake:true,flareA:.4,flareB:.9});
   ISSEN.lightningBolt(S,xl,{a:{x:a.x+20*s,y:a.y+14*s},b:{x:b.x-30*s,y:b.y-26*s},seed:semente*13+5,width:1.6*s,branches:.5,bend:-.15,color:cor,t,k:env*.8,shake:true,flareB:0});
  }else if(p.isTipo==='corte'){
   // Receita do Issen para corte de personagem: ataque rápido, quebra longa e elegante.
   ISSEN.drawSlashArc(S,{cx:256,cy:268,r:168*s,a0:-2.75,a1:.5,tilt:.25,rot:-.1,color:cor,t,seed:semente,
    progress:prog(t,0,.1,E.outQuart),fade:prog(t,.1,.62),sweepDur:.1,fadeDur:.52});
  }else{
   ISSEN.drawEnergyBurst(S,{x:256,y:256,t,t0:0,dur:.66,r:205*s,color:cor,seed:semente+22,squash:.9});
  }
  // Composição: cena por baixo, luz somada com ganho, brilho em 5 níveis de borrão somados.
  const comp=issenCompor(cena,luz,lado,p.isLuz/100,p.isBrilho/100);
  ctx.save();ctx.drawImage(comp,-256,-256,512,512);ctx.restore();
 }
});
