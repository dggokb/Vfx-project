// node anima2.cjs base.json saida.json -> a flecha aprovada com movimento de VFX de jogo, não só pulsando:
// fluxo: lâminas laranja nascem na cabeça e escorrem para trás pelas asas, afinando e sumindo (a forma se refaz o tempo todo);
// riscos brancos correm para trás pelo raio; brasas e faíscas se soltam e ficam para trás; a cabeça troca de desenho a 12/s.
const fs=require('fs');const [inp,out]=process.argv.slice(2);const j=JSON.parse(fs.readFileSync(inp));const d=j.doc;
const DUR=3,PASSO=1/12;
const C=pts=>({pts:pts.map(([t,v])=>({t,v}))});
const cor=(a,b)=>({stops:[{t:0,c:a},{t:1,c:b||a}]});
let sd=23;const rnd=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};
const hold=v=>({keys:v.map((x,i)=>({t:+(i*PASSO).toFixed(4),v:x,i:{m:'lin'},o:{m:'hold'}}))});
const em=o=>({x:0,y:0,shape:'point',sx:0,sy:0,dir:'dir',angle:180,spread:0,speed:0,speedRnd:0,rate:0,bursts:[],seed:1,subStep:true,...o});
const pt=o=>({life:1,lifeRnd:0,render:'sprite',sprite:{kind:'shape',id:'dot',p:{}},size:20,sizeRnd:0,sizeOL:C([[0,1],[1,1]]),opacityOL:C([[0,1],[1,1]]),
  drag:0,gravX:0,gravY:0,rotRnd:0,spin:0,spinRnd:0,...o});
const N=Math.round(DUR/PASSO)+1;
// 1) a forma aprovada continua como base; a cabeça e as farpas brancas trocam de desenho (pequena variação seca a 12/s)
for(const l of d.layers){const s=l.sp;l.end=DUR;if(Math.min(...s.color)>190||s.sprite.id==='poly'){
  const r=s.rot*Math.PI/180,ux=Math.cos(r),uy=Math.sin(r),meio=64*(s.size/128)*s.aspect,bx=s.x-ux*meio,by=s.y-uy*meio;
  const sc=[...Array(N)].map(()=>.9+rnd()*.2);s.scale=hold(sc);
  if(s.sprite.id!=='poly'){s.x=hold(sc.map(k=>bx+ux*meio*k));s.y=hold(sc.map(k=>by+uy*meio*k));}}}
const L=[];
const camada=(id,blend,e,p,gl=0,glr=16)=>L.push({id:'lr_'+id,type:'emitter',name:id,blend,start:0,end:DUR,glowL:gl,glowLR:glr,em:em(e),pt:pt(p)});
// 2) fluxo das asas: lâminas nascem na frente das asas e escorrem para trás abrindo (em cima e embaixo)
for(const [sg,seed] of [[-1,3],[1,5]]){
  camada('asa_esc'+sg,'normal',{x:300,y:sg*22,shape:'box',sx:60,sy:16,angle:180-sg*14,spread:10,speed:1300,speedRnd:.35,rate:70,seed},
    {life:.16,lifeRnd:.3,size:46,sizeRnd:.35,sprite:{kind:'shape',id:'flame',p:{taper:.25}},alignVel:true,stretch:1.6,
     sizeOL:C([[0,.4],[.15,1],[1,.15]]),opacityOL:C([[0,.95],[.7,.8],[1,0]]),drag:2,grad:cor([215,110,35],[150,60,25])},.5,14);
  camada('asa_lar'+sg,'normal',{x:330,y:sg*14,shape:'box',sx:60,sy:12,angle:180-sg*11,spread:8,speed:1200,speedRnd:.35,rate:80,seed:seed+10},
    {life:.13,lifeRnd:.3,size:38,sizeRnd:.35,sprite:{kind:'shape',id:'flame',p:{taper:.25}},alignVel:true,stretch:1.6,
     sizeOL:C([[0,.4],[.15,1],[1,.15]]),opacityOL:C([[0,1],[.7,.85],[1,0]]),drag:2,grad:cor([250,160,70],[230,110,40])},.4,12);
}
// 3) riscos brancos e laranja correndo para trás pelo raio (dão velocidade)
camada('risco_br','add',{x:300,y:0,shape:'box',sx:20,sy:10,speed:3200,speedRnd:.3,rate:40,seed:31},
  {life:.18,lifeRnd:.3,size:14,sizeRnd:.4,sprite:{kind:'shape',id:'streak',p:{}},alignVel:true,stretch:3.5,opacityOL:C([[0,.9],[1,0]]),grad:cor([255,250,230])});
camada('risco_la','add',{x:200,y:0,shape:'box',sx:40,sy:40,spread:2,speed:2400,speedRnd:.3,rate:30,seed:33},
  {life:.2,lifeRnd:.3,size:12,sizeRnd:.4,sprite:{kind:'shape',id:'streak',p:{}},alignVel:true,stretch:3.5,opacityOL:C([[0,.7],[1,0]]),grad:cor([255,150,60])});
// 4) brasas e faíscas que se soltam e ficam para trás, freando e sumindo
camada('brasa','add',{x:260,y:0,shape:'box',sx:80,sy:60,spread:40,speed:900,speedRnd:.6,rate:45,seed:41},
  {life:.45,lifeRnd:.4,size:9,sizeRnd:.6,sprite:{kind:'shape',id:'ember',p:{}},sizeOL:C([[0,1],[1,.2]]),opacityOL:C([[0,1],[.6,.8],[1,0]]),drag:4,
   turbMode:'curl',turbAmp:500,turbScale:40,grad:cor([255,230,170],[255,120,40])});
camada('faisca','add',{x:380,y:0,shape:'box',sx:40,sy:30,spread:26,speed:1800,speedRnd:.5,rate:25,seed:43},
  {life:.16,lifeRnd:.4,size:10,render:'trail',sizeOT:C([[0,0],[.5,1],[1,0]]),opacityOL:C([[0,1],[1,0]]),drag:5,grad:cor([255,255,240],[255,170,80])});
// 5) brilho da cabeça pulsando
L.push({id:'lr_pulso',type:'sprite',name:'pulso',on:true,solo:false,start:0,end:DUR,blend:'add',opacity:hold([...Array(N)].map(()=>.25+rnd()*.25)),glowL:0,glowLR:24,
  fadeOn:false,fadeX:0,fadeY:0,fadeR:220,fadeSoft:.5,sp:{sprite:{kind:'shape',id:'soft',p:{}},size:300,x:400,y:0,scale:hold([...Array(N)].map(()=>.85+rnd()*.3)),aspect:1.6,rot:0,color:[255,170,80],squash:0,glow:0,glowSize:1.6,glowBlur:.15,fps:0}});
// ordem: brilhos e faíscas por cima, depois a base aprovada, o fluxo por baixo dela (as lâminas saem de dentro da forma)
const fluxo=L.filter(l=>/asa_/.test(l.id)),cima=L.filter(l=>!/asa_/.test(l.id));
d.layers=[...cima,...d.layers,...fluxo];d.comp.dur=DUR;d.id='fx_seta_voo2';d.name='Flecha em voo v2';
fs.writeFileSync(out,JSON.stringify(j));
