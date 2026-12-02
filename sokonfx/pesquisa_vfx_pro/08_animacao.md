# 08 — Como efeito 2D de anime e faísca de luta são ANIMADOS (timing, spacing, holds, forma)

Legenda: **[S]** = tem fonte (URL no item) · **[O]** = inferência minha, a partir das fontes ou de observação de jogo.
Unidades: "k" = koma de 24/s (desenho do anime); "t" = tick do jogo a 60 fps. 1k = 2,5t (padrão 3,2,3,2 t).
Não repito o que já se sabe (4 fases, ArcSys em passos, flash de 1–3 quadros, regra 3-3-3, erosão em vez de fade).

## A. Hitstop: o efeito congela ou continua? (resposta: continua)

1. **[S] No Smash, a faísca segue durante o hitlag.** Só o objeto que bateu e o que levou o golpe ficam parados.
   "any particle effects the attack generated) are uninterrupted". O teto é 20t no Melee e 30t do Brawl em diante,
   e ataque elétrico multiplica por 1,5. https://www.ssbwiki.com/Hitlag
2. **[S] Nem o personagem fica morto no hitstop (Sakurai).** Quem apanha e quem bate vibram. No chão a vibração é lateral,
   no ar é vertical. A amplitude começa grande e diminui ao longo do freeze, numa curva calculada antes. Quem bate desliza
   devagar (abaixo de 1 px por quadro). A pose de dano muda do 1º quadro de susto para a pose de dor em **4 quadros
   dentro do hitstop**. https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/
3. **[S] No GG Strive, o hitstop vem seguido de câmera lenta.** No contra-ataque médio são 21t de hitstop mais 25t de
   *slowdown*; no grande, 31t mais 35t. O golpe normal de Lv0 tem 11t de hitstop. Ou seja, o impacto forte não é um
   freeze longo: é um freeze curto e depois um trecho em que tudo anda devagar.
   https://dustloop.com/w/GGST/Attack_Attributes · https://www.dustloop.com/w/Template:AdditionalDataHeader-GGST
4. **[S] Faixa do hitstop.** O seminário da Capcom usa como exemplo 8/12/16t para fraco, médio e forte. No SF6 os normais
   ficam por volta de 11–13t (página do Terry na SuperCombo).
   https://game.capcom.com/cfn/sfv/column/131545?lang=en · https://srk.shib.live/w/Street_Fighter_6/Terry/Data
5. **[S] No GG feito com animação 2D/3D por fã, o efeito é remapeado no tempo para encaixar no hit stop**, e não fica
   pausado junto com o personagem. https://80.lv/articles/animating-guilty-gear-inspired-fighting-game-combo-in-maya/
6. **[O] Observado em GGXrd/Strive, SF6, DBFZ e KOF XV no modo quadro a quadro:** a estrela e as lâminas de acerto
   continuam trocando de desenho enquanto os corpos estão parados, e no SF6 a tinta continua espalhando. O que congela
   é o personagem. A faísca roda no próprio relógio, às vezes mais devagar. **Regra:** a faísca nunca usa o relógio do
   hitstop.
7. **[O] Receita para o hitstop de 12t (médio), já que hoje o desenho fica parado ("hold morto"):**
   - t0: flash de 1 desenho (2–3t).
   - t3–t10: estouro em 1s, 3 desenhos de silhueta diferente (≈8t).
   - t10–t12: o 1º desenho da desaceleração (tabela C).
   - Do fim do hitstop em diante, o efeito continua na curva dele. Ele não reinicia, e não espera o freeze acabar
     para começar a se mexer.
8. **[S→O] Se for preciso segurar a imagem, use um "hold vivo".** Hashimoto alterna 2 padrões A/B ("パカパカ") ou
   insere uma célula de cor entre desenhos em 2s. Hold vivo = 2–3 variantes do mesmo desenho, com contorno e manchas
   internas redesenhados, trocadas a cada 2k (5t). Nunca o mesmo bitmap por mais de 3k.
   https://gigazine.net/news/20111019_anime_effect_cedec2011/
9. **[S] Hold longo só sobre pose forte, e voltando para 1s.** Exemplo: Aoki segura uma pose 12k e volta direto para 1s.
   O que faz funcionar é o contraste entre o hold e o movimento. Um hold sem movimento antes e depois é só travamento.
   https://animetudes.com/2021/07/09/the-kanada-style-now/

## B. Timing japonês aplicado a efeito

10. **[S] タメツメ / 詰め.** A ツメ junta os desenhos intermediários perto de um dos keys.
    - 先詰め: começa devagar e acelera (ease-in).
    - 後詰め: sai rápido e para devagar (ease-out).
    - A conta do 後詰め é por metades: cada desenho fica no meio do caminho entre o anterior e o key final. Em fração do
      caminho total que ainda falta, a sequência é **1/2, 1/4, 1/8…** (o desenho n fica em 1−0,5ⁿ).
    - Correr em 後詰め parece "mais atual" que em divisão igual.
    - Atenção: em 3DCG o sentido de "ツメ" pode ser o oposto.
    https://news.mynavi.jp/techplus/article/kurieita-23/
11. **[S] A タメ do Hashimoto ("ギュッ、ドカーン").** Ele segura (タメ) ou corta (抜き) quadros antes e depois do desenho que
    quer mostrar. Muitas vezes desenha primeiro o quadro do estouro e calcula o resto de trás para frente. Na pancada,
    "no final, segura 3, 4 koma". Mais detalhes em https://gigazine.net/news/20111019_anime_effect_cedec2011/
    - **[O] Código:** primeiro o desenho-alvo (o pico do estouro), depois a sequência de trás para frente. A entrada
      é rápida e com poucos desenhos; o pico fica 3–4k; o resto sai em 後詰め.
12. **[S] Exposição irregular em vez de 2s fixos.** Num trecho de 10k, Hashimoto faz "1 em 2 koma, 2 em 3 koma", ou
    seja, exposições 2,3,2,3. Com menos desenhos, isso tem mais vida do que 2s regulares.
13. **[S] Exposição para carga e implosão:** **7,2,2,2,2,2,2,1,1,1,1,1,1** = 13 desenhos em 25k ≈ 1 s. Começa devagar e
    acelera, e as partículas ficam mais espaçadas e mais rápidas conforme se aproximam do centro. O estouro vem em 1s.
    O loop depois é de 4 keys × 2k = ciclo de 8k. https://tips.clip-studio.com/en-us/articles/7666
14. **[S] Kanada.** A temporização varia entre 1s, 2s, 3s e 4s sem padrão, para o olho absorver cada pose sem a ação
    perder energia. Sushio no Gurren Lagann alterna 1s, 2s e 3s. Arai tira desenhos dos ciclos para deixar o ritmo
    irregular.
    https://animetudes.com/2021/04/10/kanada-the-first-realist/ · https://animetudes.com/2021/07/02/gainax-and-the-neo-kanada-renaissance/
15. **[S] Mitsuo Iso (Peter Pan ep. 20): cada desenho é key, em 3k cada, sem intermediários de ligação.** Duração na tela
    e tamanho da mudança são decisões separadas. Um desenho pode girar o tronco inteiro e o seguinte mexer só o ângulo
    de um braço. **[O] Para efeito:** em 3s, cada desenho precisa mudar de forma de verdade; em 2s ou 1s, mudanças
    menores bastam.
    https://blog.sakugabooru.com/2026/12/01/animation-study-mitsuo-iso-how-the-world-comes-into-view/
16. **[S] Camadas em velocidades diferentes, e com fase defasada.**
    - Char's Counterattack: os MS em 2s e os funnels em 1s.
    - Hashimoto: dois estouros de fundo em 2s defasados, um anda enquanto o outro está parado; o estouro da frente
      fica em 1s porque está perto.
    - **[O] Regra:** nunca deixar TODAS as camadas paradas no mesmo tick. Núcleo em 2s par, franja em 2s ímpar,
      faíscas em 1s.
    https://animetudes.com/2021/06/06/artist-spotlight-shinya-ohira/ · https://fullfrontal.moe/?p=2335
17. **[S] Smear e múltiplos.**
    - O smear dura 1 desenho e entra logo antes da colisão ou do achatamento ("We won't see it" — Williams).
    - Num golpe de 4 quadros, 2–3 intermediários com smear.
    - Nos múltiplos, a cópia da frente é desenhada inteira e as de trás vão ficando mais simples.
    - Depois do smear, voltar logo a um desenho limpo.
    https://canmom.art/animation/smears
18. **[S] Tempo do anime é mais curto que o real.** Uma fumaça que duraria 3 s de verdade vira "1 s e meio, até 1 s e
    18k" na tela, ou seja ×0,5–0,75. Ghibli usa ×1,3 mais lento. CG pede um pouco mais de tempo que o desenho.
    https://gigazine.net/news/20111019_anime_effect_cedec2011/

## C. Como a forma muda de desenho para desenho (não é escala)

19. **[S] A silhueta é o movimento.** Como a cel é chapada, o movimento só se lê pela mudança de contorno, com grande
    amplitude em largura e altura. Hashimoto (CEDEC 2011), link acima.
20. **[S] Explosão "dentro da explosão" (Hashimoto).** Ela infla como se cada estouro fizesse nascer outro dentro dela,
    e cada estouro da cena é único (nada de ciclo copiado). O núcleo começa amarelo vivo e escurece conforme expande e
    esfria, e empurra a fumaça lateral para fora até ela quase sumir.
    - **[O] Código:** a cada desenho, nascem 1–2 lóbulos novos na borda e o centro esvazia. O raio cresce porque se
      acrescentam lóbulos, não porque a imagem é escalada.
    https://fullfrontal.moe/?p=2335
21. **[S] Fumaça (Iso).** Uma reentrância triangular entre formas redondas que incham dá a impressão de que a fumaça se
    enrola para dentro, porque o que está em volta se expande. **[S] Ohira (pós-Akira):** cada pedacinho tem
    individualidade e vira uma forma nova, sempre quase desmanchando, sem chegar a quebrar. **[S] Yoshinari:** contorno
    angular, sombras redondas e movimento lento, e é o movimento lento que dá peso.
    https://blog.sakugabooru.com/2026/12/01/animation-study-mitsuo-iso-how-the-world-comes-into-view/ ·
    https://animetudes.com/2021/06/06/artist-spotlight-shinya-ohira/ · https://animetudes.com/2021/07/02/gainax-and-the-neo-kanada-renaissance/
22. **[S] Detritos (Iso):** vários fragmentos são agrupados numa única silhueta que incha quando a terra sobe e depois
    se parte quando se espalha. **[S] Nakamura:** detritos cúbicos, com as faces delineadas.
    - **[O] Código:** fragmento é um polígono de 4–6 lados. A face clara muda de lado a cada desenho, e é isso que
      mostra o giro; não se gira o bitmap. O trajeto é uma parábola (vy += g a cada desenho). O tamanho só diminui no
      fim, por erosão.
23. **[S] Densidade alternada (Hashimoto).** Se um desenho tem muitos fragmentos grandes, o seguinte tem menos. Os
    movimentos grandes e pequenos se alternam. As faíscas grandes e rápidas fazem o fluxo; as pequenas entram aleatórias
    e duram 1 quadro cada, e o fluxo das grandes faz elas parecerem naturais.
24. **[S] Fogo (Hashimoto).** A chama tremulando usa 6–8 desenhos, e o loop chega a 16. Fazer sempre ~3 padrões de
    explosão e variar tamanho, posição e espelhamento (espelhado vira 6). Para não parecer repetição mecânica, trocar a
    ordem, virar e inverter os desenhos.
25. **[S] Ciclo de fumaça no Gurren Lagann:** é cíclico, mas a forma irregular impede o tédio. **[O] Código:** o núcleo
    do orbe em voo é um ciclo de 4–6 desenhos em 2s, com ordem embaralhada sem repetir em seguida. Cada desenho tem
    contorno com ruído novo, então o orbe "ferve" e não fica só pulsando de tamanho.
26. **[S] Fumaça desacelerando.** A folha toca rápido no começo e freia logo, ficando calma no fim. Um encolhimento
    linear foi criticado ("shrink pace is very linear").
    https://realtimevfx.com/t/simon-trumpler-sketch-22-barrel-explosion/8799?page=2 ·
    https://realtimevfx.com/t/stylized-ue4-explosion/4557
27. **[S] Esfriamento pela cor.** Amarelo → laranja → vermelho → marrom escuro mostra calor e estado, do fogo à fumaça
    grossa (Hashimoto). **[O] Para ki azul:** branco → ciano → azul → azul-cinza escuro, com a forma travando em cada
    etapa (patamares) e não em gradiente contínuo.
28. **[S] Fotossensibilidade.** Antes e depois de um flash forte, Hashimoto escurece os quadros vizinhos ou faz uma
    transição suave, para o salto de brilho ser menor. Em jogo o aviso é obrigatório.

## D. Gilland (Elemental Magic) — parcial: o texto do livro não estava acessível

29. **[S]** O capítulo 5 define a explosão como "a rapid and abrupt outward expansion of energy". Entender as forças de
    energia por baixo é indispensável, senão o fogo e a fumaça "não soam verdadeiros".
    https://www.oreilly.com/library/view/elemental-magic/9780240811635/000_9781136137259_chapter5.html
30. **[O] (atribuído a Gilland pela leitura corrente, sem citação verificada):**
    - O estouro é quase instantâneo e a dissipação é longa.
    - A forma se divide em pedaços cada vez menores; um bloco grande não some inteiro de uma vez.
    - Fogo e fumaça vivem em ciclos de nascer, subir, destacar e sumir.
    - O respingo forma uma coroa que desacelera no ápice e cai com a gravidade.
    - Toda forma de efeito tem linha de ação e squash & stretch.

## E. Tabela de timing sugerida — orbe de ki azul + impacto (24 dps sobre 60 fps) [O, montada com as regras acima]

| Fase | Desenhos (k de exposição) | Ticks 60 fps | O que muda entre desenhos |
|---|---|---|---|
| Carga | 7,2,2,2,2,2,1,1,1 (9 dsn) | ≈48t | partículas convergem cada vez mais rápido; o núcleo ganha lóbulos (não escala) |
| Disparo | 1 smear + 2 em 1s | ≈8t | smear esticado na direção do tiro; múltiplos com a cópia de trás simplificada |
| Voo | ciclo de 4–6 em 2s, ordem embaralhada; cauda em 1s | loop | núcleo "ferve" com contorno novo; cauda solta gotas; fase oposta à do núcleo |
| Contato | flash 1 dsn (+ 1 invertido opcional) | 2–5t | quadro abstrato; brilho vizinho atenuado |
| Estouro (DENTRO do hitstop) | 3 em 1s | ≈8t | lóbulos novos nascem por dentro; anéis rompem; detritos grandes saem como 1 silhueta |
| Pico | 1 desenho em 3–4k (hold vivo: A/B a cada 2k) | 8–10t | só o contorno e as manchas internas "fervem"; nunca o mesmo bitmap |
| Desaceleração | 2,2,3,3,4 (後詰め 1/2,1/4,1/8) | ≈35t | o centro esvazia; fumaça com reentrâncias; detritos em parábola com a face girando |
| Dissipação | 3,4,4 + erosão | ≈28t | quebra em pedaços menores; cor esfria em patamares |

Detritos em 1s e fumaça em 2s ímpar ou 3s, para que nunca fique tudo parado ao mesmo tempo.

## F. Amador/procedural vs profissional (animação)

| Amador / procedural | Profissional |
|---|---|
| Núcleo fica 2+ quadros com o mesmo bitmap | Hold vivo: variantes A/B redesenhadas a cada 2k; hold longo só sobre pose forte, e voltando para 1s |
| Efeito congela junto com o hitstop | O efeito tem relógio próprio e o estouro acontece dentro do freeze; no forte vem câmera lenta depois (GG) |
| Orbe "pulsa" mudando de escala | O contorno muda a cada desenho (lóbulos, reentrâncias, ordem embaralhada) |
| Explosão = círculo que cresce e some no alpha | Lóbulos novos nascem dentro, o centro esvazia, a forma se parte em pedaços menores, a cor esfria em patamares |
| Detrito encolhe e some em linha reta | Parábola com gravidade, face clara muda de lado (giro desenhado), sai como 1 silhueta e depois se parte |
| Divisão igual (linear) | 後詰め 1/2, 1/4, 1/8: estouro em poucos desenhos e saída longa |
| 2s fixos em tudo | Exposições irregulares (2,3,2,3 / 1-2-3-4 à la Kanada), cada camada no seu passo e com fase defasada |
| Todas as camadas trocam de desenho no mesmo tick | Núcleo, franja e faíscas em ritmos diferentes; a tela nunca fica toda parada |
| Mesma explosão repetida | 3 padrões × espelhamento × tamanho; ordem trocada; cada estouro é único |
| Faíscas com o mesmo tamanho e a mesma vida | Faíscas grandes rápidas fazem o fluxo; pequenas aleatórias de 1 quadro; densidade alternada |
| Fumaça com velocidade constante | Sai rápida e freia logo (ease-out forte); movimento lento = peso (Yoshinari) |
| Smear de vários quadros | Smear de 1 desenho, logo antes do contato, e depois desenho limpo |

## Fontes não acessadas (403/pago) que valem conferir à mão

- GDC 2015, Motomura, "GuiltyGearXrd's Art Style" (GDC Vault).
- Vídeo New Frame Plus sobre GGXrd e DBFZ (legenda na Amara).
- 井上俊之「エフェクトについて考える様々なこと」爆発・炎・煙編 (P.A.WORKS).
- Texto completo de Gilland, *Elemental Magic* vol. I, cap. 5.
