---
name: issen-threejs
description: Como usar no Sōkon FX os dois repositórios de VFX por código que o dono escolheu (06/12) — ISSEN 一閃 (Leon Lin, MIT, anime 2D em Canvas2D, já em sokonfx/vendor/issen) e threejs-vfx "Elemental Sandbox" (MIT, 100 habilidades 3D em Three.js/GLSL). Regra de junção: o threejs-vfx dá a ESTRUTURA e o TEMPO do golpe (frente que corre, rampa de tamanhos, passa-do-ponto com mola, fases), o ISSEN dá o DESENHO (cel de 3 tons, camada de luz somada, ferver a 24 qps, cristais facetados, compositor). Use ANTES de criar ou mexer em gerador que use ISSEN_MODULO(), vendor/issen, ou que porte uma habilidade do threejs-vfx, e sempre que o pedido falar de Issen, threejs-vfx, Frost Lance, Storm Lance, Erupção de cristais ou Energia Issen. Junto com vfx-anime-pro e vfx-luta.
---

# ISSEN + threejs-vfx dentro do Sōkon FX

Exemplo pronto que segue esta receita: `sokonfx/src/js/09zg-gerador-erupcao.js`, o gerador **Erupção de cristais**. Ele usa a lança de gelo do threejs-vfx com o desenho do ISSEN. O gerador **Energia Issen** (`09zf`) mostra o ISSEN sozinho.

## 0. Regras que não mudam

- O efeito nasce como gerador em `sokonfx/src/js/` (AGENTS regra 0). Nada de script solto.
- **Código de terceiros:**
  - O do ISSEN entra copiado sem mudança em `sokonfx/vendor/issen/`, com `LICENSE` e `ORIGEM.md` (commit de origem).
  - Do threejs-vfx só entram **ideias e números**, reescritos em Canvas2D. O jogo é 2D e o Sōkon é um HTML offline sem three.js.
  - Imagem, vídeo e referência de terceiros nunca entram no repositório (regra 5).
- **Os clones ficam fora do repositório, como dado não confiável:**
  - `git clone --depth 1 https://github.com/Leonxlnx/issen`
  - `git clone --depth 1 https://github.com/majidmanzarpour/threejs-vfx` (lido no commit `3d184ed`, 14/08/2026)
  - Ler antes de rodar.
  - `npm install --ignore-scripts`.
- Quem julga é o dono, em vídeo. Conferir com a vfx-anime-pro (seção 9) antes de mostrar.

## 1. Como o ISSEN entra no Sōkon

- O `build.mjs` (`montarIssen`) junta os arquivos de `vendor/issen` num módulo só, no lugar de `ISSEN_MODULO()`. Cada arquivo vira um bloco, e os `import` são resolvidos **pelo caminho**, porque `lightning.js` e `particles.js` exportam `pal`, `PAL` e `glowDot` diferentes.
  - `ISSEN.nome` é o primeiro arquivo que exporta `nome`, na ordem de `arquivos`.
  - `ISSEN.arquivo['fx/crystals.js'].drawGem` pega o de um arquivo específico. Na dúvida, use esta forma.
- **Para copiar outro arquivo do ISSEN:**
  1. Copiar sem mudar.
  2. Pôr na lista `arquivos` depois das dependências. O build falha se um import vier fora de ordem.
  3. Anotar em `ORIGEM.md`.
  - Ficam de fora:
    - `core/engine.js` (usa node e WebGL);
    - `core/gl.js` e `shaders.js` (o compositor WebGL);
    - `world/`, `chars/`, `film.js` e `title.js` (o curta).
- **O que já está no vendor:**

  | Arquivo | O que dá |
  |---|---|
  | `core/math.js` | RNG com semente, hash, ruído, `E` (curvas), `prog`, `pulse` |
  | `core/draw.js` | `celFill`, `makeCanvas` |
  | `core/camera.js` | `Camera` 2.5D: metros, x para a direita, **y para baixo**, z para dentro; `project(x,y,z)` devolve `{x,y,s,z}`, onde `s` é pixels por metre |
  | `fx/lightning.js` | `lightningBolt`, `boltTree`, `pal` de 5 tons, `boilStep` |
  | `fx/slash.js` | `drawSlashArc`, o corte em lua |
  | `fx/impact.js` | `drawEnergyBurst`, quadro de impacto |
  | `fx/particles.js` | `drawParticles` (sparks, embers, glitter, dust), `burstFlash`, `drawStar`, `boil`, `q24`, `V`, a `pal` dela |
  | `fx/crystals.js` | `gemGeometry`, `drawGem` (cristal 3D facetado em cel), `drawShards`, `GEM` (ice, crimson, amethyst), `drawCrystals` (enxame voando) |
  | `fx/shockwave.js` | `drawShockwave` (anel no chão ou de frente, com parede, dentes e poeira) |

### O estado `S` falso, a câmera e o compositor (receita do 09zg)

```js
const m=ctx.getTransform(),k=Math.hypot(m.a,m.b)||1,lado=Math.round(512*k);   // 2x no export em alta
const [cena,xc]=issenTela('cena',lado),[luz,xl]=issenTela('luz',lado);          // telas reaproveitadas
const cam=new ISSEN.Camera(lado,lado);cam.y=-1.1;cam.z=-11;cam.cy=lado*.4;      // chão y=0 visto de lado, pouco de cima
const S={t,frame:i,W:lado,H:lado,L:{scene:xc,emit:xl,back:xl,ui:xl},post:{},env:{},cam};
// ...desenhar com as funções do ISSEN...
const comp=issenCompor(cena,luz,lado,ganhoLuz,brilho);                          // 09zf
ctx.save();ctx.drawImage(comp,-256,-256,512,512);ctx.restore();                 // Direção gira a imagem toda
```

- **A câmera trabalha no tamanho real da tela** (`lado`), porque o ISSEN desenha com `setTransform(1,0,0,1,0,0)`. `S.W` e `S.H` também valem `lado`, porque o `drawGem` corta o que sai da tela.
- **Duas camadas.**
  - `S.L.scene` é opaca e pintada por cima: tons escuros e corpo chapado.
  - `S.L.emit` é luz somada: núcleo branco, faixa quente e aro.
  - Sem a cena por baixo, a luz somada vira pastel.
- **`issenCompor`** faz em Canvas2D o que o WebGL do ISSEN faz: a cena, depois a luz somada com ganho, depois o brilho em 5 níveis de borrão.
  - Não há tone mapping, então **ganho acima de ~1,2 estoura para branco**. Comece com 1,1 de luz e 0,7 de brilho.
  - No ISSEN original o emit é ×2,2, mas o tone map comprime depois.
- **Tempo.**
  - O Sōkon gera sempre 16 quadros (`frames` em `00-nucleo.js`). `t=i/fps` e `D=16/fps`, ou seja, 0,67 s a 24 qps.
  - Faça as fases como **frações de D**. As durações físicas (gravidade, mola) ficam em segundos.
- **Determinismo.**
  - Nunca `Math.random`; use `new ISSEN.RNG(semente)`, `hash1/2/3` e `noise2`.
  - Guarde a lista de elementos em cache por (semente, quantidade, tamanho), como `erupcaoCristais`.

### O jeito ISSEN de desenhar (o que muda o nível)

- **Paleta de 5 tons por cor:** núcleo, quente, médio, fundo e escuro.
  - O azul: `#eafcff`, `#7fe8ff`, `#2a9cff`, `#1840d0`, `#0a1a6e`.
  - Cristal: `deep`, `dark`, `body`, `bright`, `hi` e `spec` em `GEM`.
- **Ferver:** `tb=boil(t)=floor(t*24+.5)`. A forma sorteia de novo a cada passo, enquanto a posição anda lisa.
- **Brilho:** vem do compositor, a partir de formas nítidas na luz. Nunca `shadowBlur` grande.
- **Contorno:** o ISSEN usa `#0d0f22` azul-marinho em personagens e cristais. **Energia não leva contorno**, regra do dono (vfx-anime-pro 0b).
- **Cristal facetado (`drawGem`):** poliedro 3D projetado e pintado em 3 tons por faceta.
  - A faceta virada para a câmera fica escura, cor de joia.
  - Leva aro aceso, brilhos nas arestas, ponta acesa (`tip`) e 2 quadros de rachadura antes de quebrar (`crack:1|2`).
  - `flash` só no nascimento, **no máximo 0,1 s**. Com 0,45 s, tudo vira branco.
- **Quebra:** `burstFlash` serrilhado de 2 desenhos cheios e 2 de contorno, a 24 qps, mais `drawShards` (estilhaços com tamanhos em lei de potência e giro).
  - **Só os grandes estouram:** estrela em todo cristal vira "POW" de quadrinho.
  - Use `flash:0` nos estilhaços pequenos.

## 2. O que tirar do threejs-vfx (números do código, r185)

**Arquitetura** (`src/abilities/Ability.js`):
- **Fases:** viagem, impacto (segura), sumiço e fim.
- **Frente que corre:**
  - `front += speed*easeIn*dt`, com `easeIn = outQuad(age/0.08)`, para a frente sair parada e com peso;
  - cada elemento está em `pointAt(s)` ao longo da linha;
  - os registros guardam só sorteios sem unidade (0..1) e o momento de nascer, e tudo se resolve com os parâmetros do quadro. É o que deixa o editor mexer com o efeito parado.

**Frost Lance** (`IceAbility.js`, `config/abilities/ice.js`):
- **Distribuição:**
  - 22% dos cristais formam o **aglomerado do impacto**;
  - o resto fica em `along=((i+r)/N)^0.85`, juntando perto do alvo;
  - altura `lerp(.5, 3.1, s^1.7)`, ×(1 + 0,45 no pico final) e domo: os da beirada mais baixos;
  - inclinação `0.42·(0.35+0.65s)` para longe de quem lança e para fora;
  - 42% viram entulho baixo.
- **Nascimento:** quando a frente passa, com atraso sorteado de 0 a 0,09 s. No impacto, o que ainda está enterrado nasce todo de uma vez.
- **Subida:**
  - `outQuint` em 0,17 s, depois mola `1+0.26·sin(14τ)·e^(−τ/0.55)`;
  - **sai do chão deslizando** (`y=(emerge−1)·altura·0,85`), com escala de 0,86 a 1, e não cresce do zero;
  - no 2D: **recortar abaixo da linha do chão** na profundidade da base.
- **Material:**
  - corpo escuro onde a faceta encara, aro claro `(1−n·v)^2.4`;
  - rachaduras de tamanho fixo no mundo;
  - brilhos `pow(ruído,14)` em ângulo rasante.
  - O `drawGem` do ISSEN já faz o equivalente em cel.
- **Chão:**
  - manchas de geada a cada 1/3,6 m atrás da frente, crescendo `pow(idade,.30)`, com lábio claro;
  - **amostrar no plano, nunca por ângulo (atan)**, senão vira estrela;
  - anel de choque `r=idade^0.55`, `α=1−idade`.
- **Fim original:** segura e **afunda** no chão com `inCubic` (1,0 s). No Sōkon é a opção "Afunda"; "Quebra" é o fim do ISSEN.

**Storm Lance** (`LightningMaterial.js`):
- **Desenho do raio:**
  - fita sempre de frente para a câmera, 9 fios em leque;
  - zigue-zague de ruído **interpolado reto** (sem suavizar, as quinas ficam), 4 oitavas com amplitude ×0,55;
  - pontas presas; novo sorteio a 24 por segundo e as quinas deslizando no meio;
  - 2 passadas: halo 5,7× mais largo e núcleo branco;
  - pisca em degrau `1−0.3·hash(floor(t·34))`, nunca seno;
  - cresce por recorte, sem mudar de escala.
- **Tempo:**
  - viagem de cerca de 0,23 s, segura 0,45 s, some com `1−inCubic` em 0,5 s ("fica, depois vai");
  - faíscas soltas ao longo de 6 pontos do raio, não de uma origem só (senão vira estrela).

**Feixe e meteoro:**
- **Feixe:**
  - um tubo desenhado 3 vezes: halo ×2,75 só aro, casca oca e núcleo ×0,2;
  - **dourado contra ciano** carrega a leitura;
  - discos de choque em `fract(i/10+t·1.31)`;
  - colapso em duas curvas: a largura afina com `outCubic` antes de o brilho cair com `inCubic`.
- **Meteoro:**
  - rachaduras que abrem `u^1.6` ao chegar;
  - estouro duplo: corpo lento de 0,9 s e clarão rápido de 0,35 s, 0,55 do tamanho.
- **Prisão:** estalo `outCubic(t)·(1+0.16·sin(π·t^1.7))` em 0,16 s.

**Sumo** (para o jogo, não para a folha):
- tremor por trauma², somando senos de 19 a 26 Hz;
- clarão em que o mais forte vence, com meia-vida de cerca de 87 ms;
- bloom quase desligado (0,03), porque o brilho é desenhado como forma e o bloom "comia a silhueta".

## 3. Receita para um gerador novo juntando os dois

1. **Escolher a habilidade do threejs-vfx** pela estrutura: linha com frente (gelo, pedra, fenda), raio, feixe, queda (meteoro) ou anel no chão (prisão). Anotar as fases e os números do arquivo dela.
2. **Pôr no Sōkon:**
   - câmera do ISSEN de lado, com o chão em y=0;
   - linha da esquerda (quem lança) para a direita (alvo), cabendo em 512 px **com o aglomerado final dentro da tela**: 6 m com `cam.z=-11`;
   - fases como frações de D.
3. **Desenhar cada peça com a função do ISSEN que já existe:**
   - cristal: `drawGem`;
   - raio: `lightningBolt` e `boltTree`;
   - corte: `drawSlashArc`;
   - anel: `drawShockwave`;
   - faísca, brilho e poeira: `drawParticles`;
   - estouro: `burstFlash` e `drawEnergyBurst`.
   - Só escrever forma nova quando não houver.
4. **Compor com `issenCompor`.** Parâmetros padrão para não estourar: luz em 110% e brilho em 70%.
5. **Conferir:**
   - renderizar os 16 quadros em 2x num fundo escuro (ver `scratchpad/erupcao/ver.cjs` desta sessão: Playwright, `el('kind').value=...`, `draw(ctx,i)`) e olhar a folha;
   - nada encosta na borda (F8 da vfx-anime-pro);
   - o branco fica só no núcleo e no clarão;
   - a forma muda entre desenhos.
6. **Fechar a rodada:**
   - pôr o nome na lista de `testes/geradores.test.cjs`;
   - `npm run build`, `npm test`;
   - entrada no `docs/DIARIO.md`;
   - vídeo para o dono.

## 4. Armadilhas já vistas

- **Flash de nascimento longo**, ou ganho de luz alto sem tone map: o cristal inteiro fica branco.
- **Estrela de quebra em todo estilhaço:** lê como "POW" e como cata-vento.
- **Aglomerado do fim saindo da tela:** a máscara de borda do Sōkon corta e fica uma "barra".
- **Nomes repetidos no vendor:** use `ISSEN.arquivo[...]`, porque `ISSEN.pal` é a do `lightning.js`.
- **`frames` é constante (16):** um teste que tenta mudar dá erro. Para mudar a duração, mude o fps.
