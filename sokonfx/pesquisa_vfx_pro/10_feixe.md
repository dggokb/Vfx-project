# 10 — Feixe / onda de ki / rastro de projétil: como o profissional desenha e anima, e como fazer por código

Legenda: **[S]** = está na fonte citada (ou testado aqui); **[O]** = opinião/inferência minha, a partir das fontes e
de observação de anime. Onde não achei fonte escrita, digo.

Problema dos juízes: o feixe perto e no impacto lê como "retângulo chapado / barra de gradiente / linha reta fina que
quase não muda entre desenhos". As fontes explicam por quê: largura constante, bordas paralelas, degradê liso, núcleo
centrado e igual, e o mesmo desenho repetido são exatamente as coisas que o efeitista é treinado a evitar.

Aviso honesto sobre as fontes: **não existe** (ou não achei aberto na web) um texto japonês de 作画 que explique a
ビーム passo a passo. O que existe e foi usado: Gilland (Elemental Magic vol. I, texto integral no archive.org),
a palestra de 橋本敬史 na CEDEC 2011, a análise do Hashimoto em Gundam Unicorn, os slides da OLM Digital (ToonFX),
tutoriais de efeito 2D quadro a quadro (Clip Studio) e várias quebras de feixe "anime" em tempo real (Unity, Unreal,
Godot, Blender). Os números de ASW (DBFZ/GG Strive) e de GBVS sobre feixe **não** foram publicados: o PDF do Motomura
(GDC 2015) estava fora do ar e as entrevistas não falam de feixe.

---

## 1. FORMA do feixe

### 1.1 Silhueta
- **Sem simetria perfeita, sem paralelismo, sem formas gêmeas** ("twinning"). É a regra número um de design de efeito
  em Gilland, repetida para magia: "Watch out for the tendency to create repetitive or twinning shapes. Always avoid
  perfect symmetry... Keep your silhouettes dynamic... always think of the core energy underlying your designs."
  [S] Gilland vol. I, cap. Magic, p. 231 — https://archive.org/details/elementalmagicar0000gill .
  Ele também manda "avoid parallelism" e evitar silhueta "buzz-saw" (dente de serra regular) [S] mesmo livro, p. 179 e
  cap. de props. → Um feixe de bordas paralelas é, por definição, o erro.
- **Grande, médio e pequeno**: variar o tamanho dos lóbulos da borda em três escalas, nunca lóbulos iguais
  [S] Gilland vol. I p. 179 (fogo, mesmo princípio).
- **A silhueta é o que se move**: "所詮、アニメーションはセルだ…輪郭をちゃんと考えて、要するにシルエットで動くものにしないといけない"
  e "火や煙、スパークなども画面に対する面積での上下、幅の振幅、シルエットの大きな変化などを結構考えます"
  [S] 橋本敬史, CEDEC 2011 — https://www.gigazine.net/news/20111019_anime_effect_cedec2011/ .
  → No feixe: o que tem que mudar de desenho para desenho é a **área na tela, a amplitude da largura e a silhueta**,
  não só a cor.
- **Largura ao longo do comprimento**: no tutorial de laser do Clip Studio a largura é ajustada por ponto de controle,
  mais grossa do lado do canhão [S] https://tips.clip-studio.com/en-us/articles/2606 . Nas versões 3D "anime" o
  cilindro é modelado com uma curva de rampa de raio (Curve Ramp) e ruído na malha [S]
  https://80.lv/articles/using-unreal-engine-to-make-an-anime-inspired-stylized-fire-beam-vfx .
- **Cabeça/frente**: na quebra do Godot há uma camada própria de "cap" (calota) cujas bordas se dissolvem em estouro
  de energia [S] https://d34kmbgkaszffl.cloudfront.net/blog/breaking-down-a-stylized-energy-beam-vfx ; no feixe do
  Unity a frente é mantida "sempre sólida" por máscara, enquanto o resto é erodido [S]
  https://realtimevfx.com/t/breakdown-stylized-energy-beam/21866 . Que a cabeça da かめはめ波 é um bulbo maior que o
  corpo, com uma "garganta" mais fina atrás, é observação de anime, **sem fonte escrita** [O].
- **Perfil proposto** (para o código) [O]: raiz pinçada na mão (0,5–0,6× da largura), corpo engrossando levemente para
  frente (+10–20%), garganta 15–20% mais fina logo atrás da cabeça, cabeça 1,4–1,8× o corpo, frente fechando em ogiva
  (não reta, não semicírculo perfeito).

### 1.2 Estrutura interna
- **Núcleo branco, casca colorida**: "the core is usually white, or close to it"; "the shell is usually where the color
  comes in" [S] Chris Kearford, https://blenderartists.org/t/anime-style-beam-attack-fx-tutorial/1172123 .
- **Núcleo não é uma linha reta**: "usually just an irregular wave traveling forward"; deslocar as bordas do núcleo e
  **abrir buracos irregulares** com máscara para ele parecer instável; o núcleo tem "a strong center with a drop off
  and tearing as it dissipates into the colored shell" [S] mesma fonte.
- **Núcleo sólido dentro da casca rasgada**: duplicar a malha e baixar o alpha clip na cópia interna, para ela ficar
  mais cheia [S] https://realtimevfx.com/t/breakdown-stylized-energy-beam/21866 .
- **Camadas típicas**: núcleo + casca/contorno secundário + espirais + impacto + partículas [S] Godot (link acima) e
  Unreal (link acima: "secondary beam used as the outline"). Harry Alisavakis usa 3 cilindros: preto, azul vivo,
  laranja vivo, com uma textura "rasgada" na camada de fora [S]
  https://80.lv/articles/crafting-a-kamehameha-like-vfx-001agt/ .
- **Cor em faixas, não degradê**: a rampa do Godot é base→meio em intensidade 0–0,5 e meio→núcleo em 0,45–1,0, com
  canais em potências diferentes (R linear, G^1,5, B^2,5), o que empurra o centro para branco e a borda para cor
  saturada [S] Godot. A versão Alisavakis do "portal" de origem usa **posterização / color banding** [S] 80.lv. Para
  cel: quantizar em 3–4 tons com borda dura [O].
- **Espirais / anéis**: tiras em espiral calculadas da UV ("spiral_count", "spiral_slant", rolando no tempo), deformadas
  pelo mesmo ruído para "dobrar e quebrar" enquanto rolam [S] Godot; tiras de malha com "fill" que revela ao longo do
  comprimento [S] Alisavakis. Gilland: o vórtice em espiral é uma dinâmica comum de efeitos mágicos [S] vol. I p. 234.
- **Riscos (streaks) e partículas ao longo do corpo**: no Unity, uma malha extra de partículas corre pelo lado do feixe
  com o mesmo material [S] realtimevfx 21866.

### 1.3 Tratamento da borda
- Cel duro: "maybe you like the jagged look for your beam" [S] blenderartists. Hashimoto: "火の描き方が違ったり"
  — a mesma coisa pode ter borda de fogo ou limpa, é escolha de estilo [S] GIGAZINE.
- Borda feita por **erosão de ruído rolando**: textura rolando + alpha clip [S] realtimevfx 21866; ruído principal
  rolando menos ruído de dissolução rolando, com máscara invertida para a erosão correr da esquerda para a direita [S]
  80.lv fire beam. Fórmula clara (Godot/GDQuest): `alpha = noise*mask - erosion; alpha = smoothstep(0, edge_softness,
  alpha)` com `edge_softness = 0.1`, `time_scale = 3.0` [S] https://godotshaders.com/shader/stylized-fire-3d/ .
  Para cel, trocar o smoothstep por limiar duro (binarizar) [O].
- Contorno de cor: o laser do Clip Studio recebe "Border Effect" espessura 2 para destacar [S] clip-studio 2606.

---

## 2. ANIMAÇÃO por desenho

### 2.1 O que muda a cada desenho
- **A silhueta e a área**, não só a cor (橋本, acima). Hashimoto ainda alterna **densidade**: "このコマでは4分の1大きい破片が
  あって、画面に対する密度が多かったら、次はそれをなくして、密度を下げる" [S] GIGAZINE → num feixe: desenho A largo e
  cheio de riscos, desenho B mais fino e limpo, alternando, em vez de 12 desenhos parecidos [O].
- **Onda que viaja para frente** no núcleo [S] blenderartists; textura/ruído rolando no sentido do disparo [S] todas as
  quebras 3D.
- **Pulso de largura**: Alisavakis anima a escala do feixe para cima e para baixo ("throb") e a luz acompanha o tamanho
  [S] 80.lv. Amplitude não publicada; proposta: ±8–15% por desenho, aleatório, mais um pulso lento de 3–4 desenhos [O].
- **Ferver (boil)**: cada desenho é redesenhado, e o desencontro entre traços é o que dá vida; quanto mais exato o
  decalque, menos movimento [S] https://www.premiumbeat.com/blog/how-to-create-line-boil-animations . No código:
  semente de ruído nova a cada desenho para o detalhe pequeno, componente grande coerente (viajando) [O].
- **Sem ciclo curto visível**: Hashimoto evita ciclo e desenha cada explosão única [S]
  https://fullfrontal.moe/sakuga-expresso-gundam-unicorn-takashi-hashimoto/ . Quando há ciclo, fogo usa 6–8 desenhos e
  repetição de 16 [S] GIGAZINE ("炎で言えば6枚から8枚、ループがあると16枚とかのリピート").
- **Tempo na tela**: o que está à frente em 1s, o fundo em 2s; dois elementos em 2s **defasados** para sempre ter algo
  se mexendo [S] fullfrontal (Gundam Unicorn). Ação de anime padrão é 2s (12 desenhos/s) [S]
  https://jbsiraudin.github.io/blog/demon-slayer-visual-grammar . Hashimoto também varia a exposição: "1が2コマで2が3コマ"
  [S] GIGAZINE.
  → Em 60 ticks: "em 2s" de anime = 1 desenho a cada **5 ticks**; "em 1s" = a cada 2–3 ticks. Se hoje o desenho muda a
  cada 2 ticks mas muda pouco, o problema não é a cadência, é a **diferença entre desenhos** pequena demais [O].
  Proposta: cabeça/contato a cada 2–3 ticks, corpo a cada 4–5 ticks, faixas de cor defasadas entre si [O].
- **Esboço torto → reto**: no tutorial quadro a quadro, o primeiro desenho são "squiggly line-like shapes" e no desenho
  seguinte vêm as retas no lugar delas, a 12 fps [S] https://tips.clip-studio.com/en-us/articles/5197 . → O disparo não
  nasce como reta perfeita; nasce torto e se endireita [O].

### 2.2 Ritmo de entrada (ため/ツメ)
- "ビッ"と出るもの vs "ブブブ"とためてから"ビュッ"; "ギュッ、ドカーン" — carregar e soltar de uma vez [S] GIGAZINE.
- Gilland/Gagné: o estouro inicial é "extremely sudden, only 3 to 6 frames", forma em 3–6 e depois assenta e expande
  **muito devagar** [S] Gilland vol. I p. 214–215. Esfera de carga cresce a 120%, encolhe a 0 e volta a 100% no disparo
  [S] Alisavakis 80.lv. Fases: acúmulo → pico (solta "instantly") → segunda fase com mais elementos → fim [S] 80.lv fire
  beam.

### 2.3 Cabeça no contato e passagem para o impacto
- Na quebra do Godot, o impacto é uma camada separada: anéis que expandem, deformados por ruído para não ficarem
  círculos perfeitos, mais faíscas no ponto de impacto [S] Godot.
- Disney (Brother Bear, Gilland): quando o feixe bate no chão, os respingos que explodem para fora são **desenhados à
  mão**, separados do feixe [S] Gilland vol. I p. 233.
- Quadros de flash: Gagné alterna quadros "off-white" e vermelho vivo para estroboscopar o impacto, cinco quadros
  alternados, e depois as bordas tremem e perdem intensidade por ~8 quadros [S] Gilland vol. I p. 216. Hashimoto:
  "パカパカ" funciona com poucos desenhos, mas cuidado com fotossensibilidade [S] GIGAZINE.
- Impact frame de alto contraste inserido no golpe [S] demon-slayer-visual-grammar; Broly usa impact frames em feixes
  [S] https://comicbook.com/2019/02/01/dragon-ball-super-broly-impact-frames-sizzle-reel .
- Como a cabeça se comporta (achata contra o alvo e abre em leque) — observação, **sem fonte escrita** [O]. Receita
  proposta: no desenho do contato a cabeça vira um disco achatado 1,5–2× mais largo, com 3–6 línguas abrindo para os
  lados e para trás; o corpo continua alimentando por mais 2–4 desenhos; o burst começa no mesmo desenho [O].

### 2.4 Como o feixe TERMINA
- Unreal (anime fire beam): o feixe central dura até o fim e dissipa; o feixe secundário (o de fora) **encolhe rápido**
  para mostrar que a energia "can't be maintained for long" [S] 80.lv fire beam.
- Pontas do feixe somem por máscara de vértice (início e fim) [S] realtimevfx 21866; o núcleo apaga perto das pontas
  da malha [S] Godot.
- Quadro a quadro: o fim de uma explosão é quebrar a forma em pedaços menores até sumir [S] clip-studio 5197.
- Pedaço que se solta: pinçar e torcer, e **inverter o arco** do pedaço de um desenho para o outro; não deixar o pedaço
  muito tempo nem encolher previsivelmente para o centro; vida de "three or four drawings" [S] Gilland vol. I p. 179–180.
- OLM: binarizar e depois **remover regiões pequenas** ("Reduce Details") e posterizar o tempo (コマ落ち) para
  parecer desenhado [S] https://speakerdeck.com/olmdrd/matsuri2020-toonfx .
- Receita proposta [O]: (1) a cauda solta da mão e corre para a cabeça com aceleração; (2) a casca de fora encolhe em
  2–3 desenhos, o núcleo fica; (3) o corpo racha em 3–6 segmentos desiguais (grande/médio/pequeno), cada um vive 3–4
  desenhos com arco invertido; (4) restos viram faísca/partícula; nunca "afinar até virar linha de 1 px".

---

## 3. Números concretos que existem

| Item | Valor | Fonte |
|---|---|---|
| Ciclo de fogo | 6–8 desenhos; repetição de 16 | 橋本, GIGAZINE [S] |
| Exposição variável | um desenho em 2 quadros, o próximo em 3 | 橋本, GIGAZINE [S] |
| Primeiro plano / fundo | 1s / 2s, dois fundos em 2s defasados | fullfrontal, Gundam Unicorn [S] |
| Estouro inicial | 3–6 quadros súbitos, forma em 3–6, depois lento | Gilland p. 214 [S] |
| Flash | 5 quadros alternando branco/vermelho, ~8 de tremor | Gilland p. 216 [S] |
| Pedaço que se solta | vive 3–4 desenhos | Gilland p. 180 [S] |
| Carga | 120% → 0 → 100% no disparo | Alisavakis [S] |
| Rampa de cor | base→meio em 0–0,5; meio→núcleo em 0,45–1 | Godot [S] |
| Erosão | `edge_softness 0.1`, `time_scale 3.0` | GDQuest/Godot shaders [S] |
| Tutorial 2D | 12 fps | clip-studio 5197 [S] |
| Pulso de largura | ±8–15%/desenho + pulso lento | [O] |
| Bordas | ruído 6–12% da largura, lóbulos 0,3–0,6× a largura | [O] |
| Riscos | 3–6, comprimento 10–35% do feixe, deslizam 5–12% por desenho | [O] |
| Cabeça | 1,4–1,8× o corpo, garganta −15–20% | [O] |

---

## 4. Como fazer por código (polígonos, numpy + OpenCV)

Referência rodável (testada aqui, gera folha de 12 desenhos):
`/tmp/claude-0/-home-user/f9947400-06fd-547d-ab13-3f3ac1f6a27d/scratchpad/pesquisa2/dl10/feixe_receita.py`
(`python3 -I feixe_receita.py saida.png`). Ela mostra a receita; não é arte final.

### 4.1 Espinha + perfil de largura w(s,t)
```python
s = linspace(0, 1, N)                       # 0 = mão, 1 = frente
w = W0 * raiz(s) * corpo(s) * bulbo(s, cab) * garganta(s, cab) * fecha(s, cab)
w *= 1 + 0.12 * rng.uniform(-1, 1)          # pulso por desenho
w *= clip((s - cauda(t)) / 0.05, 0, 1)      # cauda que solta e corre no fim
```
Espinha não precisa ser reta: somar um deslocamento lateral lento (meia onda de seno, amplitude 2–5% do
comprimento) que muda devagar dá o "arco" do Clip Studio (parábola) [S clip-studio 2606, O na escolha].

### 4.2 Bordas fervendo, independentes, com onda viajando
```python
onda = 0.10 * sin(2*pi*(s/lam - v*t))       # coerente: viaja para frente (lam ~0.15-0.25)
for faixa, esc, amp in [(borda,1.0,.10),(meio,.78,.12),(claro,.5,.16),(nucleo,.24,.22)]:
    sup = w*esc*(1 + amp*ruido1d(rng) + onda)   # rng novo POR DESENHO = boil
    inf = w*esc*(1 + amp*ruido1d(rng) - onda)   # outro ruído: borda de cima != de baixo
    fillPoly(img, poly(xs, yc + desloc_nucleo, sup, inf), cor[faixa], LINE_8)  # sem AA = cel
```
Pontos: cada faixa com ruído próprio (as faixas não ficam concêntricas); núcleo fora do centro e com buracos
[S blenderartists]; amplitude maior nas faixas internas (elas "rasgam" mais) [O].

### 4.3 Riscos que deslizam (streaks)
```python
for k in range(5):                           # posição base fixa -> o risco persiste e anda
    sc = (base[k] + i*0.09) % 1.0            # avança 9% do comprimento por desenho
    lente = poly(xs(sc..sc+comp), yc + off[k]*w, esp*sin(pi*u), esp*sin(pi*u))  # afina nas 2 pontas
riscos &= mascara_corpo                      # recorta pelo corpo
```
Equivalente em polígono da "textura rolando" [S realtimevfx/Godot]. Tamanhos diferentes (grande/médio/pequeno)
[S Gilland]. Velocidade dos riscos maior que a da onda de borda, para ler "fluxo" [O].

### 4.4 Espirais / anéis
Arcos de elipse em torno da espinha, centro em `s_k(t) = s0 + v*t`, metade da frente desenhada por cima do corpo e a de
trás por baixo; a fórmula do Godot (`fract(uv.y*count + uv.x*slant - t*speed)`) vira: para cada x ao longo do corpo,
fase = `x*count/L - t*speed`; onde `fract(fase)` está perto de 0,5 desenha-se uma tira inclinada, distorcida pelo mesmo
ruído das bordas [S Godot; tradução O].

### 4.5 Erosão / dissolução por limiar (fim e borda rasgada)
```python
campo = ruido2d(x - v*t, y)                  # ruído rolando no sentido do disparo
corta = (campo * mascara_ponta - e(t)) < 0   # e(t) sobe 0 -> 1 no fim (ease-in)
restante = corpo & ~corta                    # binário duro = cel
n, lab, st, _ = cv2.connectedComponentsWithStats(restante)
remover ilhas com área < A_min               # "Reduce Details" da OLM
```
[S Godot/GDQuest, 80.lv fire beam, OLM 2020]. Mantenha a frente sólida (máscara = 1 perto da cabeça) até o contato
[S realtimevfx 21866].

### 4.6 Quebra em segmentos
Cortar o corpo em 3–6 intervalos de s com comprimentos desiguais; cada segmento vira polígono próprio que: afina,
desliza um pouco para frente, gira levemente, inverte a curvatura de um desenho para o outro e some em 3–4 desenhos
[S Gilland p. 179–180; O na implementação].

### 4.7 Cor
Quantizar intensidade em 3–4 faixas (borda escura saturada → meio → claro → branco). Nada de degradê contínuo dentro da
forma; o brilho suave vem por fora, em composição (glow/bloom), como o 透過光/撮影 [S]
https://animationobsessive.substack.com/p/dangerous-light : vidro de luz de borda dura + segunda passada desfocada; o
centro branco e a cor mudando para fora.

### 4.8 Tempo
Calcular em ticks de 60, mas **trocar de desenho** em 2–3 ticks (cabeça/contato) e 4–5 ticks (corpo), com faixas
defasadas; entre trocas o desenho fica **parado** (posterização de tempo, como a OLM faz) [S OLM 2020; O nos valores].

---

## 5. Checklist amador × profissional

| Amador (o que os juízes estão vendo) | Profissional |
|---|---|
| Bordas paralelas, largura constante | Largura varia: raiz pinçada, corpo, garganta, cabeça maior [S Gilland: sem paralelismo] |
| Bordas de cima e de baixo espelhadas | Bordas independentes, sem simetria [S Gilland] |
| Degradê liso (barra de gradiente) | 3–4 faixas cel duras; brilho só na composição [S Godot banding, Dangerous Light] |
| Núcleo reto e centrado | Núcleo ondulado, fora do centro, com rasgos/buracos [S blenderartists] |
| Mesmo desenho com ruído fino | Silhueta, área e largura mudam de verdade a cada desenho; densidade alterna [S 橋本] |
| Detalhe parado dentro do corpo | Riscos/espirais deslizando no sentido do disparo [S todas as quebras] |
| Frente reta ou semicírculo | Cabeça sólida e maior, ogiva irregular [S realtimevfx frente sólida; O bulbo] |
| Fim = afina até virar linha | Casca encolhe rápido, núcleo dura, corpo racha em pedaços de vida curta [S 80.lv, Gilland] |
| Ciclo curto que se nota | Desenhos únicos ou ciclo longo (6–8, repetir 16) [S 橋本, fullfrontal] |
| Tudo na mesma cadência | Frente em 1s, fundo em 2s, camadas defasadas [S fullfrontal] |
| Entrada linear | Carga → solta de uma vez (3–6 quadros) → assenta devagar [S Gilland, 橋本] |
| Impacto = mesmo feixe parado no alvo | Cabeça achata, burst separado, quadro de flash/impact frame [S Gilland, demon slayer] |

---

## Fontes
- Gilland, *Elemental Magic* vol. I (texto integral): https://archive.org/details/elementalmagicar0000gill
- 橋本敬史, CEDEC 2011: https://www.gigazine.net/news/20111019_anime_effect_cedec2011/
- Hashimoto em Gundam Unicorn: https://fullfrontal.moe/sakuga-expresso-gundam-unicorn-takashi-hashimoto/
- OLM ToonFX 2020: https://speakerdeck.com/olmdrd/matsuri2020-toonfx ; 2024: https://speakerdeck.com/olmdrd/matsuri2024-toonfx
- Feixe estilizado (Godot): https://d34kmbgkaszffl.cloudfront.net/blog/breaking-down-a-stylized-energy-beam-vfx
- Feixe estilizado (Unity): https://realtimevfx.com/t/breakdown-stylized-energy-beam/21866
- Feixe anime de fogo (Unreal): https://80.lv/articles/using-unreal-engine-to-make-an-anime-inspired-stylized-fire-beam-vfx
- Laser anime / Kamehameha (Alisavakis): https://80.lv/articles/crafting-a-kamehameha-like-vfx-001agt/
- Feixe anime (Blender): https://blenderartists.org/t/anime-style-beam-attack-fx-tutorial/1172123
- Feixe que estica sem esticar textura: https://realtimevfx.com/t/how-are-extending-bolt-beam-effects-made/11834
- Erosão (shader): https://godotshaders.com/shader/stylized-fire-3d/
- Efeito 2D quadro a quadro (feixe): https://tips.clip-studio.com/en-us/articles/5197
- Laser com profundidade: https://tips.clip-studio.com/en-us/articles/2606
- Line boil: https://www.premiumbeat.com/blog/how-to-create-line-boil-animations
- Luz de anime / 透過光: https://animationobsessive.substack.com/p/dangerous-light
- Gramática visual de Demon Slayer (2s, impact frames): https://jbsiraudin.github.io/blog/demon-slayer-visual-grammar
- Impact frames em Broly: https://comicbook.com/2019/02/01/dragon-ball-super-broly-impact-frames-sizzle-reel
- GG Strive (flipbook desenhado, especulação de fórum): https://realtimevfx.com/t/please-help-me-reverse-engineer-this-effect-from-guilty-gear-strive/30609
- Tag "beams" do Sakugabooru: https://www.sakugabooru.com/wiki/show?title=beams
