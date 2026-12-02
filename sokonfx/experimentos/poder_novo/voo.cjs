// node voo.cjs pasta -> 4 silhuetas de poder em voo, paradas, pela regra do guia:
// cabeça = foco (branco colado na borda escura da frente, cor mais forte, borda dura); corpo em tons médios;
// rastro secundário (mais apagado, macio, sem corte). Tons em camadas com corte duro (pixelate cut) por tom.
const fs=require('fs');const [pasta]=process.argv.slice(2);fs.mkdirSync(pasta,{recursive:true});
const ESC=[110,18,10],MED=[245,96,18],CLA=[255,206,96],BR=[255,250,232],HAL=[255,120,30];
function novo(){return {L:[],tons:{},n:0}}
function sp(D,tom,o){const id='lr_'+(D.n++);D.L.push({id,type:'sprite',name:tom||'peça',on:true,solo:false,start:0,end:1,blend:o.blend||'normal',opacity:o.op??1,glowL:0,glowLR:16,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{sprite:{kind:'shape',id:o.id,p:o.p||{}},size:o.size,x:o.x,y:o.y||0,scale:1,aspect:o.aspect||1,rot:o.rot||0,color:o.cor,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
  if(tom)(D.tons[tom]=D.tons[tom]||[]).push(id)}
// chama do Arcadia pela base: base em (x0,y0), aponta para ang (graus), comprimento C, espessura A
function ch(D,tom,x0,y0,ang,C,A,cor,o={}){const sy=A/52,sx=C/110,r=ang*Math.PI/180;
  sp(D,tom,{...o,id:'flame',p:{taper:o.tp??.5,var:o.v||0},size:128*sy,x:x0+Math.cos(r)*64*sx,y:y0+Math.sin(r)*64*sx,aspect:sx/sy,rot:ang,cor})}
const dot=(D,tom,x,y,d,cor,o={})=>sp(D,tom,{...o,id:'dot',size:d*128/124,x,y,aspect:o.aspect||1,cor});
function salva(D,nome){
  const ordem=['br','cla','med','esc'];const cortes=[];
  for(const t of ordem)if(D.tons[t])cortes.push({id:'lr_corte_'+t,type:'postfx',name:'corte '+t,blend:'normal',start:0,end:1,targets:D.tons[t],
    fx:{effect:'pixelate',pxW:600,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}});
  // ordem de desenho: primeiro da lista fica por cima -> brilho, branco, claro, médio, escuro, rastro
  const por=t=>D.L.filter(l=>l.name===t);
  const layers=[...por('halo'),...cortes.flatMap(c=>[c,...D.L.filter(l=>c.targets.includes(l.id))]),...por('rastro')];
  fs.writeFileSync(`${pasta}/${nome}.json`,JSON.stringify({app:'arcadia-effects',v:1,doc:{id:'fx_'+nome,name:nome,comp:{w:600,h:300,dur:1,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers},tex:{}}));}
const rastro=(D,x,ys,C,A)=>ys.forEach((y,i)=>ch(D,'rastro',x,y,180+(y>0?-4:y<0?4:0),C*(1-.15*i),A,MED,{op:.38,blend:'add',tp:.7,v:i%4}));
const halo=(D,x,d)=>dot(D,'halo',x,0,d,HAL,{op:.0001}); // placeholder (soft abaixo)
function soft(D,x,y,d,a,op){sp(D,'halo',{id:'soft',size:d,x,y,aspect:a,cor:HAL,op,blend:'add'})}

// 1 LANÇA: tudo aponta para a frente; a ponta branca encosta na borda escura da frente
{const D=novo();
 ch(D,'esc',-130,0,0,340,74,ESC,{tp:.3});ch(D,'med',-100,-2,0,290,58,MED,{tp:.3});ch(D,'cla',-10,-3,0,196,34,CLA,{tp:.3});ch(D,'br',80,-3,0,104,15,BR,{tp:.25});
 rastro(D,-110,[0,-16,16],230,14);soft(D,140,0,200,1.6,.28);salva(D,'1_lanca')}
// 2 COMETA: cabeça redonda pesada, claro deslocado para a frente, cauda de línguas para trás
{const D=novo();
 dot(D,'esc',80,0,150,ESC);ch(D,'esc',90,0,180,300,92,ESC,{tp:.45});
 dot(D,'med',88,-2,128,MED);ch(D,'med',86,-2,180,240,70,MED,{tp:.45,v:1});
 dot(D,'cla',108,-5,84,CLA);dot(D,'br',128,-6,40,BR);
 rastro(D,-30,[0,-26,26],200,22);soft(D,100,0,240,1.2,.3);salva(D,'2_cometa')}
// 3 LÂMINA: meia-lua em pé cortando para a frente, com esteira em V das pontas
{const D=novo();
 dot(D,'esc',96,0,230,ESC,{aspect:.34});dot(D,'med',86,0,206,MED,{aspect:.3});dot(D,'cla',104,0,150,CLA,{aspect:.2});dot(D,'br',116,0,90,BR,{aspect:.12});
 ch(D,'esc',100,-104,200,160,22,ESC,{tp:.3});ch(D,'esc',100,104,160,160,22,ESC,{tp:.3,v:1});
 ch(D,'med',96,-92,198,124,15,MED,{tp:.3});ch(D,'med',96,92,162,124,15,MED,{tp:.3,v:1});
 rastro(D,40,[-60,0,60],170,14);soft(D,110,0,260,.6,.28);salva(D,'3_lamina')}
// 4 ESFERA COM ANEL: bola compacta com um anel de choque em pé na frente, marcando a borda que acerta
{const D=novo();
 dot(D,'esc',60,0,140,ESC);dot(D,'med',64,-2,120,MED);dot(D,'cla',80,-4,76,CLA);dot(D,'br',96,-5,36,BR);
 sp(D,'esc',{id:'ring',p:{th:.3},size:230,x:128,y:0,aspect:.32,cor:ESC});sp(D,'cla',{id:'ring',p:{th:.16},size:214,x:132,y:0,aspect:.28,cor:CLA});
 rastro(D,0,[0,-22,22],220,18);soft(D,90,0,230,1.3,.3);salva(D,'4_anel')}
