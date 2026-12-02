# Frente 4: gerar VFX estilizado de anime por código sem cara de "bolota de ruído"

Legenda: [src] vem da fonte citada; [derived] é derivação minha; [start] é valor inicial a ajustar no olho.

## 0. A ideia que separa o "desenhado" da "bolota de ruído"

Em todas as fontes boas, **quem decide a silhueta é uma forma ou um degradê feito de propósito, e o ruído só mexe na borda.** Nunca "ruído e depois limiar".

- **MinionsArt (Godot) [src]:** `alpha = ruido*mascara - erosao; smoothstep(0, 0.1, alpha)`. A forma vem da máscara.
  - https://godotshaders.com/shader/stylized-fire-3d/
- **Infernal Vel'Koz (LoL) [src]:** mapa de erosão pintado em **valores degrau**, o que dá aparência de animação à mão. A cor e o alfa erodem em ritmos diferentes.
  - https://realtimevfx.com/t/about-fire-from-infernal-velkoz/13491
- **Guia da Riot [src]:** nada de foto nem de ruído procedural detalhado. Formas pintadas, macias e duras misturadas.
- **Sparkball [src]:** "esmagar" os degradês nos realces; formas mínimas de borda dura, misturando traço grosso e fino.

**Checklist do "desenhado":**

1. A silhueta vem de SDF, máscara ou degradê. O ruído tem 0,1 a 0,3 da amplitude do degradê.
2. Ruído de baixa frequência: 1 ou 2 oitavas, 1 a 3 "features" na forma, **esticado no eixo do movimento** (o Effekseer usa (4,1)).
3. Para línguas de chama, **ruído celular invertido (Voronoi)** em vez de FBM: o FBM dá bolota.
4. A erosão age sobre um degradê com forma: **pontas e partes finas somem primeiro**.
5. As faixas de cor são **limiares deslocados do MESMO campo**, então formam formas concêntricas.
6. Borda dura: `step` ou `smoothstep` de cerca de 1 px, com `fwidth`.
7. De 3 a 4 cores chapadas, mais uma faixa escura opcional de contorno.
8. Distorção com máscara: zero na base e máxima na ponta.
9. Poses seguradas e sementes fixas: 12 ou 8 quadros por segundo; cada partícula com uma variante fixa.
10. Pico nos primeiros 25% da vida e cauda de erosão não linear.

## 1. Erosão de alfa (vfxdoc)

```glsl
float erode(float m,float p,float fe){float t=mix(-fe,1.+fe,p);return smoothstep(t,t+fe,m);}
float crisp(float v,float th){float w=fwidth(v);return smoothstep(th-w,th+w,v);}
```

- Para a erosão em degraus: `mask=floor(mask*4)/4`.
- Mapa de erosão em linear, sem sRGB.

## 2. Receitas de fogo toon

- **Duck in Town [src]:**
  - 2 ruídos subindo a 0,7 e 1,2;
  - `v=(n1+n2)*mask`;
  - corpo: `step(0.015,v)`;
  - interno: `step(0.15,v)`.
- **Effekseer [src]:**
  - ruído com UV×(4,1) rolando para cima;
  - distorção por mapa normal de nuvens, (RG−0,5)×0,5;
  - degradê que clareia a base e escurece o topo;
  - **rampa de cor com paradas abruptas**, em Clamp.
- **Sam Hedges (estilo RiME) [src]:**
  - gota: `1-pow(1-y,2)`, +0,3, ×1,5;
  - **Posterize em 3 degraus**;
  - elipses como máscara;
  - distorção: `(n-0,5)*força*y`.
- **"Fire Anime Style" do Godot [src]:**
  - fogo: `n1*0,6+n2*0,4` (escala 1,5×, velocidade 1,2×), vezes a forma;
  - faixas: >0,55 amarelo, >0,35 laranja, >0,15 vermelho, >0,05 **contorno preto**;
  - linhas de contorno internas em `abs(f-0,55)<0,03`, com 30% de chance.
- **"Stylized flame" do Godot [src]:**
  - faixa: `(N·V + (ruido-0,5+tamanho)*0,3)*3`;
  - cortes em 1,5, 2, 2,5 e 2,9 (branco);
  - **a silhueta vem da malha, e o ruído mexe no máximo 0,3**.
- **Zelda [src]:** o fogo é montado com 3 traços pintados (base mais os dois lados, girados para dentro até se encontrarem no topo).

### Chama 2D "desenhada" [derived]

```glsl
float sdUnevenCapsule(vec2 p,float r1,float r2,float h){p.x=abs(p.x);float b=(r1-r2)/h,a=sqrt(1.-b*b),k=dot(p,vec2(-b,a));
 if(k<0.)return length(p)-r1; if(k>a*h)return length(p-vec2(0,h))-r2; return dot(p,vec2(a,b))-r1;}
// tq=floor(t*12)/12; ruído 2 oitavas esticado em y; distorção x*(smoothstep(.1,1,y)); curva em S na linha de ação;
// d=sdUnevenCapsule(p,.22,.015,.62); g=clamp(-d/.22)*mix(1,.55,y)+(n-.5)*.25-life;
// corpo .02, contorno=corpo-.06, médio .30, núcleo .55 (mesmo campo -> formas concêntricas)
```

- **Línguas que se soltam:** subtrair do campo círculos pequenos que sobem; isso estrangula a chama e solta o topo.
- **Ciclo do desenho de chama:** sobe, incha, divide, encolhe.
- Recortar **"C" e ganchos** no contorno. Evitar o "tubo de pasta de dente".

## 3. UV, polar e rolagem

- **Kamehameha (Alisavakis) [src]:**
  - 3 cilindros abertos aninhados: preto (ruído rasgado), azul claro e laranja;
  - a esfera de carga vai a 120%, depois 0, depois 100%;
  - os cortes são cilindros achatados com corte que sobe;
  - textura do raio: Crystal 2, borrão, warp direcional e auto níveis.
- **Onda de choque polar (Godot) [src]:** `dist += (sin(a*10+t)+.5*sin(a*23-1.7t))*.04`; anel `fract(dist*6-t*2)`, com w = 0,05.
- **Distorção do buffer:** 2 canais em −1..1.

### Estrela de impacto com espinhos desenhados [derived]

Mede a largura em distância real, e não em ângulo, para os espinhos não "abrirem" nas pontas:

```glsl
float a=atan(p.y,p.x)/6.2831853+.5, id=floor(a*N), f=fract(a*N)-.5-(hash(id+7.)-.5)*.35;
float len=mix(.45,1.,pow(hash(id+seed),.7));                     // comprimentos variados, puxados para longos
float halfW=.09*(1.-smoothstep(0.,len,r))*mix(.6,1.3,hash(id+3.)); // afina até a agulha, espessura variada
float spike=step(abs(f)*6.2831853*r/N,halfW)*step(r,len);
// len*=easeOutExpo nos ~3 primeiros quadros; depois erode pelas pontas (r<len*(1-erosao))
```

Alternativa: `sdStar` do Quilez; raio interno de cerca de 0,2 para estrela normal e 0,05 para agulha.

## 4. SDF (Quilez)

- **Uneven Capsule:** gota e cabeça de cometa.
- **Moon:** a meia-lua do corte.
- **Vesica:** folha e faísca.
- **Arc:** arco.
- **Bézier:** traço curvo.
- **onion:** contorno.
- **smin:** fumaça em bolotas.

Perfis de largura que parecem traço:

- **Pico assimétrico:** `w=wMax*4q(1-q)`, com `q=u^1.6` (pico em u ≈ 0,65).
- **Ponta de agulha:** `w*=1-u^8`.
- **Nunca largura constante.**

## 5. Corte de golpe 2D [derived]

- Arco por ângulo, de u = 0 (cauda) a 1 (cabeça).
- Largura com pico assimétrico e ponta de agulha; espiral leve com R = 0,72 + 0,04u.
- Faixa assimétrica: borda de fora nítida e de dentro macia.
- Revela enquanto gira; erosão começando pela cauda.
- Tempo: o arco inteiro em 2 a 3 quadros a 60 por segundo, segura uns 2 quadros e erode pela cauda em 6 a 10.

## 6. Flowmap (Catlike)

- 2 fases deslocadas meio período, pesos em triângulo, jump (0,24, 0,2083), flowOffset −0,5.
- Pintar o flowmap: espiral em volta do impacto, para cima no fogo.

## 7. Fumaça e explosão toon

- **McGuire 2004 [src]:**
  - a bolota é um feixe de esferas aleatórias, em **4 variantes** (cada partícula fica com uma);
  - **2 tons** por N·L e paleta;
  - **contorno = um billboard preto um pouco maior atrás**.
  - **Em 2D [derived]:** união de 4 a 7 círculos (smin k ≈ 0,08), altura `sqrt(clamp(-sd/R))`, normal pelo gradiente, `lit=step(0,N·L)` com L fixo, contorno = SDF dilatado de 2 a 4 px, preto, atrás.
- **Flipbook toon (McClellan) [src]:**
  - luz: `smoothstep(0,.05,N·L)`;
  - realce: `smoothstep(.005,.01,pow(N·H,gloss²))`;
  - borda: `1-N.z`.
- **Adrift Arena [src]:**
  - deslocamento da fumaça pela normal × t, pesado por **(1+y)³** (o topo cresce mais rápido);
  - dissolve: `0.15+espessura-t`, FBM de 3 oitavas (2×, 4× e 6×, peso 0,3 cada).
- **EmberGen [src]:** voxel grande, ruído grande e moderado, densidade remapeada, "colored thin strokes", **quantização baixa**, dilatação grande.
- **Houdini Stylized Fire [src]:** SOP fire, COPs integratevolume, monotosdf (tamanho), monotorgb (rampa), **segura os quadros pares**.
- **Ordem clássica da explosão 2D [src]:**
  1. clarão pequeno e breve;
  2. anéis de círculos, mais escuros para fora;
  3. fumaça e detritos;
  4. os tons escuros vão para cinza e preto;
  5. as formas encolhem ou quebram.

## 8. Folhas de textura

- **Fumaça no Substance [src]:**
  - células invertidas, warp multidirecional por ruído borrado (3 vezes);
  - **parabolóide com warp de Perlin baixo já dá a silhueta**;
  - Slope Blur na borda;
  - **fiapos**: warp em modo Min, com 4 direções.
  - No numpy: gaussian_filter, map_coordinates com o gradiente do ruído borrado e np.minimum.
- **Loop perfeito:** ruído 4D num círculo no tempo, `noise4(x,y,R cosθ,R sinθ)`. De 8 a 16 quadros, mostrados de 2 em 2. Sementes fixas; gerar variantes e escolher no olho.
- **Não misturar quadros por vetor de movimento:** mata o visual de poses seguradas.

## 9. Tempo

- **Pico nos primeiros 25%** (Riot, Sparkball).
- **Tempo em degraus:** `tq=floor(t*fps)/fps`, com 12 ou 8 quadros por segundo, aplicado **também** ao índice da folha e às posições.
- **ArcSys:** chaves seguradas, sem intermediários automáticos.
