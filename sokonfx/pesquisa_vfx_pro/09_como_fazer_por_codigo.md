# 09 — Como fazer por código: formas "desenhadas" e animação com evolução real de forma

Legenda: **[S]** = está na fonte citada / testado aqui; **[O]** = opinião/inferência minha.
Contexto: projétil de ki azul + impacto, cels em numpy/OpenCV. Cor/glow ok. Problemas: debris =
"recortes de papel", arcos de choque = "duros, limpos", núcleo = "congelado".

## 0. Teste de instalação (feito nesta máquina, 02/12/2026)
- `pip install skia-python pycairo` num venv: **ambos instalam** (skia-python 144.1, pycairo 1.29.2) [S].
- **Pegadinha skia:** o `import skia` falha com `ImportError: libEGL.so.1` em container sem GPU; resolve
  com `apt-get install -y libegl1` (não precisa de GPU, só da lib) [S]. No CI/Actions, pôr no setup.
- Protótipo rodado: espinha Catmull-Rom → contorno com largura variável → `skia.Path` preenchido com
  antialias: **~1,5 ms/quadro a 256²** [S]. `skia.Path.isInterpolatable/interpolate` (morph nativo entre
  paths com os mesmos verbos), `skia.Op` (união/diferença booleana de paths), `DiscretePathEffect`,
  `CornerPathEffect`, `PathMeasure` existem no binding [S].
- EbSynth: clonei o repo (código em domínio público) mas **não compilei** (o build de código baixado foi
  bloqueado pelo classificador de permissão desta sessão). O script `build-linux-cpu_only.sh` é um único
  `g++ ... -fopenmp`, então deve compilar sem CUDA [S para o script, O para o resultado].

## 1. Formas vetoriais: curvas + traço afinado ("pincel")
**O que dá:** silhueta com intenção (ponta fina → barriga → ponta), que é o que separa "desenhado" de
"clip-art". A largura variável ao longo da espinha é a assinatura do pincel; formas de polígono/círculo
não têm isso [O].
**Como (Python, skia-python ou pycairo; skia é mais rápido e tem PathOps):**
```
espinha = catmull_rom(pts_controle, n=24)          # 3-6 pontos bastam
t = arange(len)/len; tang = grad(espinha); nrm = rot90(tang)
w(t) = taper: sobe rápido (ease-out até pico em t≈0.2-0.35), desce longo (cos) até ~0.5px
contorno = [espinha + nrm*w/2] + reversed([espinha - nrm*w/2])  -> skia.Path, fill
```
- Ponta assimétrica (pico ≠ 0.5) é o que vende "pincel"; pico central = salsicha [O].
- **Formas-base de efeito anime** (todas = espinha + perfil de largura) [O]:
  - *espinho/raio de choque:* espinha quase reta com 1 leve curva em S, pico de largura em 0.15, cauda longa;
  - *C/S de vento/choque:* espinha em arco (C) ou com inflexão (S), largura máx. no 1º terço;
  - *gota (teardrop):* espinha curta, w = pico grande em 0.75 e ponta em 0; ponta aponta para trás do movimento;
  - *vírgula:* gota + espinha que curva 60–120° na cauda (Catmull-Rom com o último ponto deslocado).
- Para "boil" de linha sem ruído genérico: perturbar só os **pontos de controle** (2–4 px) a cada desenho,
  não os pixels; a curva continua lisa e a forma varia como um redesenho [O]. `DiscretePathEffect`
  dá serrilhado aleatório, útil só em borda de fumaça/fogo, não em choque [S/O].
- Junção de várias formas numa silhueta só (ex.: chama com 3 línguas): `skia.Op(a,b,kUnion)` antes de pintar,
  evita a linha de costura entre peças [S].
- **pycairo** também faz (curve_to, fill), sem PathOps; **svg + resvg/cairosvg** serve se quiser
  editar as formas à mão num editor depois [O].
Custo/risco: baixo. Risco = curvas "perfeitas demais" (aparência de vetor de app). Mitigar com taper
assimétrico, cantos secos onde a forma muda de direção (pôr 2 pontos de controle próximos) e variação
de desenho a desenho [O].
Fontes: skia VariableWidthStroker sample https://skia.googlesource.com/skia/+/main/tools/viewer/VariableWidthStrokerSlide.cpp ;
skia-discuss sobre offset https://groups.google.com/g/skia-discuss/c/cW55CCJKn4g ; tiny-skia stroker
https://docs.rs/tiny-skia-path/latest/src/tiny_skia_path/stroker.rs.html ; MFEK/stroke (VWS, PaP) https://github.com/MFEK/stroke

### 1b. Morph entre keyframes com correspondência de pontos (animação = forma evolui)
**O que dá:** o núcleo deixa de ser "congelado": cada desenho é uma forma diferente interpolada entre
2–4 keyframes de forma (ex.: núcleo redondo → esticado com 3 línguas → redondo comprimido).
**Como:**
```
for each key: contorno -> reamostrar N=128 pontos por comprimento de arco (mesmo N em todas)
alinhar início: k* = argmin_k sum|A - roll(B,k)|^2 (garantir mesma orientação, horário)
desenho(t) = (1-e(t))*A + e(t)*roll(B,k*) + ruído_por_desenho(seed=i) nos pontos de controle
e(t) = ease com spacing de anime (ver §5), e segurar 2 quadros (animar "em 2s")
```
- É exatamente o que o flubber faz (reamostra por `maxSegmentLength`, escolhe a rotação de início,
  `separate/combine` para 1→N formas) [S]. Porte Python: **pyflubber** (MIT, pequeno, 2021) [S].
  Fazer à mão em numpy são ~30 linhas [O].
- Alternativa: manter as **espinhas + perfis de largura** como keyframes (5 pontos + 3 números) e
  interpolar isso, em vez de contornos; morph de espinha nunca se auto-intersecta e é mais "animador" [O].
- `skia.Path.interpolate` só funciona se os dois paths tiverem a mesma sequência de verbos [S]; útil se os
  keyframes forem gerados pela mesma função com parâmetros diferentes [O].
- Pitfall: morph linear entre formas muito diferentes cria "meio-termo pastoso"; em anime o in-between
  é desenhado com arco/overshoot. Interpolar pontos ao longo de um arco (rotação do contorno + escala)
  e usar 1–2 quadros de smear em vez de in-betweens lineares [O].
Fontes: https://github.com/veltman/flubber ; https://github.com/maxme1/pyflubber ; https://pypi.org/project/pyflubber/

## 2. Debris/pedras estilo anime por código
**O que dá:** pedra com volume (2–3 planos de luz), girando por troca de faceta iluminada, em vez de
polígono chapado de uma cor só ("recorte de papel").
**Como (tudo 2D, sem 3D real):**
```
forma: 5-8 vértices num anel com raio r*(0.6..1.0), ângulos com jitter; 1-2 vértices "lascados" (raio 0.45)
facetas: escolher 1 ponto interno deslocado (centroide + 0.25*r*dir) e ligar aos vértices -> leque de triângulos
         (ou 2-3 facetas grandes: corte por 1-2 retas que passam perto do centro)
cada faceta f tem normal 2D fake n_f = normalize(centro_f - ponto_interno) com componente z (0.4..0.8)
luz L fixa (cima-esquerda, igual ao jogo); tom = 3 níveis por dot(n_f(θ), L): claro / médio / sombra
rotação desenhada: girar o ÂNGULO das normais (θ += ω*dt) e só um pouco o contorno -> facetas trocam de tom
outline opcional 1-2px escuro + 1 aresta clara (rim) do lado da luz
trajetória: p(t)=p0+v0 t+½ g t², v0 em leque 30-70°, g forte (anime: sobe rápido, "pendura", cai)
smear: no quadro de saída, esticar a forma ao longo de v (scale 1.6-2.5 no eixo v) ou desenhar 2-3 cópias
       recuadas com alpha decrescente; nos quadros seguintes forma normal
```
- Distribuição de tamanhos: **power-law** (1–2 grandes, 4–6 médias, 10+ lascas pequenas/pontos); todas
  do mesmo tamanho é o que denuncia procedural [O, consistente com as regras de VFX do projeto].
- Variar a forma ao girar (fazer o contorno respirar ±10% por desenho) evita o "sprite rodando" [O].
- Pequenos pedaços (<6 px) viram só um traço/losango de 2 tons, sem facetas [O].
- Spine/AE tutoriais de debris confirmam o padrão "reusar curva de animação com timing variado por
  pedaço" [S: Animation Mentor].
Custo/risco: baixo. Risco = facetas muito regulares (leque simétrico) → parecer pedra-ícone. Mitigar
com ponto interno fora do centro e facetas de áreas desiguais [O].
Fontes: https://www.animationmentor.com/?p=92487 ; Spine debris https://classcentral.com/course/youtube-ground-crack-impact-explosion-debris-rocks-vfx-in-spine-2d-tutorial-133547 ;
80.lv earth slam https://80.lv/articles/creating-earth-slam-attack-vfx-in-unity ;
luz fixa + normal 2D fake + smoothstep estreito: https://mitchmcclellan.com/2D-toon-shading-for-vfx-flipbooks/

## 3. Explosão/fumaça toon
**3a. Puffs metaball/SDF com sombreamento chapado (o que vale fazer)** [S+O]
```
puffs: K círculos (raios em power-law) emitidos com v radial, arrasto, empuxo para cima
campo: sdf = smooth_min_k(|x-c_i| - r_i, k=0.3*r_med)  (união suave = contorno de nuvem com "pescoços")
normal fake: n = normalize(grad(-sdf_suavizado), z=dist_interna)  (ou altura = dist transform da máscara)
tons: dot(n,L) -> 2-3 bandas com limiar duro (smoothstep 0..0.05) ; sombra própria = máscara deslocada
      por -L*off subtraída (truque barato de "nailboard shadow")
dissolver: raio do puff diminui linearmente até 0 (sem pop) + erosão por limiar de ruído Worley
          SÓ no fim da vida, começando pelo lado da sombra
```
- McGuire & Fein 2006: cada partícula é billboard com normal/profundidade (nailboard), sombreamento
  quantizado, outline por silhueta e **auto-sombra**; densidade decai linearmente → partícula encolhe
  até zero para não "pipocar" [S].
- 2D toon flipbook (McClellan): normal map gerado a partir da silhueta (glow interno → altura → normal),
  luz em direção fixa no mundo, `smoothstep(0,0.05,N·L)` para 2 bandas, especular e rim também com
  limiar duro [S]. Isso dá volume a uma forma que você já desenhou por curvas (§1) [O].
- Harry Alisavakis: esferas empilhadas que crescem enquanto o limiar de corte sobe (dissolve por ruído,
  provavelmente Worley) — mesma ideia em 2D [S para a descrição, O para o "Worley"].
- Godot "cartoon explosion" (porte de Shadertoy X3dGz2): camadas de fumaça + paleta posterizada + borda [S].
- Pitfall: metaball puro dá "bolhas de sabão" redondas. Anime explosão tem **lóbulos com base
  achatada e topo em couve-flor**, e cantos secos onde lóbulos se encontram → usar k pequeno no
  smooth-min, raios desiguais, e recortar a sombra com forma desenhada (curva §1), não com N·L puro [O].
**3b. Browning et al. 2014 (Princeton, NPAR — não é Disney)** [S]: artista desenha keyframes
"rotoscopando" uma simulação (Stam stable fluids); in-betweens por **regenerative morphing** (patch-based)
guiado pelo campo de velocidade; versão multi-keyframe paralela em cluster. Sem código público
encontrado; custo de cluster. **Não usar** diretamente; a ideia útil é "advecção das nossas formas por um
campo de fluxo simples" [O]. https://gfx.cs.princeton.edu/pubs/Browning_2014_SKA/nprfluid.pdf
**3c. Blender Grease Pencil por script** [S]: `bpy.ops.grease_pencil.interpolate_sequence(type, easing, ...)`
faz in-between entre traços de keyframe; traços têm pressão/espessura por ponto. Dá traço de pincel real
e interpolação pronta, mas adiciona Blender headless à cadeia [O: só vale se já for usar Blender].
https://docs.blender.org/api/4.4/bpy.ops.grease_pencil.html
**3d. "Kanada procedural"** [S]: Hiroshi Kanazawa fez um gerador de explosão 2D-style em Geometry Nodes
(com cratera automática); Mix 3D e Simon3D têm versões; **nenhum código/grafo publicado** encontrado.
https://80.lv/articles/2d-style-3d-explosion-created-in-blender-with-geometry-nodes ;
https://80.lv/articles/procedural-anime-style-explosion-vfx-in-blender

## 4. Estilização por exemplo usando NOSSOS desenhos-chave
- **EbSynth (Jamriška et al. SIGGRAPH 2019)**: transfere o estilo de 1+ keyframes pintados para os demais
  quadros guiado por canais (cor do vídeo, posição, fluxo óptico) [S]. Repo `jamriska/ebsynth`: **domínio
  público**, mas implementa PatchMatch, **patente Adobe US 8,861,869** (risco para uso comercial, usuário
  responsável) [S]; a data de expiração não foi conferida [O]. CLI: `-style -guide src tgt -weight -uniformity -patchsize
  -pyramidlevels -searchvoteiters -patchmatchiters -backend cpu|cuda` [S]. Python: **Ezsynth** (wrapper,
  DLL Windows pronta; Linux = compilar) [S].
  Uso no nosso caso [O]: guia = máscara/distância/gradiente da nossa forma procedural; estilo = 2–3 cels
  pintados à mão (ou por nós com cuidado). Funciona para *textura e traço*, **não cria evolução de forma**:
  a forma vem do guia. Limitação documentada: mudanças estruturais grandes degradam [S]. Explosão muda
  topologia o tempo todo → exige keyframe a cada poucos quadros.
- **Few-Shot Patch-Based Training (Texler et al. 2020)**: treina uma rede pequena com 1–4 keyframes;
  PyTorch + CUDA (testado Win10/CUDA 10.2) [S]; método não patenteado, código feito na Snap, autores
  sugerem reimplementar para uso comercial [S]. Pesado para o ganho aqui [O].
  https://github.com/OndrejTexler/Few-Shot-Patch-Based-Training
- Veredito [O]: não resolve "forma procedural". Útil só depois, para dar textura de traço/pincel a cels
  cuja forma já está boa. Prioridade baixa.
Fontes: https://github.com/jamriska/ebsynth ; https://dcgi.fel.cvut.cz/home/sykorad/ebsynth ;
https://github.com/Trentonom0r3/Ezsynth ; limitação: https://arxiv.org/html/2409.15341v2

## 5. Medir qualidade de forma e de animação a partir dos quadros (validação automática)
Nenhum padrão pronto de "qualidade de animação de efeito" foi achado; na literatura de inbetweening de
line art as métricas usadas são Chamfer Distance, **Weighted CD**, EMD, LPIPS e estudo com usuários
(PSNR/SSIM correlacionam mal com percepção) [S]. Line of action: Guay et al. 2013 vai do traço → pose 3D;
não achei estimador automático a partir de desenho [S]. O resto abaixo é proposta [O], tudo OpenCV/numpy:
| Métrica | Como | Alvo indicativo [O] |
|---|---|---|
| Mudança de silhueta | IoU(máscara_i, máscara_{i+1}) **após alinhar centroide e escala** | núcleo "vivo": 0.6–0.85; >0.95 em quadros seguidos = congelado (só escala/rotação) |
| Só-transformação? | ajustar similaridade (cv2.estimateAffinePartial2D nos contornos) e medir IoU residual | IoU residual >0.97 = era só sprite girando/escalando |
| Taper/afinamento | esqueleto (skimage.skeletonize) + dist. transform → largura ao longo do eixo; razão w_ponta/w_max e posição do pico | ponta <0.15·w_max; pico fora do centro (0.15–0.4) |
| Curvatura | contorno reamostrado, ângulo de giro por arco; histograma | precisa de **mistura** de trechos quase retos + cantos agudos; curvatura uniforme = "bolha/vetor" |
| Convexidade | solidity = área/área do casco convexo | debris 0.75–0.9; fumaça 0.6–0.85; choque/espinho <0.6. Protótipo de vírgula deu 0.81 [S] |
| Tamanhos de pedaço | componentes conexos → áreas; inclinação log-log, razão maior/mediana | power-law; maior ≥ 4× mediana; CV das áreas >0.6 |
| Planos de luz em debris | nº de tons distintos por pedaço (k-means/unique na paleta) | ≥2 em pedaços >8 px |
| Spacing/ease | trajetória do centroide por pedaço; Δposição por quadro normalizada | anime: Δ grande no início caindo (ease-out forte), não constante; razão Δ1/Δmeio >2.5 |
| Holds | quadros consecutivos com diff de pixels < ε | presentes de propósito (impacto 2–4 qd), não acidentais; contar "em 2s/3s" |
| Boil | diff de borda entre quadros com mesma pose | >0 mas pequeno (1–3 px de deslocamento de contorno) |
| Legibilidade de silhueta | IoU da máscara reduzida a 32 px com a de 64 px | forma lida em miniatura (celular) |
Fontes: TPS inbetweening/WCD https://arxiv.org/abs/2408.09131 ; Chen & Zwicker 2022
https://arxiv.org/pdf/2111.12792 ; Guay et al. line of action https://history.siggraph.org/?p=208370
Pitfall: métrica só reprova o óbvio (congelado, uniforme, chapado); "bonito" continua sendo o olho do dono [O].

## 6. Pipeline recomendado para o nosso caso [O]
1. **Infra:** skia-python (+`libegl1`) para formas vetoriais; numpy/OpenCV continuam para glow, cor
   e composição. Renderizar a 2× e reduzir (antialias limpo, traço fino vivo).
2. **Biblioteca de formas-base** (§1): `espinho(spine, perfil)`, `gota`, `virgula`, `arco_C/S`,
   `lingua_chama`; cada uma = espinha Catmull-Rom (3–6 pts) + perfil de largura assimétrico.
3. **Núcleo do ki:** 3–4 keyframes de forma (não só tamanho) feitos com essas funções; in-betweens por
   morph com correspondência (§1b, reamostrar+alinhar ou interpolar espinhas), animado em 2s, boil nos
   pontos de controle, 1 quadro de antecipação (contração) antes do estouro.
4. **Arcos de choque:** cada arco = espinha em C com taper forte (pico a 0.2), nascendo grosso e
   afinando/quebrando em 2–3 segmentos com o tempo; ângulo e curvatura mudam por desenho; nunca
   círculo concêntrico perfeito.
5. **Debris:** §2 com facetas de 2–3 tons por luz fixa, tamanhos power-law, balística com ease-out,
   smear de 1 quadro na saída, rotação por troca de faceta + contorno que respira.
6. **Fumaça/estouro:** puffs smooth-min com 2 bandas de luz + sombra própria deslocada, encolhimento
   linear + erosão Worley no fim (§3a).
7. **Validação automática** (§5) no gerador: reprovar se IoU-residual >0.97 por 3+ quadros, solidity
   fora da faixa, sem power-law, debris de 1 tom, spacing constante. Depois, vídeo para o dono julgar.
8. **Depois (opcional):** EbSynth/Ezsynth para textura de traço a partir de 2–3 cels de referência,
   ciente da patente PatchMatch; compilar CPU-only localmente.
Limite honesto: as técnicas acima tiram o "procedural/clip-art" mensurável; se o dono continuar achando
feio com as métricas boas, o bloqueio é de gosto e precisa de um alvo visual dele (quadro de referência),
não de outro modelo ou de outra técnica [O].
