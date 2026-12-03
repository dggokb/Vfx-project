// Bola de energia (poder lançado): feita do esqueleto que todas as referências do dono têm em
// comum, sem copiar nenhum jogo. Uma massa compacta (2:1), frente branca e ciano, trás escura
// que se desfaz em fendas e numa cauda de fios para a mão, giro por dentro (dois arcos que
// rodam a cada desenho), borda quebrada em gotas, anel tracejado na mão no lançamento e pouco
// brilho. Faixas chapadas de cel (anime, não toon), sem contorno preto, de dois em dois.
// Três fases, cada uma uma folha de 16 quadros:
//  - Lançamento: casca curva com furos na mão -> bola esticada presa por fios -> pico (maior que
//    no voo) -> a bola sai (a folha do Voo continua dali) e a mão se desfaz em gotas;
//  - Voo (loop): a bola parada no quadro, girando por dentro; o jogo move. O quadro 16 emenda no 0;
//  - Estouro: achata no contato -> estoura cheia -> abre oca e racha para cima e para baixo ->
//    estilhaça em traços -> poeira.
registrarGerador({
 nome:'Bola de energia',
 perfil:{tint:'#408aff',particles:24},
 semGiro:true,   // voa reto: o jogo move e espelha
 params:[
  {id:'boFase',rotulo:'Fase',tipo:'select',padrao:'voo',opcoes:[['voo','Voo (loop)'],['lancamento','Lançamento (na mão)'],['estouro','Estouro (no acerto)']]},
  {id:'boAltura',rotulo:'Altura da bola',tipo:'range',min:40,max:120,padrao:72,unidade:' px'},
  {id:'boCauda',rotulo:'Cauda',tipo:'range',min:0,max:200,padrao:100,unidade:'%'},
  {id:'boGiro',rotulo:'Giro por dentro',tipo:'checkbox',padrao:true},
  {id:'boEscuro',rotulo:'Trás escura',tipo:'range',min:0,max:100,padrao:62,unidade:'%'},
  {id:'boBrilho',rotulo:'Brilho de fundo',tipo:'range',min:0,max:100,padrao:25,unidade:'%'},
  {id:'boDois',rotulo:'Animar de dois em dois',tipo:'checkbox',padrao:true},
 ],
 desenhar(ctx,{i,n,p,aleatorio}){
  const q=doisEmDois(i,p.boDois)%n,d=q>>1,forca=.75+p.forca/28,S=Math.min(2,p.boAltura/72*forca);
  // Cores: escuro (fora e trás, puxado para o violeta), cor, claro e miolo branco.
  const cor=p.cor,cores={D:corMistura(cor,'#140c5a',p.boEscuro/100),M:cor,C:corMistura(cor,'#ffffff',.62),B:'#ffffff'};
  cores.G=cores.M;
  const rnd=aleatorio(0xb01a+(p.boFase==='voo'?q%n:q)*7919),U=(a,b)=>a+(b-a)*rnd();
  const N=(m,s)=>m+s*Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(2*Math.PI*rnd());
  const pareto=a=>(1-rnd())**(-1/a)-1;
  const dens=p.particulas/24;
  // As formas vão para camadas e são pintadas na ordem D, M, cortes, C, B, G (cada uma chapada).
  const cam={D:[],M:[],X:[],C:[],B:[],G:[],P:[]};
  const poli=(k,pts)=>cam[k].push(pts);
  // Traço afilado nas duas pontas (fio, gota, fenda).
  const risco=(k,x0,y0,x1,y1,w)=>{
   let dx=x1-x0,dy=y1-y0;const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;const a=[],b=[];
   for(let j=0;j<=15;j++){const u=j/15,e=w*Math.sin(Math.PI*u)+.3,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;a.push([x-dy*e,y+dx*e]);b.push([x+dy*e,y-dx*e])}
   poli(k,a.concat(b.reverse()));
  };
  // Arco de elipse afilado nas pontas (giro, anel).
  const arco=(k,cx,cy,rx,ry,a0,a1,w)=>{
   const a=[],b=[];
   for(let j=0;j<40;j++){const u=j/39,t=a0+(a1-a0)*u,e=w*Math.sin(Math.PI*u)**.7+.2;
    let nx=Math.cos(t),ny=Math.sin(t)*rx/Math.max(ry,1);const nn=Math.hypot(nx,ny);nx/=nn;ny/=nn;
    const x=cx+Math.cos(t)*rx,y=cy+Math.sin(t)*ry;a.push([x+nx*e,y+ny*e]);b.push([x-nx*e,y-ny*e])}
   poli(k,a.concat(b.reverse()));
  };
  // Borda que ferve: ruído suave, sorteado de novo a cada desenho.
  const borda=(m,amp,k=9)=>{const v=[...Array(k)].map(()=>U(-1,1));
   return [...Array(m)].map((_,j)=>{const f=j/(m-1)*(k-1),i0=Math.min(k-2,Math.floor(f));return 1+amp*(v[i0]+(v[i0+1]-v[i0])*(f-i0))})};
  // Ovo deitado: frente redonda, trás comprida afinando.
  const ovo=(k,cx,cy,L,Hh,r,ampTras=0)=>{
   const m=r.length,pts=[],info=[];
   for(let j=0;j<m;j++){const a=-Math.PI+2*Math.PI*j/m,x=Math.cos(a),y=Math.sin(a),tras=x<0;
    const rx=tras?L*.62:L*.38,ry=Hh/2*(tras?1-.35*Math.abs(x)**1.5:1),rr=r[j]*(1+ampTras*Math.max(0,-x));
    pts.push([cx+x*rx*rr,cy+y*ry*rr]);info.push([x,y,rx,ry,rr])}
   poli(k,pts);return info;
  };
  // A massa em voo: camadas, cauda, borda quebrada, fendas atrás, línguas de tom e o giro.
  const corpo=(cx,cy,L,Hh,densidade=1,giro=true,fase=0)=>{
   const info=ovo('D',cx,cy,L,Hh,borda(240,.07),.10);
   ovo('M',cx+L*.07,cy,L*.84,Hh*.80,borda(240,.06));
   ovo('C',cx+L*.12,cy,L*.70,Hh*.68,borda(240,.05));
   ovo('B',cx+L*.19,cy-Hh*.03,L*.48,Hh*.52,borda(240,.05));
   const cauda=p.boCauda/100;
   for(let k=0;k<Math.round(9*densidade);k++){
    const yy=cy+U(-.36,.36)*Hh,x0=cx-L*U(.05,.3),Lc=L*U(.35,.85)*(1-Math.abs(yy-cy)/Hh)*cauda,w=U(1.8,4.2)*S;
    if(Lc<2)continue;
    risco('D',x0-Lc,yy+N(0,4*S)+(yy-cy)*.25,x0,yy,w);
    if(rnd()<.55)risco('M',x0-Lc*.6,yy,x0+L*.1,yy,w*.55);
   }
   const nGotas=Math.round(46*densidade*dens),usados=new Set();
   for(let g=0;g<nGotas;g++){
    let j=Math.floor(rnd()*info.length);while(usados.has(j))j=(j+1)%info.length;usados.add(j);
    const [x,y,rx,ry,rr]=info[j],bx=cx+x*rx*rr,by=cy+y*ry*rr;let an=Math.atan2(y*ry,x*rx);
    an=an*.5+(x<0?Math.PI*Math.sign(an):0)*.5+N(0,.15);
    const Lf=Math.min(pareto(2.5)*5+3*(x<0?1.7:.8),20)*S,gw=U(.4,1.3)*S;
    if(rnd()<.25){const s=U(3,7)*S;risco('D',bx+Math.cos(an)*s,by+Math.sin(an)*s,bx+Math.cos(an)*(s+Lf*.6),by+Math.sin(an)*(s+Lf*.6),gw)}
    else risco('D',bx,by,bx+Math.cos(an)*Lf,by+Math.sin(an)*Lf,gw);
   }
   for(let k=0;k<Math.round(7*densidade);k++){
    const yy=cy+U(-.32,.32)*Hh,x0=cx-L*U(.1,.5),l=U(12,34)*S;risco('X',x0-l,yy,x0,yy,U(.7,1.5)*S);
   }
   for(const [k,x_,sp,nn] of [['C',cx-L*.05,.26,6],['B',cx+L*.06,.18,4]])
    for(let j=0;j<nn;j++){const yy=cy+U(-sp,sp)*Hh,l=L*U(.18,.42);risco(k,x_-l,yy+(yy-cy)*.2,x_+L*.12,yy,Hh*U(.04,.08))}
   if(giro&&p.boGiro){
    const gx=cx+L*.12,grx=L*.17,gry=Hh*.30;
    for(const s of [0,Math.PI])arco('G',gx,cy,grx,gry,fase+s,fase+s+2.3,Hh*.06);
    arco('G',gx-L*.03,cy,grx*1.6,gry*1.45,fase+1.4,fase+2.7,Hh*.035);
   }
  };
  // Anel tracejado na mão, de lado (elipse fina em pé).
  const anel=(x,y,ry,nn,falha,w)=>{
   const rx=ry*.22,a0=U(0,.5);
   for(let j=0;j<nn;j++){if(rnd()<falha)continue;const a=a0+j*2*Math.PI/nn;
    arco('C',x,y,rx,ry,a,a+2*Math.PI/nn*.8,w);arco('D',x-S,y,rx*1.15,ry*1.06,a,a+2*Math.PI/nn*.45,w*.6)}
  };
  const fase=q/n*Math.PI*2;   // uma volta inteira no laço: o giro fecha no quadro 16 (45° por desenho)
  let brilho=null;            // [x, y, raio] do brilho de fundo
  if(p.boFase==='voo'){
   const cx=60*S,L=140*S,Hh=72*S;
   corpo(cx,N(0,1.2*S),L,Hh,1,true,fase);brilho=[cx+L*.12,0,Hh*.9];
  }else if(p.boFase==='lancamento'){
   const MAO=-190;
   if(d===0){
    // Casca grossa e curva na mão, côncava para a mão, com furos e borda de fios.
    const R=72*S,aa=[...Array(90)].map((_,j)=>-1.25+2.5*j/89);
    const lente=(f,t,ry,k)=>poli(k,aa.map(a=>[MAO+(f[0]+Math.cos(a)*f[1])*S,Math.sin(a)*ry]).concat(aa.map(a=>[MAO+(t[0]+Math.cos(a)*t[1])*S,Math.sin(a)*ry*.97]).reverse()));
    lente([6,58],[14,12],R,'D');lente([10,48],[17,13],R*.88,'M');lente([15,36],[20,13],R*.7,'C');lente([20,24],[22,12],R*.45,'B');
    for(let k=0;k<30;k++){const t=U(-1.2,1.2),bx=MAO+(10+Math.cos(t)*40)*S,by=Math.sin(t)*R,an=t*1.1,l=U(3,10)*S;risco('D',bx,by,bx+Math.cos(an)*l,by+Math.sin(an)*l,U(.6,1.3)*S)}
    for(let k=0;k<12;k++){const t=U(-1.15,1.15),hx=MAO+(U(22,42)*Math.cos(t)+6)*S,hy=Math.sin(t)*R*.85,r=U(1.5,3.5)*S;
     cam.X.push([...Array(12)].map((_,j)=>[hx+Math.cos(j*Math.PI/6)*r,hy+Math.sin(j*Math.PI/6)*r]));cam.furos=true}
    for(let k=0;k<5;k++){const y=U(-30,30)*S;risco('M',MAO-6*S,y,MAO+24*S,y*.9,U(1,2)*S)}
    anel(MAO+8*S,0,34*S,9,.15,3*S);brilho=[MAO+30*S,0,R*.8];
   }else if(d===1){
    corpo(MAO+95*S,0,150*S,78*S,1.2,true,fase);
    for(let k=0;k<6;k++){const y=U(-24,24)*S;risco('M',MAO-4*S,y,MAO+50*S,y+N(0,2*S),U(1.4,2.6)*S)}
    anel(MAO+4*S,0,56*S,11,.25,2.6*S);brilho=[MAO+110*S,0,70*S];
   }else if(d===2){
    corpo(MAO+150*S,0,160*S,92*S,1.1,true,fase);anel(MAO-2*S,0,74*S,13,.5,1.9*S);brilho=[MAO+170*S,0,82*S];
   }else if(d===3){
    corpo(MAO+235*S,0,140*S,72*S,1,true,fase);anel(MAO-6*S,0,88*S,15,.75,1.3*S);brilho=[MAO+255*S,0,65*S];
   }else{
    // A mão se desfaz: fios curtos e gotas que vão sumindo (quebra, não transparência).
    const k=d-4,qt=[14,9,5,0][k];
    for(let j=0;j<qt;j++){const y=U(-40,40)*S,x=MAO+U(0,60)*S+k*10*S,l=U(6,22)*S*(1-k*.25);risco(rnd()<.5?'D':'M',x,y,x+l,y+N(0,2*S),U(.7,1.6)*S)}
    for(let j=0;j<[22,14,8,0][k];j++){const a=U(0,2*Math.PI),r=U(20,90)*S;cam.M.push(circulo(MAO+Math.cos(a)*r*.4+20*S,Math.sin(a)*r,U(.7,1.6)*S))}
   }
  }else{
   // Estouro: o contato fica na origem.
   if(d===0){corpo(4*S,0,70*S,86*S,.6,false);brilho=[10*S,0,60*S]}
   else if(d<=3){
    const k=d-1,Rx=[46,62,70][k]*S,Ry=[56,80,92][k]*S,r=borda(260,.12,13),a=[...Array(260)].map((_,j)=>-Math.PI+2*Math.PI*j/260);
    const bx=a.map((t,j)=>Math.cos(t)*Rx*r[j]),by=a.map((t,j)=>Math.sin(t)*Ry*r[j]);
    poli('D',a.map((_,j)=>[bx[j],by[j]]));
    // Franja de fios para fora (mais longa a cada desenho).
    const idx=[...Array(260).keys()].sort(()=>rnd()-.5).slice(0,[150,190,170][k]);
    for(const j of idx){const an=a[j]+N(0,.15),l=Math.min(pareto(2.6)*[7,11,13][k]+[5,8,10][k],[18,28,34][k])*S,g=U(.5,1.5)*S*(k===2?.75:1);
     risco('D',bx[j],by[j],bx[j]+Math.cos(an)*l,by[j]+Math.sin(an)*l,g);
     if(rnd()<.35)risco('M',bx[j]-Math.cos(an)*4*S,by[j]-Math.sin(an)*4*S,bx[j]+Math.cos(an)*l*.6,by[j]+Math.sin(an)*l*.6,g*.6)}
    const ri=borda(260,.10,11),el_=(f,dx=0)=>a.map((t,j)=>[dx+Math.cos(t)*Rx*f*ri[j],Math.sin(t)*Ry*f*ri[j]]);
    if(k===0){
     // Ainda uma massa só: cheia, miolo branco, o giro ainda aparece.
     poli('M',el_(.86,6*S));poli('C',el_(.70,6*S));poli('B',el_(.48,6*S));
     if(p.boGiro)for(const s of [0,Math.PI])arco('G',4*S,0,Rx*.32,Ry*.4,fase+s,fase+s+2.2,3.5*S);
     brilho=[0,0,Rx*1.3];
    }else{
     // Abre oca e racha nos lados do eixo do golpe: vira dois respingos (para cima e para baixo).
     const fora=[.86,.80][k-1],claro=[.74,.70][k-1],oco=[.66,.64][k-1],abre=[.6,.8][k-1];
     poli('M',el_(fora));poli('C',el_(claro));poli('B',el_(claro*.95));
     cam.oco=[el_(oco)];
     for(const s of [0,Math.PI]){const w=[[0,0]];for(let j=0;j<8;j++){const u=-abre+2*abre*j/7;w.push([Math.cos(s+u)*400,Math.sin(s+u)*400])}cam.oco.push(w)}
     for(let j=0;j<[16,12][k-1];j++){const s=(rnd()<.5?0:Math.PI)+N(0,.25),r0=U(.3,.8),l=U(12,30)*S,x0=Math.cos(s)*Rx*r0,y0=Math.sin(s)*Ry*r0;
      cam.depois=cam.depois||[];cam.depois.push(['P',x0,y0,x0+Math.cos(s)*l,y0+Math.sin(s)*l,U(.8,1.8)*S])}
     for(let j=0;j<[14,8][k-1];j++){const an=U(-Math.PI,Math.PI),rr=U(.15,.5);cam.restos=cam.restos||[];cam.restos.push([Math.cos(an)*Rx*rr,Math.sin(an)*Ry*rr,an])}
     brilho=[0,0,Rx*1.1];
    }
   }else if(d<=5){
    // Estilhaça: traços ao longo dos raios, o centro vazio.
    const k=d-4;
    for(let j=0;j<[70,46][k];j++){const an=U(-Math.PI,Math.PI),rr=1/Math.hypot(Math.cos(an)/70,Math.sin(an)/92)*U(.35,1.25)*[1,1.3][k]*S,l=U(5,16)*S*[1,.8][k];
     const x0=Math.cos(an)*rr,y0=Math.sin(an)*rr;risco(rnd()<.6?'D':'M',x0,y0,x0+Math.cos(an)*l,y0+Math.sin(an)*l,U(.8,1.8)*S*[1,.8][k])}
   }else{
    // Poeira: pontinhos, cada vez menos.
    for(let j=0;j<[40,18][d-6];j++){const an=U(-Math.PI,Math.PI),rr=1/Math.hypot(Math.cos(an)/80,Math.sin(an)/100)*U(.5,1.5)*S;
     cam.M.push(circulo(Math.cos(an)*rr,Math.sin(an)*rr,U(.7,1.6)*S*(d===7?.8:1)))}
   }
  }
  // Pinta: cada forma chapada sozinha (sem furo por sentido de giro entre formas sobrepostas).
  const pinta=(lista,corK)=>{ctx.fillStyle=corK;for(const pts of lista){ctx.beginPath();pts.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill()}};
  const corta=lista=>{ctx.save();ctx.globalCompositeOperation='destination-out';pinta(lista,'#000');ctx.restore()};
  pinta(cam.D,cores.D);pinta(cam.M,cores.M);
  if(!cam.furos)corta(cam.X);
  pinta(cam.C,cores.C);pinta(cam.B,cores.B);
  if(cam.furos)corta(cam.X);
  if(cam.oco)corta(cam.oco);
  if(cam.depois)for(const [k,...a] of cam.depois)risco(k,...a);
  if(cam.restos)for(const [x,y,an] of cam.restos)arco('G',x,y,6*S,9*S,an,an+1.5,1.4*S);
  pinta(cam.P,cores.M);
  pinta(cam.G,cores.G);
  // Pouco brilho, atrás de tudo.
  if(brilho&&p.boBrilho>0){ctx.save();ctx.globalCompositeOperation='destination-over';ctx.translate(brilho[0],brilho[1]);ctx.scale(1.35,1);
   brilhoFundo(ctx,brilho[2],cores.M,p.boBrilho/100);ctx.restore()}
  function circulo(x,y,r){return [...Array(10)].map((_,j)=>[x+Math.cos(j*Math.PI/5)*r,y+Math.sin(j*Math.PI/5)*r])}
 }
});
