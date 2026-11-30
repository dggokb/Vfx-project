// node manga.cjs saida.json -> choque no estilo do painel de mangá: coluna branca no centro, dois leques de detritos
// em espinho (branco, cinza claro, cinza médio), respingos pretos e riscos de nanquim saindo do centro. (0,150) = chão.
const fs=require('fs');const [out]=process.argv.slice(2);
const C=pts=>({pts:pts.map(([t,v])=>({t,v}))});
const cor=c=>({stops:[{t:0,c},{t:1,c}]});
const lin=p=>({keys:p.map(([t,v])=>({t,v,i:{m:'lin'},o:{m:'lin'}}))});
const W=900,H=700,DUR=1.0,GY=170;
const em=o=>({x:0,y:GY,shape:'point',sx:0,sy:0,dir:'dir',angle:-90,spread:0,speed:0,speedRnd:0,rate:0,bursts:[],seed:1,subStep:true,...o});
const pt=o=>({life:1,lifeRnd:0,render:'sprite',sprite:{kind:'shape',id:'dot',p:{}},size:20,sizeRnd:0,sizeOL:C([[0,1],[1,1]]),opacityOL:C([[0,1],[1,1]]),
  drag:0,gravX:0,gravY:0,rotRnd:0,spin:0,spinRnd:0,...o});
const corte=(id,alvos)=>({id:'lr_corte_'+id,type:'postfx',name:'corte '+id,blend:'normal',start:0,end:DUR,targets:alvos,
  fx:{effect:'pixelate',pxW:W,pxSnap:true,pxSample:'point',pxGain:1,pxAlpha:'cut',pxThr:.5,pxSat:1,pxCon:1,pxColor:'none',pxOut:0}});
// leques: esquerda subindo (-150) e direita subindo (-30), mais um jorro rasteiro de cada lado
const LEQ=[['e',-122,52,1],['d',-58,52,1],['er',-166,18,.7],['dr',-14,18,.7]];
const TONS=[['branco',[255,255,255],.7,0,-10,.28],['claro',[200,204,214],.85,0,-2,.5],['medio',[92,96,108],1,0,6,.85],['tinta',[16,16,20],1.12,0,10,.85]];
const L=[];
// tons do mais claro (em cima) ao mais escuro (embaixo); cada tom é o mesmo leque, menor e mais para dentro
for(const [nome,c,k,dx,dy,vida] of TONS){const ids=[];
  for(const [lado,ang,abre,f] of LEQ){const id=`lr_${nome}_${lado}`;ids.push(id);
    L.push({id,type:'emitter',name:`${nome} ${lado}`,blend:'normal',start:0,end:DUR,
      em:em({x:dx,y:GY+dy,shape:'line',sx:30,angle:ang,spread:abre,speed:1000*f,speedRnd:.6,bursts:[{t:0,n:Math.round(40*f)},{t:.03,n:Math.round(20*f)}],rate:lin([[0,220*f],[.14,0]]),seed:7+ids.length}),
      pt:pt({life:vida,lifeRnd:.35,size:150*k,sizeRnd:.35,sprite:{kind:'shape',id:'shard',p:{}},alignVel:true,stretch:1.5,turbMode:'curl',turbAmp:220,turbScale:60,turbOct:1,
        sizeOL:C([[0,.5],[.12,1],[.7,.9],[1,0]]),drag:3.2,gravY:380,grad:cor(c)})});}
  L.push(corte(nome,ids));}
// riscos de nanquim: finos, pretos, saindo do centro nas mesmas direções
for(const [lado,ang,abre,f] of LEQ)L.push({id:'lr_risco_'+lado,type:'emitter',name:'risco '+lado,blend:'normal',start:0,end:DUR,
  em:em({x:Math.cos(ang*Math.PI/180)*170,y:GY+Math.sin(ang*Math.PI/180)*170,shape:'box',sx:120,sy:110,angle:ang,spread:abre*.6,speed:900*f,speedRnd:.5,bursts:[],rate:lin([[.03,260*f],[.3,0]]),seed:31}),
  pt:pt({life:.12,lifeRnd:.4,render:'trail',size:1.8,sizeRnd:.5,sizeOT:C([[0,0],[.4,1],[1,0]]),opacityOL:C([[0,.85],[.7,.85],[1,0]]),drag:4,gravY:200,grad:cor([18,18,22])})});
// respingos pretos
L.push({id:'lr_respingo',type:'emitter',name:'respingos',blend:'normal',start:0,end:DUR,
  em:em({shape:'line',sx:40,angle:-90,spread:160,speed:1100,speedRnd:.7,bursts:[{t:0,n:150},{t:.05,n:60}],seed:41}),
  pt:pt({life:.75,lifeRnd:.4,size:8,sizeRnd:.7,sprite:{kind:'shape',id:'shard',p:{}},drag:2.4,gravY:900,rotRnd:1,spin:500,spinRnd:1,grad:cor([14,14,18])})});
// coluna branca: lâmina vertical fina que sobe do chão, com linhas cinza retas dentro
for(const [j,larg,c,op] of [[0,.07,[205,212,224],1],[1,.045,[255,255,255],1]])
  L.push({id:'lr_coluna'+j,type:'sprite',name:'coluna '+j,on:true,solo:false,start:0,end:.5,blend:'normal',opacity:lin([[0,op],[.3,op],[.5,0]]),glowL:0,glowLR:24,
    fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{sprite:{kind:'shape',id:'streak',p:{}},size:900,x:0,y:lin([[0,GY],[.08,GY-330],[.5,GY-340]]),
    scale:lin([[0,.1],[.08,1],[.35,.95],[.5,.6]]),aspect:1,rot:90,color:c,squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
L.push({id:'lr_linhas',type:'emitter',name:'linhas da coluna',blend:'normal',start:0,end:DUR,
  em:em({shape:'line',sx:36,angle:-90,spread:1,speed:4200,speedRnd:.3,rate:lin([[0,260],[.3,0]]),seed:51}),
  pt:pt({life:.16,lifeRnd:.3,render:'trail',size:2,sizeRnd:.5,sizeOT:C([[0,0],[.5,1],[1,0]]),opacityOL:C([[0,.6],[1,0]]),grad:cor([150,158,176])})});
// clarão branco no chão no primeiro instante
L.push({id:'lr_clarao',type:'emitter',name:'clarão',blend:'normal',start:0,end:DUR,em:em({shape:'line',sx:60,bursts:[{t:0,n:14}],speed:400,spread:170,seed:61}),
  pt:pt({life:.14,lifeRnd:.3,size:150,sizeRnd:.3,sprite:{kind:'shape',id:'shard',p:{}},alignVel:true,stretch:1.6,sizeOL:C([[0,1],[1,.3]]),drag:5,grad:cor([255,255,255])})});
L.push(corte('clarao',['lr_clarao']));L.push(corte('coluna',['lr_coluna0','lr_coluna1']));
// ordem de desenho: primeiro da lista fica por cima
const ord=['lr_respingo','lr_risco_e','lr_risco_d','lr_risco_er','lr_risco_dr','lr_linhas','lr_corte_coluna','lr_coluna1','lr_coluna0','lr_corte_clarao','lr_clarao',
  ...TONS.flatMap(([n])=>['lr_corte_'+n,...LEQ.map(([l])=>`lr_${n}_${l}`)])].map(id=>L.find(l=>l.id===id));
const doc={id:'fx_manga',name:'Choque mangá',comp:{w:W,h:H,dur:DUR,fps:60},exp:{cols:6,rows:4,frames:24,cellW:256,cellH:256,mode:'rgba',ss:2},layers:ord};
fs.writeFileSync(out,JSON.stringify({app:'arcadia-effects',v:1,doc,tex:{}},null,1));
