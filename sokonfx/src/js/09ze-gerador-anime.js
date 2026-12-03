// Anime repintado: o movimento nasce aqui (simulação de fluido ou forma desenhada por código), um
// modelo de imagem treinado em anime repinta cada quadro fora do HTML (ferramentas/repintar), e a
// folha repintada volta para cá: a cor vem dela, o alfa vem da máscara do movimento (o que o modelo
// inventar fora da forma some), um corte duro que sobe com o tempo desfaz o efeito do fino para o
// grosso, e na faísca a paleta é travada nos degraus do 2º desenho.
// Sem a folha repintada, o gerador desenha a ENTRADA (o que vai para o modelo), então prévia,
// composição e export funcionam do mesmo jeito. Aprovado pelo dono em 03/12 (explosão e faísca).
// Formas:
//  - Explosão: fluido 2D (Stable Fluids, Stam) com 10 jatos, empuxo e vorticidade; fogo pela
//    temperatura, fumaça cinza com luz de cima, sombra nunca abaixo de 42% (senão o modelo pinta preto);
//  - Fumaça: a mesma simulação, só fumaça (estouro de poeira, fumaça de impacto);
//  - Faísca de acerto: núcleo, picos radiais e anel, 8 desenhos de dois em dois.

const ANIME_N=192;
// Quais capturas da simulação (uma a cada 4 passos, 24 ao todo) viram os 16 quadros: o começo denso.
const ANIME_QUADROS=[0,1,2,3,4,5,6,7,9,11,13,15,17,19,21,23];
// O que vai no receita.json para a ferramenta de repintar (aprovado nas rodadas de 03/12).
const ANIME_RECEITA={
 explosao:{forca:.55,tags:'no humans, explosion, fire, smoke cloud, midair, anime screencap, cel shading, flat color, hard shadow, black background, simple background, masterpiece, high score, great score'},
 fumaca:{forca:.55,tags:'no humans, smoke cloud, dust cloud, midair, anime screencap, cel shading, flat color, hard shadow, black background, simple background, masterpiece, high score, great score'},
 faisca:{forca:.8,tags:'no humans, impact, hit spark, energy burst, light rays, yellow theme, orange, gold, anime screencap, cel shading, flat color, black background, simple background, masterpiece, high score, great score'},
};

// ---- Simulação ----
function animeBorrar(f,n,sigma){
 // Gaussiano separável com borda espelhada (como o gaussian_filter do scipy).
 const r=Math.ceil(sigma*4),k=[...Array(2*r+1)].map((_,i)=>Math.exp(-((i-r)**2)/(2*sigma*sigma))),s=k.reduce((a,b)=>a+b);
 const ref=i=>i<0?-i-1:i>=n?2*n-i-1:i,tmp=new Float32Array(n*n),out=new Float32Array(n*n);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0;for(let j=-r;j<=r;j++)a+=f[y*n+ref(x+j)]*k[j+r];tmp[y*n+x]=a/s}
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let a=0;for(let j=-r;j<=r;j++)a+=tmp[ref(y+j)*n+x]*k[j+r];out[y*n+x]=a/s}
 return out;
}
function animeAmostra(f,n,x,y){
 // Bilinear com zero fora (o map_coordinates com cval=0).
 const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,g=(a,b)=>a<0||b<0||a>=n||b>=n?0:f[b*n+a];
 return g(i,j)*(1-u)*(1-v)+g(i+1,j)*u*(1-v)+g(i,j+1)*(1-u)*v+g(i+1,j+1)*u*v;
}
const animeSims=new Map();
function animeSimular(semente){
 if(animeSims.has(semente))return animeSims.get(semente);
 const N=ANIME_N,NN=N*N,rnd=generator((semente^0xa11e)>>>0),U=(a,b)=>a+(b-a)*rnd();
 const normal=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(2*Math.PI*rnd());
 let u=new Float32Array(NN),v=new Float32Array(NN),dens=new Float32Array(NN),temp=new Float32Array(NN);
 const cx=N*.5,cy=N*.66;
 let ruido=animeBorrar(Float32Array.from({length:NN},normal),N,6);{let m=0;for(const q of ruido)m=Math.max(m,Math.abs(q));for(let k=0;k<NN;k++)ruido[k]/=m}
 const jatos=[[0,0,13,0,-1.5]];
 for(let j=0;j<9;j++){const a=2*Math.PI*j/9+U(0,.6),f=U(4,6.5);jatos.push([9*Math.cos(a),9*Math.sin(a),U(5,8),f*Math.cos(a),f*Math.sin(a)])}
 const E=(k,dx)=>((k%N)+dx+N)%N+Math.floor(k/N)*N,D=(k,dy)=>(((Math.floor(k/N)+dy)+N)%N)*N+k%N;   // vizinhos com volta (np.roll)
 const adv=(f,uu,vv)=>{const o=new Float32Array(NN);for(let k=0;k<NN;k++)o[k]=animeAmostra(f,N,k%N-uu[k],Math.floor(k/N)-vv[k]);return o};
 const capturas=[];
 for(let s=0;s<96;s++){
  if(s<5)for(const [ox,oy,rr,fx,fy] of jatos)for(let k=0;k<NN;k++){
   const dx=k%N-(cx+ox),dy=Math.floor(k/N)-(cy+oy),r=Math.hypot(dx,dy)+1e-3,m0=1-r/(rr*(1+.15*s));if(m0<=0)continue;
   const m=Math.sqrt(m0)*(1+.6*ruido[k]);temp[k]+=m*.8;dens[k]+=m;u[k]+=m*(2.2*dx/r+.7*fx);v[k]+=m*(2.2*dy/r+.7*fy);
  }
  for(let k=0;k<NN;k++)v[k]-=.06*temp[k]-.003*dens[k];               // quente sobe
  {const w=new Float32Array(NN),a=new Float32Array(NN);                // vorticidade
   for(let k=0;k<NN;k++){w[k]=.5*(v[E(k,1)]-v[E(k,-1)]-u[D(k,1)]+u[D(k,-1)]);a[k]=Math.abs(w[k])}
   for(let k=0;k<NN;k++){const gx=.5*(a[E(k,1)]-a[E(k,-1)]),gy=.5*(a[D(k,1)]-a[D(k,-1)]),m=Math.hypot(gx,gy)+1e-5;u[k]+=.6*gy/m*w[k];v[k]-=.6*gx/m*w[k]}}
  {const nu=adv(u,u,v),nv=adv(v,u,v);u=nu;v=nv}
  {const div=new Float32Array(NN);let p=new Float32Array(NN);           // projeção (Jacobi)
   for(let k=0;k<NN;k++)div[k]=.5*(u[E(k,1)]-u[E(k,-1)]+v[D(k,1)]-v[D(k,-1)]);
   for(let it=0;it<50;it++){const q=new Float32Array(NN);for(let k=0;k<NN;k++)q[k]=(p[D(k,1)]+p[D(k,-1)]+p[E(k,1)]+p[E(k,-1)]-div[k])/4;p=q}
   for(let k=0;k<NN;k++){u[k]-=.5*(p[E(k,1)]-p[E(k,-1)]);v[k]-=.5*(p[D(k,1)]-p[D(k,-1)])}}
  for(let k=0;k<NN;k++){u[k]*=.975;v[k]*=.975}
  dens=adv(dens,u,v);temp=adv(temp,u,v);for(let k=0;k<NN;k++){dens[k]*=.992;temp[k]*=.9}
  if(s%4===3)capturas.push([dens.slice(),temp.slice()]);
 }
 const quadros=ANIME_QUADROS.map(i=>capturas[i]);
 let dm=0,tm=0;for(const [d,t] of quadros){for(const q of d)dm=Math.max(dm,q);for(const q of t)tm=Math.max(tm,q)}
 const r={quadros,dm,tm};animeSims.set(semente,r);return r;
}

// A entrada de um quadro na grade da simulação: cor (sem fundo) e densidade.
function animeCampos(sim,i,soFumaca){
 const N=ANIME_N,NN=N*N,[D,T]=sim.quadros[i];
 const d=animeBorrar(D,N,.8).map(q=>Math.min(1,Math.max(0,q/sim.dm*2.2)));
 const t=animeBorrar(T,N,.8).map(q=>soFumaca?0:Math.min(1,Math.max(0,q/sim.tm*1.6)));
 const db=animeBorrar(d,N,6*N/512),sh=12*N/512,rgb=new Float32Array(NN*3);
 for(let k=0;k<NN;k++){
  const x=k%N,y=Math.floor(k/N),luz=Math.min(1,Math.max(.42,.72+(db[k]-animeAmostra(db,N,x,y-sh))*4)),tk=t[k];
  rgb[k*3]=luz*.62*(1-tk)+Math.min(1,2*tk)*tk;
  rgb[k*3+1]=luz*.58*(1-tk)+Math.min(1,Math.max(0,1.6*tk-.3))*tk;
  rgb[k*3+2]=luz*.60*(1-tk)+Math.min(1,Math.max(0,2*tk-1.3))*tk;
 }
 return {d,rgb};
}

// A câmera fica parada: um recorte só para os 16 quadros, o efeito ocupando 80% (vezes o Tamanho).
function animeRecorte(sim,tamanho){
 const N=ANIME_N;let x0=N,y0=N,x1=0,y1=0;
 for(const [D] of sim.quadros)for(let k=0;k<N*N;k++)if(D[k]/sim.dm*2.2>.12){const x=k%N,y=Math.floor(k/N);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 if(x1<x0)return {cx:N/2,cy:N/2,h:N/2};
 return {cx:(x0+x1)/2,cy:(y0+y1)/2,h:Math.max(x1-x0,y1-y0)/2/(.8*tamanho)};
}

// Máximo num quadrado de lado 2r+1 (dilatação), separável.
function animeDilatar(a,L,r){
 const t=new Float32Array(L*L),o=new Float32Array(L*L);
 for(let y=0;y<L;y++)for(let x=0;x<L;x++){let m=0;for(let j=Math.max(0,x-r);j<=Math.min(L-1,x+r);j++)m=Math.max(m,a[y*L+j]);t[y*L+x]=m}
 for(let y=0;y<L;y++)for(let x=0;x<L;x++){let m=0;for(let j=Math.max(0,y-r);j<=Math.min(L-1,y+r);j++)m=Math.max(m,t[j*L+x]);o[y*L+x]=m}
 return o;
}

// ---- Faísca de acerto (forma por código) ----
function animeFaisca(semente,desenho,tamanho){
 const L=512,C=256,S=512*.8*tamanho,t=desenho/7,rnd=generator((semente^0xfa15)>>>0),U=(a,b)=>a+(b-a)*rnd();
 // Ângulos em faixas com sorteio dentro (o sorteio puro deste gerador de números junta os picos).
 const raios=[...Array(14)].map((_,j)=>[2*Math.PI*(j+U(.1,.9))/14,U(.45,1),U(.16,.30)]);
 const ease=x=>1-(1-x)**3;
 const cor=document.createElement('canvas');cor.width=cor.height=L;const x=cor.getContext('2d');
 const mas=document.createElement('canvas');mas.width=mas.height=L;const m=mas.getContext('2d');m.fillStyle=m.strokeStyle='#fff';
 const comp=S*.46*ease(Math.min(1,t*2.2)),fino=Math.max(0,1-t*1.15);
 for(const [a,c,w] of raios){
  if(fino<=0)break;
  const r0=S*.09,r1=r0+comp*c,ww=w*fino,p=[[C+r0*Math.cos(a-ww),C+r0*Math.sin(a-ww)],[C+r1*Math.cos(a),C+r1*Math.sin(a)],[C+r0*Math.cos(a+ww),C+r0*Math.sin(a+ww)]];
  for(const [ctx,cs] of [[x,`rgb(255,${Math.round(200-80*t)},${Math.round(60-40*t)})`],[m,'#fff']]){ctx.fillStyle=cs;ctx.beginPath();p.forEach(([px,py],j)=>j?ctx.lineTo(px,py):ctx.moveTo(px,py));ctx.fill()}
 }
 if(t<.9){const rc=S*(.13*(1-t)**1.5+.02);x.fillStyle='rgb(255,250,225)';x.beginPath();x.arc(C,C,rc,0,2*Math.PI);x.fill();m.beginPath();m.arc(C,C,rc*1.1,0,2*Math.PI);m.fill()}
 if(t>0){const ra=S*(.1+.36*ease(t)),wa=Math.max(1,S*.03*(1-t));x.strokeStyle='rgb(255,220,140)';x.lineWidth=wa;x.beginPath();x.arc(C,C,ra,0,2*Math.PI);x.stroke();
  m.lineWidth=wa+4;m.beginPath();m.arc(C,C,ra,0,2*Math.PI);m.stroke()}
 // Borrado leve (o modelo precisa de borda macia para redesenhar); a máscara é a forma cheia.
 const b=document.createElement('canvas');b.width=b.height=L;const bx=b.getContext('2d');bx.filter='blur(1.4px)';bx.drawImage(cor,0,0);
 const md=m.getImageData(0,0,L,L).data,a=new Float32Array(L*L);for(let k=0;k<L*L;k++)a[k]=md[k*4+3]/255;
 return {cor:b,mascara:a};
}

// ---- Quadros (entrada, máscara) em cache ----
const animeCache=new Map();
function animeQuadro(p,i){
 i=Math.min(15,Math.max(0,i));const forma=p.anForma,tam=p.anTamanho/100,chave=[forma,p.anSemente,tam,i].join('|');
 if(animeCache.has(chave))return animeCache.get(chave);
 if(animeCache.size>80)animeCache.clear();
 const L=512;let q;
 if(forma==='faisca'){
  const {cor,mascara}=animeFaisca(p.anSemente,doisEmDois(i,true)>>1,tam);
  q={entrada:cor,mascara:animeDilatar(mascara,L,10),limiar:[.08,.1],sobe:0};
 }else{
  const sim=animeSimular(p.anSemente),{d,rgb}=animeCampos(sim,i,forma==='fumaca'),box=animeRecorte(sim,tam);
  const c=document.createElement('canvas');c.width=c.height=L;const x=c.getContext('2d'),img=x.createImageData(L,L),o=img.data,dd=new Float32Array(L*L);
  const N=ANIME_N,amo=(f,gx,gy,ch)=>{const i0=Math.floor(gx),j0=Math.floor(gy),uu=gx-i0,vv=gy-j0,g=(a,b)=>a<0||b<0||a>=N||b>=N?0:f[(b*N+a)*3+ch];
   return g(i0,j0)*(1-uu)*(1-vv)+g(i0+1,j0)*uu*(1-vv)+g(i0,j0+1)*(1-uu)*vv+g(i0+1,j0+1)*uu*vv};
  for(let k=0;k<L*L;k++){
   const gx=box.cx-box.h+(k%L+.5)/L*2*box.h-.5,gy=box.cy-box.h+(Math.floor(k/L)+.5)/L*2*box.h-.5,a=animeAmostra(d,N,gx,gy);dd[k]=a;
   if(a<=0)continue;
   o[k*4]=amo(rgb,gx,gy,0)*255;o[k*4+1]=amo(rgb,gx,gy,1)*255;o[k*4+2]=amo(rgb,gx,gy,2)*255;o[k*4+3]=a*255;
  }
  x.putImageData(img,0,0);
  q={entrada:c,mascara:animeDilatar(dd,L,6),limiar:[.06,.08],sobe:1};
 }
 animeCache.set(chave,q);return q;
}

// ---- A folha repintada (4 × 4, lida em linha) ----
const animeFolhas=new Map();
function animeFolha(url){
 if(!url)return null;
 if(animeFolhas.has(url))return animeFolhas.get(url);
 animeFolhas.set(url,null);
 const img=new Image();img.onload=()=>{
  const w=Math.floor(img.width/4),h=Math.floor(img.height/4),cel=[];
  for(let k=0;k<16;k++){const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(img,(k%4)*w,Math.floor(k/4)*h,w,h,0,0,512,512);cel.push(c)}
  animeFolhas.set(url,{cel,paleta:animePaleta(cel[2])});if(typeof preview==='function')preview();
 };img.src=url;
 return null;
}
// Espera a folha do tipo atual decodificar (para os testes e o export).
async function animeEsperar(){
 const url=el('anFolha')?.value;if(!url)return;animeFolha(url);
 for(let k=0;k<200&&!animeFolhas.get(url);k++)await new Promise(r=>setTimeout(r,20));
}
// Trava de paleta: 5 tons do desenho de referência (k-means, semente fixa), em ordem de brilho.
function animePaleta(c){
 const d=c.getContext('2d').getImageData(0,0,512,512).data,px=[];
 for(let k=0;k<512*512;k+=7)if(Math.max(d[k*4],d[k*4+1],d[k*4+2])>31)px.push([d[k*4],d[k*4+1],d[k*4+2]]);
 if(px.length<5)return null;
 const lum=c=>c[0]*.3+c[1]*.55+c[2]*.15,rnd=generator(0xc0de);
 let cen=[...Array(5)].map(()=>px[Math.floor(rnd()*px.length)].slice());
 for(let it=0;it<20;it++){
  const soma=cen.map(()=>[0,0,0,0]);
  for(const q of px){let b=0,bd=1e9;cen.forEach((c,j)=>{const e=(q[0]-c[0])**2+(q[1]-c[1])**2+(q[2]-c[2])**2;if(e<bd){bd=e;b=j}});const s=soma[b];s[0]+=q[0];s[1]+=q[1];s[2]+=q[2];s[3]++}
  cen=cen.map((c,j)=>soma[j][3]?soma[j].slice(0,3).map(v=>v/soma[j][3]):c);
 }
 cen.sort((a,b)=>lum(a)-lum(b));
 return {cores:cen,limites:cen.slice(1).map((c,j)=>(lum(c)+lum(cen[j]))/2)};
}

registrarGerador({
 nome:'Anime repintado',
 perfil:{tint:'#ffb040',particles:24},
 semGiro:true,
 params:[
  {id:'anForma',rotulo:'Forma',tipo:'select',padrao:'explosao',opcoes:[['explosao','Explosão (simulação)'],['fumaca','Fumaça (simulação)'],['faisca','Faísca de acerto']]},
  {id:'anSemente',rotulo:'Variação',tipo:'range',min:1,max:60,padrao:11},
  {id:'anTamanho',rotulo:'Tamanho',tipo:'range',min:50,max:110,padrao:100,unidade:'%'},
  {id:'anFolha',rotulo:'Folha repintada (4 × 4, da ferramenta de repintar)',tipo:'imagem',padrao:'',lado:2048,formato:'image/webp'},
  {id:'anPaleta',rotulo:'Travar a paleta (degraus do 2º desenho)',tipo:'select',padrao:'auto',opcoes:[['auto','Só na faísca'],['sim','Sim'],['nao','Não']]},
 ],
 desenhar(ctx,{i,n,p}){
  i=Math.min(15,i);const q=animeQuadro(p,i),folha=animeFolha(p.anFolha);
  ctx.save();ctx.translate(-256,-256);
  if(!folha){ctx.drawImage(q.entrada,0,0);ctx.restore();return}
  // Repintado: cor da folha, alfa da máscara com o corte que sobe e a chave de luminância.
  const L=512,c=document.createElement('canvas');c.width=c.height=L;const x=c.getContext('2d');x.drawImage(folha.cel[i],0,0);
  const img=x.getImageData(0,0,L,L),o=img.data,t=i/(n-1),f=q.sobe?.05+.6*t**1.6:0,fim=q.sobe&&i>=n-2?(n-1-i+.5)/2.5:1;
  const trava=(p.anPaleta==='sim'||p.anPaleta==='auto'&&p.anForma==='faisca')&&folha.paleta,[l0,l1]=q.limiar;
  for(let k=0;k<L*L;k++){
   const r=o[k*4],g=o[k*4+1],b=o[k*4+2],m=Math.max(r,g,b)/255;
   let a=q.sobe?Math.min(1,Math.max(0,(q.mascara[k]-f)/.04)):q.mascara[k];
   a*=fim*Math.min(1,Math.max(0,(m-l0)/l1));
   if(trava){const lu=r*.3+g*.55+b*.15;let j=0;while(j<4&&lu>folha.paleta.limites[j])j++;const cc=folha.paleta.cores[j];o[k*4]=cc[0];o[k*4+1]=cc[1];o[k*4+2]=cc[2]}
   o[k*4+3]=Math.round(a*255);
  }
  x.putImageData(img,0,0);ctx.drawImage(c,0,0);ctx.restore();
 }
});

// O botão que leva os quadros de entrada para a ferramenta de repintar (zip com 16 PNGs e a receita).
{
 const caixa=document.querySelector('.gerador-params[data-gerador="Anime repintado"]'),b=document.createElement('button');
 b.type='button';b.id='anBaixarEntrada';b.textContent='Baixar a entrada para repintar (.zip)';
 b.onclick=async()=>{
  const g=geradores['Anime repintado'],p=Object.fromEntries(g.params.map(q=>[q.id,geradorValor(q)])),arquivos=[];
  for(let i=0;i<16;i++){
   const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,512);
   x.drawImage(animeQuadro(p,i).entrada,0,0);
   const blob=await new Promise(r=>c.toBlob(r,'image/png'));arquivos.push({nome:`entrada_${String(i).padStart(2,'0')}.png`,dados:new Uint8Array(await blob.arrayBuffer())});
  }
  const receita={forma:p.anForma,variacao:p.anSemente,tamanho:p.anTamanho,semente_modelo:5,...ANIME_RECEITA[p.anForma]};
  arquivos.push({nome:'receita.json',dados:new TextEncoder().encode(JSON.stringify(receita,null,1))});
  const url=URL.createObjectURL(jogoZip(arquivos)),a=document.createElement('a');a.href=url;a.download=`repintar_${p.anForma}_${p.anSemente}.zip`;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
 };
 caixa.append(b);
}
