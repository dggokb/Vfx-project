# Frente 3: composição (撮影) e cor dos efeitos de anime

Legenda: [PRO] profissional ou documento oficial, [SEMI] meio profissional, [HOBBY] amador, [SYNTH] conclusão minha.

## Receita de brilho: três passadas, nunca um borrão só

- **Izutsui, diretor de 撮影 [PRO]:** extrai a máscara da parte que brilha e faz 3 cópias: **núcleo (芯), corpo e difuso em volta**. Cada cópia tem a sua cor e o seu borrão, e elas somam brilho. Serve para fogo, faísca, raio e propulsor.
  - https://animestyle.jp/2016/03/07/9837/
- **Eva no cinema (1996) [PRO]:** desenho, depois núcleo (芯), depois borrão (ボケ), com filtro de difusão de vidro.
  - https://note.com/nahnah/n/n9f6b5fe860e0
- **Era do acetato [SEMI]:** núcleo quente e denso com queda brusca; **halação vermelha ou laranja** em volta da luz forte; **bloom ciano** frio em volta da luz branca; grão por cima.
  - https://animationobsessive.substack.com/p/dangerous-light
- **Bloom do Unreal (soma de gaussianos) [PRO]:** os tamanhos, em % da largura da tela, são **0,3, 1, 2, 10, 30 e 64**, com pesos **0,35, 0,14, 0,12, 0,07, 0,07 e 0,06**. É o núcleo denso com cauda longa.
  - https://docs.unrealengine.com/4.26/en-US/PythonAPI/class/GaussianSumBloomSettings.html
- **Brilho padrão do After Effects [HOBBY]:**
  - Principal: Screen, limiar 84,7, raio 356, intensidade 3,61.
  - Segundo, para fogo: Add, limiar 100, raio 248.
  - https://terriblejunkshow.com/tutorial/defaultglow
- **Dessaturar o brilho largo [SEMI]** (School of Motion).
- **Add demais estoura em branco sem textura [PRO].** "Luz é sombreamento, não brancura."
  - https://cgworld.jp/regular/2603-hadegaku-02.html
- **Trabalhar em linear, 32 bits [SEMI].** Em gama o brilho sai errado. Um pouco de ruído evita as faixas.

**[SYNTH] para o jogo** (largura do quadro = L):

| Camada | Borrão | Modo | Peso |
|---|---|---|---|
| Núcleo | 0,3–0,5% de L | Add | — |
| Corpo | 1–2% de L | Add ou Screen | 0,3–0,5 |
| Halo, mais escuro e saturado | 8–15% de L | Screen | 0,1–0,2 |

Dessaturar o largo e não deixar o núcleo estourar em áreas grandes.

## Luz transmitida (透過光, T光)

- Máscara preta com um furo, luz por baixo e exposição múltipla, então o filme espalha a luz. No digital vira luz aditiva ou brilho [PRO].
  - https://mediag.bunka.go.jp/article/da6/
- **Explosão = T光 + tremor + borrão [PRO].** Raio = desenho + T光.
  - https://animestyle.jp/2016/03/15/9891/
- **Code Geass [PRO, trecho de busca]:**
  - o T光 com borrão é redimensionado por corte;
  - as faíscas entram em Add;
  - **o brilho vai na parte interna estourada**.

## Degradês (パラ)

- Hoje パラ é o degradê aplicado no 撮影, por cima da base, do realce e das sombras 1 e 2.
- Em Prisma Illya, o degradê é **ajustado por corte** ao tamanho e à composição [PRO].
- **Sombra em Multiply e luz em Add:** o radial é `cor*(1-clamp(dist*2))` [SEMI].
- **Pilha típica [HOBBY]:**
  - Multiply marrom-escuro no lado da sombra;
  - Screen quase branco no lado da luz;
  - Overlay azul na sombra.

## Luz nos personagens

- **Takatsu, 1920×1080 a 24 quadros por segundo [PRO]:**
  - Fundo, cores do CC Toner: claro F4C64B, médio A35318, sombra 2F478B.
  - Sol: degradê de FFE38D para FCA12A. **Quase branco perto da luz e colorido longe** (inverso do quadrado).
  - Contraluz: um pouco de **vermelho** na cor do personagem.
  - Luz de borda: máscara por Bevel Alpha, preenchida com FF9D76.
  - **Light wrap:** FF651A em **Lighten ou Screen, não Add**.
  - https://note.com/taka2composite/n/n792f9612436a
- **LightWrap do Nuke [PRO]:** Diffuse 15, FGBlur 1, mistura plus.
- **Partículas e holofotes iluminam o que está perto [PRO].**

## Cor da célula de efeito

- **Nunca sombra preta pura:** em Koe no Katachi misturaram azul-claro na sombra [PRO].
  - https://blog.sakugabooru.com/2017/05/26/koe-no-katachi-color-coordinator-x-special-effects-roundtable/
- **Corpo em tons médios:** o 100% só no núcleo do clarão; 1 tom dominante; o complementar pequeno e dessaturado (guia da Riot).
- **Fogo:** núcleo branco ou amarelo-claro, depois amarelo, laranja e vermelho na borda. O brilho **varia por dentro**. O núcleo pálido "brilha fácil" [HOBBY].
- **Hashimoto Takashi [PRO]:** quebrar a regularidade trocando a ordem das células ou espelhando. Borda da fumaça feita de **círculos de tamanhos diferentes**, que já gera o sombreado.
  - https://www.famitsu.com/news/201109/06049730.html
- **Energia [SEMI]:** núcleo **branco com brilho colorido = luz intensa**; núcleo e brilho da mesma cor = luz de sinal.
- **Raio:** amarelo ou roxo. Silhueta branca com uma cópia de outra cor, borrada por baixo.
- **Rastro de corte e projétil:** a ponta da frente acesa.
- **Quantos tons:** [SYNTH] de 3 a 4 tons chapados (núcleo, corpo, sombra, borda). O brilho entra na composição, não na pintura.

## Contraste com o fundo

- **O brilho precisa de escuro em volta para ler.** Sobre fundo claro não se vê até onde a luz chega [HOBBY].
- **Shinkai:** escurecer o fundo e depois pôr a luz [SEMI].
- **Explosões de Nausicaä [PRO]:**
  - **quadro preto logo antes da explosão**;
  - quadros quase brancos;
  - **o fundo vai a preto no impacto**;
  - várias explosões em tempos escalonados.
- **[SYNTH] Fogo quente sobre cenário quente:** recuperar o contraste pelo **valor** (fundo local mais escuro ou borda escura, mais o núcleo quase branco) e pelo **halo de outro tom** (ciano ou branco), e não com mais saturação.

## Piscar: limites (guia NHK/民放連)

- No máximo 3 piscadas por segundo.
- Cuidado com o vermelho.
- Conta como risco quando cobre mais de 1/4 da tela com variação de 10% ou mais na luminância.
- Fonte: https://www.tcnet.ne.jp/wp-content/uploads/community_ch/broadcasting-plan-standard/standard_Exhibit.pdf

## Erros

- Um gaussiano só como brilho.
- Add demais.
- Brilho saturado.
- Sombra preta ou corpo branco.
- Difusão na tela inteira.
- 8 bits com faixas.
- Piscar rápido.
- Camadas de alfa demais.
- Realismo demais: "quanto mais real, mais a mentira aparece" (Hashimoto).
