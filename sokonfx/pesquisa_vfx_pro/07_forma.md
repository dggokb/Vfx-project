# 07 — FORMA dos efeitos: como o efeitista japonês desenha o desenho (não a cor)

Foco: por que nossos destroços parecem "blocos de papel recortado", os arcos parecem "colados e duros" e o
núcleo parece parado. Ficou de fora o que já temos (Kanada genérico, 3-3-3, cel de 2 tons, fumaça que
erode, cacos que encolhem). [S] = tem fonte. [O] = inferência minha, a testar no olho do dono.

Fontes principais (abreviadas no texto):
- **EM1** = Gilland, *Elemental Magic* vol. 1 (texto integral no archive.org): https://archive.org/details/elemental-magic
- **EM2** = Gilland, *Elemental Magic* vol. 2: https://archive.org/details/elemental-magic-volume-ii
- **OZ** = 小澤和則 (diretor de efeitos de *Sakamoto Days*), série 『アニメーションのエフェクト作画テクニック』, Genkosha.
  Destroços: https://genkosha.pictures/movie/19091928123 · fumaça: https://genkosha.pictures/movie/19091928111 ·
  explosão deformada: https://genkosha.pictures/movie/19091928091
- **HS** = 橋本敬史 (Hashimoto Takashi), palestra na CEDEC 2011 e entrevistas:
  https://www.4gamer.net/games/131/G013104/20110906084/ · https://www.famitsu.com/news/201109/06049730.html ·
  https://gigazine.net/gsc_news/en/20111019_anime_effect_cedec2011 · http://www.style.fm/as/01_talk/hashimoto_t06.shtml ·
  http://www.style.fm/as/01_talk/hashimoto_t08.shtml · https://posfie.com/@uruoisan/p/9HL03wE
- **IU** = 爆発の描き方 (4 fases), ichi-up: https://ichi-up.net/2018/023
- **AT** = animetudes (Takashi Nakamura, Masuo, Ohira): https://animetudes.com/2021/05/30/takashi-nakamura-spotlight/ ·
  https://animetudes.com/2021/04/25/artist-spotlight-shoichi-masuo/ · https://animetudes.com/2021/06/06/artist-spotlight-shinya-ohira/

---

## A. Destroços, pedras e cacos

1. **[S] Cada caco: nenhum par de lados paralelos e nada simétrico. O conjunto também: silhueta do grupo
   assimétrica e "variação enorme de tamanhos e formas".** (EM1, p.57, desenho de gelo/pedra/porcelana
   quebrando.) Código: polígono de 4 a 7 vértices com ângulos internos sorteados e nenhuma aresta com
   menos de ~10° de diferença de direção em relação à oposta. Retângulo, losango e triângulo isósceles ficam proibidos.
2. **[S] Grande, médio e pequeno, sem "gêmeos" e sem "serra".** Os cacos não podem ter tamanho nem espaçamento
   regulares e não podem se tocar tangentes. (EM1 p.33-34 e p.273: "employ big, medium and small chunks with
   varied timings, avoid twinning, avoid buzz-saw".) [O] Uma distribuição que funciona: 1 a 2 grandes
   (cerca de 25% do raio do impacto), 3 a 5 médios (cerca de 10%) e 10 a 20 pequenos (2 a 5%), com tamanho por lei de potência e não uniforme.
3. **[S] O tamanho decide a trajetória:** os **grandes voam pouco e seguem a linha de ação do golpe (動線)**. Os
   **pequenos voam longe, em posições aleatórias, girando ("くるくる回す")**. (OZ; IU: "大きな破片はあまり遠くに
   飛ばさず、小さいものは逆に遠くまで".)
4. **[S] Os grandes ficam mais tempo no ar e giram mais devagar. Os pequenos giram rápido.** (EM1 p.273.)
5. **[S] O giro de cada caco vai sempre no mesmo sentido** ("きちんと一定方向に回転", OZ). Nada de girar e
   voltar.
6. **[S] "Os que escaparam": sempre há 1 a 3 pedaços que vão MUITO mais longe que o resto.** (EM2 p.255.) [O] Use
   1,8 a 2,5 vezes o alcance médio, saindo para um lado só, o que também quebra a simetria.
7. **[S] O anel inicial:** no impacto forma-se depressa um anel de destroços **com poucos pedaços sobrepostos**.
   Depois entram de 50 a 80 tempos defasados entre os pedaços. (EM1 p.275-276.) Começa rápido e termina lento:
   "破壊が始まった瞬間は早く、崩壊したあとはゆっくり放射状に" (OZ).
8. **[S] O caco tem ESPESSURA.** "Vidro: dê espessura e ponha brilho na FACE LATERAL. Metal: não esqueça a
   espessura" (OZ). É aqui que está o "recorte de papel": um polígono chapado não tem face lateral. [O] Código:
   o caco é um **sólido convexo 3D de 6 a 8 vértices** (cubo ou cunha irregular, como o "yutapon cube"), girado em 3D a
   cada quadro e projetado. Cada face é pintada pelo normal·luz em **2 tons (face de luz e face de sombra)**, com
   **1 aresta de brilho** entre elas. Mostre 2 ou 3 faces por quadro. Não gire um sprite 2D chapado: o giro no plano
   não revela faces novas e denuncia o procedural.
9. **[S] O "cubo" de Nakamura Yutaka nasceu porque "o cubo é mais fácil de desenhar"** (atwiki sakuga, via
   busca). Os cacos de Nakamura Takashi são **triangulares, irregulares e únicos, nunca reaproveitados**, e se movem
   numa cadência mista **"1s, 2s, 3s e às vezes 4s"** (AT/Nakamura). Os cacos podem andar no quadro alternado ao do corpo
   principal ("o Ohmu num quadro, os destroços no outro").
10. **[S] Destroços em 2s, sem intervalação** ("破片は全部2コマ打ち…中割りは入れていません", OZ). Cada desenho é um
    desenho novo e não um tween suave.
11. **[S] O material define o caco:** gelo e vidro dão lascas pontudas e muito angulosas que voam longe. Tijolo esfarela, parte
    vira pó e quica pouco. Bola de neve vira grãos que param de vez (EM1 p.283). Para energia azul [O]: caco de
    "cristal de ki" é cunha alongada (proporção de 2:1 a 3:1), e não bloco.
12. **[S] Em close, os destroços saem do quadro em 4 a 5 quadros, e no 5º precisa nascer destroço novo no centro**, senão
    "o olho não tem onde se segurar" (EM1 p.277, *Mulan*).
13. **[S] Variação barata:** de 3 padrões espelhados saem 6. "Flocos" desenhados ficam guardados e são espalhados na explosão
    (HS). Se o furo, o caco e a fumaça forem iguais toda vez, "o efeito esfria" (HS).

## B. Clarão de impacto, faísca e onda de choque

14. **[S] Os primeiros quadros de toda explosão são iguais, seja qual for o material:** só se vê a direção e a força,
    em formas de "explosão" puras. Só depois o material aparece (EM2 p.248-251). Logo, o núcleo do impacto deve
    **mudar de família de forma**: começa espinhoso e direcional e só depois arredonda ou vira fumaça.
15. **[S] As 4 fases da forma (IU):** ① **起こり, só espinhos** ("フォルムは非常にトゲトゲ"). ② **expansão: a mesma
    silhueta MISTURA pontas quentes ainda espinhosas e partes que perderam força e arredondaram**, que é "o ponto alto do
    desenho" (como vários balões inflando juntos). ③ clímax redondo, "algodão-doce". ④ **fim: abre FUROS por dentro
    e esfarela em grãos**. Não suma de uma vez, deixe um resto (余韻).
16. **[S] Silhueta assimétrica, nunca "boneco de neve".** A energia real sai igual em todas as direções, mas o
    desenho quebra isso de propósito e defasa os tempos (EM1 p.53).
17. **[S] Comprimento da ponta = força; densidade = peso; ângulo de abertura agudo como agulha = golpe cortante,
    aberto como prato = golpe largo** (鳶嶋工房, http://tonbi.jp/Comic/Essay/006/). Desenhar o choque ATRÁS
    do alvo mostra que atravessou (https://tatelab.sorajima.jp/textbook/EBUj1MUt).
18. **[S] Pontas de tamanhos desiguais**: "バラバラな方がそれっぽい" (https://www.klab.com/jp/blog/creative/2019/22398285.html).
    Altura dos vértices variada, mais **pontas internas e pontinhas finas** desenhadas por cima (via busca:
    shin00118.hatenablog.com). [O] Código: r(θ) com 5 a 9 pontas em ângulos NÃO uniformes, comprimento
    sorteado de distribuição de cauda longa (1 ou 2 pontas com 1,6 a 2 vezes a média) e **60 a 70% da massa no lado para onde o
    golpe empurra** (linha de ação). Cada ponta é um triângulo com base larga e ponta fina, e a curvatura muda ao longo da ponta.
19. **[S] Faíscas: as grandes você posiciona; as pequenas, aleatórias.** Misture faíscas que seguem uma curva de
    tempo com faíscas aleatórias, e alterne 2 padrões A/B ("パカパカ") (HS). **Intercale quadros isolados** entre as
    faíscas para elas lerem como faísca (HS/Famitsu).
20. **[S] Ritmo do clarão (Michel Gagné em EM1 p.215-216):** estouro em 3 a 6 quadros, forma em 3 a 6, depois expansão
    MUITO lenta. Pode haver 1 quadro de antecipação **sem luz central** antes do estouro. Quadros de flash alternando
    branco e cor por cerca de 5 quadros. Masuo põe **quadros inteiros brancos no início OU no fim** do impacto (AT/Masuo).
21. **[S] Retas contra curvas:** a reta só lê como reta ao lado de uma curva. Reta e canto vivo = força e direção
    (https://www.animatedspirit.com/straights-curves/). [O] No clarão, os raios devem ser retos e o corpo, curvo. Quando tudo é
    curvo e liso, sai "arco colado".
22. **[S] Crescente e corte: a ponta da frente é a mais grossa e a ponta de trás afina**, como bandeira ou biruta, e a
    curvatura segue o gesto de quem bate. Vive 1 a 2 quadros (https://jasontomlee.itch.io/slashfx/devlog/629732/tutorial-2-slash-shape-fundamentals).
    [O] É isso que tira o "duro e limpo" do nosso arco: (a) largura máxima a cerca de 1/3 da frente, afinando até 1 px
    atrás; (b) borda interna e externa com **centros diferentes** (a crescente não é anel cortado); (c) curvatura
    variável (espiral, não arco de círculo); (d) 1 ou 2 **quebras/lascas** no meio do arco ("ちぎれた感じ"
    dá violência: https://genkosha.pictures/movie/19091828034 pela busca); (e) forma nova a cada quadro, nunca
    a mesma crescente escalada.

## C. Energia/ki: o contorno "ferve"

23. **[S] Magia segue as MESMAS regras de forma:** nada de gêmeos, nada de simetria perfeita, silhueta dinâmica,
    **"brincar com espaço positivo e negativo"** e sempre pensar na energia do núcleo (EM1 p.231-232).
24. **[S] Buracos em vez de inchar:** o iniciante deixa o fogo (e a energia) crescer sem querer. O profissional mantém o volume
    **abrindo buracos no meio**, que se unem e soltam pedaços. Os buracos são **alongados na direção da força** (EM1
    p.178). Tira-se volume com espaço negativo, sem encolher a escala.
25. **[S] Pedaço que se solta: vive 3 a 4 desenhos, inverte o arco de um desenho para o outro e NÃO encolhe de
    forma previsível até um ponto central** (EM1 p.179). É o oposto do nosso "caco que encolhe linear".
26. **[S] Os detalhes internos (núcleo) seguem o tempo e a direção do corpo principal**: espirais e redemoinhos internos
    giram de forma coerente com a massa e não andam soltos (EM1 p.182).
27. **[S] Contagem de desenhos:** chama tem de 6 a 8 desenhos e, em loop, 16. Para tirar o "calculado", **embaralhe a ordem, vire o
    cel do avesso ou de cabeça para baixo** (HS). O raio do Masuo cicla **4 a 5 desenhos em ritmo irregular**, e não 2 ou 3 em
    repetição (AT). Em Ohira, "cada pequeno elemento dá lugar a uma forma NOVA" (AT).
28. **[S] Gancho e C contra "pasta de dente":** comece por um S (direção), corte formas em C na borda e use **gancho** onde
    o C encontra a massa, para fazer uma ponta viva. Ganchos e Cs de tamanhos variados (https://www.vfxapprentice.com/blog/how-to-draw-stylized-fire-flames).
29. **[S] Pó mágico: só ~10% dos pontos precisam continuar de um desenho para o outro; o resto pode ser aleatório**,
    desde que siga a estrutura (EM1 p.243). [O] Isso vale para as fagulhas em volta da bola de ki.
30. **[S] Explosão "deformada" (estilo robô dos anos 80): silhueta primeiro, "派手に丸く広がる", com luz redonda girando
    (ぐるぐる回す) e linhas retas e curvas combinadas, como raio** (OZ, explosão deformada).

## D. Fumaça e poeira

31. **[S] Nada de "saco de bolinhas de gude":** varie as bolhas. **As grandes engolem as pequenas** ao rolar (EM1 p.206).
32. **[S] Tom de sombra NÃO acompanha o contorno em largura constante:** a sombra varia muito de largura e descreve o
    volume. Sombra paralela ao contorno achata (EM1 p.54). Vale também para nossos cacos e crescentes.
33. **[S] Linha de fumaça = "linhas trêmulas em volta de uma borda arredondada"; linha de fogo = linhas fluidas
    com pontas agudas** (EM1 p.207). São duas famílias de borda diferentes; não use a mesma para as duas.
34. **[S] Borda de vapor do Hashimoto:** começou com ~3 cantos por cm e **foi ficando mais serrilhada**, com
    **contorno escuro e miolo claro** (*Steamboy*). Em *Blood*, a borda era feita de **círculos de tamanhos variados**,
    o que já dá a sombra. Em *King of Thorn*, de **fragmentos grandes e pequenos**. Havia ~10 padrões de redemoinho
    pequeno encaixados na massa grande (HS/style.fm 06; 4Gamer). Círculo era desenhado como "quadrado amassado à
    mão" (HS/Gigazine).
35. **[S] Pluma assimétrica e sem paralelismo:** o defeito clássico da fumaça digital "enlatada" é ficar
    simétrica e paralela quando posta de pé (EM1 p.56). Belisque e alargue o contorno em pontos diferentes.
36. **[S] Fumaça de explosão:** primeiro tem as MESMAS formas direcionais da explosão e só depois vira cogumelo ou bolha
    (EM2 p.256). Puff de impacto: pequeno, **expande rápido em 1s** e depois **quebra com buracos crescendo do
    centro para fora**, dissipando em 2s (http://flashfx.blogspot.com/2008/12/2-smoke.html).
37. **[S] Linha interna colorida diferente da sombra dá densidade; se a cor for igual à da sombra, some** (OZ). Pilha
    típica: C fogo, D objeto, B fumaça e A névoa translúcida para dar profundidade (OZ).
38. **[S] Yoshinari dá volume e perspectiva com ESFERAS** (fumaça, explosão)
    (https://en.wikipedia.org/wiki/Yoh_Yoshinari). Hashimoto ensina a **decalcar fotos de fumaça e
    explosão**, porque desenhar de memória "vira repetição da mesma forma" (posfie/Hashimoto).

## E. O que separa feito à mão de procedural

39. **[S] A mão humana tende a repetir e a espelhar**, e o profissional precisa "caçar e destruir" as repetições. A
    forma-ícone ("nuvem pipoca", água em escamas) é o defeito clássico. Os gêmeos aparecem nas **formas secundárias**,
    mas não se pode largar a **silhueta primária** (EM1 p.33-34; Gilland via epdf, pela busca).
40. **[S] O fogo "fisicamente certo" parece calculado** (HS). Por isso ele embaralha cels e usa a régua de cabeça para baixo.
    Ponha de propósito um **"引っかかり" (um tropeço)**, um movimento diferente dentro de um fluxo uniforme, que prende o olho (HS).
41. **[S] Anime é mais rápido que a realidade:** fumaça que dura 3 s no live action dura ~1 s no anime (HS/Famitsu).
42. **[S] Teste de forma:** se "quadrados e círculos cinzas" ficam bons em movimento, a forma está certa. Depois, no respingo, a lâmina
    dá lugar a **espaço negativo se infiltrando** (Keyser, https://www.toonboom.com/jason-keyser-and-chris-graf-share-secrets-behind-2d-fxs-magic).
43. **[S] Misture formas duras e macias e evite "ruído procedural supérfluo"** (guia de VFX do LoL:
    https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips). **Afine na borracha a ponta cega de
    cada traço** (https://80.lv/articles/stylized-animated-2d-effects-tips-and-tricks).
44. **[S] Exagere:** o erro nº 1 do iniciante é "não empurrar longe o bastante" a física, a forma e a perspectiva (EM1 p.50).
45. **[S] Leitura em 2D é pela silhueta:** "輪郭を考えてシルエットで見せないといけない" (HS/Famitsu).

## F. Tabela: amador/procedural x profissional

| Elemento | Amador / procedural (o que os juízes viram) | Profissional |
|---|---|---|
| Caco | polígono chapado, lados paralelos, tamanho uniforme, girando no plano como sprite | sólido com espessura, 2 a 3 faces (luz/sombra + aresta de brilho), redesenhado a cada quadro, sem paralelos (EM1, OZ) |
| Distribuição | anel simétrico, distâncias iguais | grandes perto e na linha de ação, pequenos longe e aleatórios, 1 a 3 "que escaparam" (OZ, IU, EM2) |
| Giro | velocidade igual para todos, tween suave | grande lento, pequeno rápido, sentido fixo, em 2s sem intervalação, cadência mista de 1 a 4 (EM1, OZ, AT) |
| Núcleo do impacto | estrela ou círculo que só escala | muda de família: espinhos, depois espinho e redondo misturados, depois redondo, depois furos e grãos (IU, EM2) |
| Pontas | iguais e equidistantes, largura linear | comprimentos de cauda longa, ângulos irregulares, pontas internas, massa puxada para um lado (klab, tonbi, EM1) |
| Crescente | anel de círculo cortado, largura constante, igual a cada quadro | frente grossa e traseira fina, centros diferentes, curvatura variável, lascas, forma nova a cada quadro (slashfx, Genkosha) |
| Energia | contorno com ruído senoidal uniforme e escala pulsando | buracos alongados na direção da força, pedaços que soltam e vivem 3 a 4 desenhos, ciclo irregular de 4 a 8 desenhos (EM1, HS, AT) |
| Some | encolhe até o centro e some | abre buracos, esfarela, deixa resto (余韻) (IU, EM1) |
| Sombra | faixa paralela ao contorno | largura variável que descreve o volume (EM1) |
| Fumaça | bolhas iguais, pluma simétrica | grande engole pequena, borda de círculos ou fragmentos de vários tamanhos, contorno escuro e miolo claro (EM1, HS) |

## G. Receitas para código (tudo [O], tirado das regras acima)

- **Caco:** gere um sólido convexo (6 a 8 vértices perturbados de um cubo ou cunha, eixo maior 1,3 a 3 vezes o menor). Para cada quadro, aplique a
  rotação 3D (ω ∝ 1/tamanho, eixo fixo por caco), projete, ordene as faces e pinte com 2 tons pela luz fixa. Ponha 1 linha clara na
  aresta entre a face de luz e a de sombra. Rode em 2s. O contorno fica sem paralelos por construção.
- **Burst:** monte o polígono r(θ) por camadas grande, médio e pequeno (amplitude 1 : 0,4 : 0,15), ângulos com jitter de ±40% do
  passo, viés direcional de 60 a 70%. Desenhe um polígono novo a cada 2 quadros, sem escalar o anterior. Nas fases 2 e 3, arredonde só
  as pontas "frias" (as do lado oposto ao golpe primeiro). Na fase 4, subtraia elipses alongadas na direção radial.
- **Crescente:** use duas curvas de Bézier com centros e raios diferentes, largura w(t) = pico em t≈0,3 e zero em t=1,
  e 1 ou 2 entalhes (gaps) com posição sorteada por quadro.
- **Teste de "papel recortado":** se o caco girando não mostra nenhuma face nova em 4 quadros, ou se duas arestas do mesmo
  caco têm menos de 10° de diferença de direção, rejeite.
