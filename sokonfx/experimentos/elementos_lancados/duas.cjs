// node duas.cjs entrada.json saida.json -> o mesmo poder com SÓ DUAS CAMADAS: a escura (forma inteira, embaixo) e a
// clara por cima, com brilho (cópia somada e macia da clara, as mesmas partículas, por fora do corte).
const fs=require('fs');const [inp,out]=process.argv.slice(2);
const d=JSON.parse(fs.readFileSync(inp));const L=d.doc.layers;
const C=pts=>({pts:pts.map(([t,v])=>({t,v}))});
const el=d.doc.id.replace('fx_poder_','');
const G={fogo:.16,agua:.24,gelo:.24,raio:.24}[el];const HAL={fogo:[255,140,40],agua:[90,190,255],gelo:[170,225,255],raio:[255,220,90]}[el];
const tom=id=>{const m=id.match(/^lr_(?:corte_)?([a-z]+?)(?:_|\d|$)/);return m?m[1]:''};
const ESC=new Set(['esc','escn']),CLA=new Set(['cla','lcla']);
const fica=l=>{
  if(/^lr_anel_/.test(l.id))return /_(esc|cla)$/.test(l.id);
  if(l.id==='lr_corte_anel')return true;
  if(/^lr_brilho_/.test(l.id))return true;                    // o brilho do raio já é o brilho da clara
  const t=tom(l.id);return ESC.has(t)||CLA.has(t);
};
let ls=L.filter(fica);
const ids=new Set(ls.map(l=>l.id));
for(const l of ls)if(l.type==='postfx'&&l.targets)l.targets=l.targets.filter(i=>ids.has(i));
// a clara cresce um pouco (os tons do meio saíram) e ganha brilho
const glows=[];
for(const l of ls){
  const t=tom(l.id);
  if(l.type==='emitter'&&CLA.has(t)){
    l.pt.size*=el==='raio'?1.5:1.3;
    if(!/brilho/.test(l.id))glows.push({...JSON.parse(JSON.stringify(l)),id:'lr_glow_'+l.id,name:'brilho '+l.name,blend:'add',
      pt:{...JSON.parse(JSON.stringify(l.pt)),render:'sprite',sprite:{kind:'shape',id:'soft',p:{}},size:l.pt.size*2.2,
        opacityOL:C([[0,G],[1,G]]),grad:{stops:[{t:0,c:HAL},{t:1,c:HAL}]}}});
  }
  if(l.type==='sprite'&&/^lr_cla_esp|^lr_anel_cla/.test(l.id)){l.sp.glow=1;l.sp.glowSize=1.9;l.sp.glowBlur=.25;
    if(l.sp.sprite.id==='ring')l.sp.sprite.p.th=.13;}
}
// ordem: brilhos por cima de tudo (somados), depois o que já estava (clara antes da escura)
d.doc.layers=[...glows,...ls];d.doc.id+='_2c';
fs.writeFileSync(out,JSON.stringify(d));
console.log(el,'camadas',L.length,'->',d.doc.layers.length);
