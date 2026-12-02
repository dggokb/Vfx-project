# Frente 6: análise de poderes e impactos icônicos (anime e jogos de luta)

Legenda: [S] tem fonte; [O] é descrição de memória, ainda não conferida quadro a quadro.

## Fontes principais

- **SF6, Capcom R&D:** o Hadoken tem 4 fases, cada uma com o seu efeito: acúmulo, lançamento, voo e impacto.
  - O efeito da mão e o corpo do projétil são peças separadas, com "muitos emissores".
  - FadeByAngle: o alfa cai fora do ângulo da frente, porque a câmera é fixa.
  - "Detonemap": o efeito não passa pelo tonemap e fica claro.
  - StretchBlur: borrão direcional que preserva o detalhe da área de ataque.
  - https://www.docswell.com/s/CAPCOM_RandD/538NVE-RE2023
- **SFV:** pinceladas e tinta feitas de malhas com esqueleto (simulação de fluido retopologizada, 30 a 100 juntas).
  - https://realtimevfx.com/t/gdc-talk-art-direction-of-street-fighter-5/2308
- **KOF XV, Ikuta na Famitsu:**
  - efeito forte demais atrapalha a leitura;
  - **o tamanho comunica a força**;
  - pequenos acréscimos (fumaça nos pés, ondas de choque) tiram a sensação de golpe fraco;
  - as chamas partem das formas do pixel art antigo;
  - cada personagem tem a sua cor (Kyo laranja, Iori roxo, Ash verde).
  - https://www.famitsu.com/matome/kof-xv/interview06.html
- **ArcSys:**
  - os efeitos andam em passos, como livro de folhear, no mesmo ritmo do personagem (cerca de 24 desenhos por segundo);
  - efeito a 60 quadros sobre personagem em passos "fica estranho";
  - as rampas são duras, em 2 tons.
  - https://realtimevfx.com/t/please-help-me-reverse-engineer-this-effect-from-guilty-gear-strive/30609
  - https://gdcvault.com/play/1022031
- **Raio estilo Kamehameha:**
  - **Acúmulo:** a esfera cresce para 120%, colapsa para 0 e volta a 100% no disparo; as partículas são puxadas para dentro e um anel encolhe.
  - **Disparo:** sai na hora, com uma segunda fase de raio que dá peso e encolhe rápido.
  - **Acerto:** tremor de tela, luz pontual e borrão radial.
  - **Conferência:** os valores são checados em tons de cinza.
  - https://80.lv/articles/crafting-a-kamehameha-like-vfx-001agt/
  - https://80.lv/articles/using-unreal-engine-to-make-an-anime-inspired-stylized-fire-beam-vfx
- **Ufotable (Demon Slayer):** desenho 2D pintado sobre render 3D.
  - O fogo e as lanternas são fonte de luz real: luz de borda colorida no cabelo e brilho vazando na lente.
  - Animação de 2 em 2 (12 por segundo).
  - A recriação de fã do fogo usa 2 camadas de cor, 2 de contorno preto, 12 quadros por segundo e "forma diferente em quase todo quadro".
  - https://jbsiraudin.github.io/blog/demon-slayer-visual-grammar
  - https://80.lv/articles/demon-slayer-s-fire-breathing-fx-recreated-in-after-effects
- **Kanada e o neo-Kanada:**
  - raio em ângulos irregulares;
  - explosão "começa como um círculo e depois sai para todos os lados";
  - fogo líquido em amarelo, laranja, preto e um brilho mais branco, em grandes áreas;
  - fumaça escura contra luz clara, círculos contra retas.
  - **Yoshinari:** contorno angular com sombra redonda, fumaça sólida e lenta.
  - **Arai:** ciclos com quadros tirados, para o ritmo ficar irregular.
  - **Nakamura:** detritos cúbicos e efeitos de cor chapada simples.
  - **Imaishi:** muita linha de velocidade e quadros de impacto em vermelho, azul e amarelo.
  - https://fullfrontal.moe/sakuga-expresso-16-arcadia-of-my-youth/
  - https://animetudes.com/2021/07/02/gainax-and-the-neo-kanada-renaissance/
  - https://animetudes.com/2021/07/09/the-kanada-style-now/
- **Brilho da era do acetato (Dangerous Light):** núcleo branco-quente cuja cor muda ao cair para fora, com halação vermelha ou laranja e bloom ciano.
  - O desfoque gaussiano digital único "fica por cima da imagem e não dentro".
  - Para imitar: vários raios de desfoque, cada um com a sua cor, mais halação vermelha, névoa fria e grão.
  - https://animationobsessive.substack.com/p/dangerous-light

## Padrões comuns a todos

1. **Valor em anéis:** núcleo branco, corpo saturado e borda mais escura (ou contorno escuro). São 3 ou 4 tons mais o branco. O núcleo tem que ler bem em tons de cinza.
2. **Brilho em camada separada, com o tom mudando:** núcleo denso, queda brusca para um halo de outra cor. Um gaussiano uniforme parece colado.
3. **Silhueta irregular, diferente a cada quadro,** num ciclo curto. Tirar quadros do ciclo deixa o ritmo irregular. Loop perfeito parece morto.
4. **Animação em passos:** de 2 em 2 ou de 3 em 3, no ritmo do personagem.
5. **Quatro fases, cada uma com o seu efeito:** acúmulo, disparo, voo e acerto.
6. **O acerto é um evento:**
   - 1 a 3 quadros de clarão branco, negativo ou quadro de impacto colorido;
   - anel que expande e se dissolve;
   - faíscas afiadas;
   - detritos;
   - fumaça sólida e lenta;
   - o mundo reage: pausa, tremor, luz e borrão radial.
   - O efeito some quebrando em pedaços que encolhem e escurecem, não por desbotamento.
7. **Rotação desenhada com linhas internas,** e não girando o sprite (Rasengan, a espiral do Kamehameha).
8. **Contraste é poder:** escuro contra claro, redondo contra reto, efeito chapado sobre fundo detalhado, cor "errada" no quadro de impacto.
9. **Tamanho e cor informam o jogo:** tamanho é força, cada personagem tem a sua cor, e o espetáculo nunca esconde os lutadores.
10. **Chapado é melhor que detalhado** quando há muitos efeitos. A força vem da forma e do tempo, não da textura.

## Receita sugerida para jogo 2D no celular

- **Projétil:** 3 tons mais o branco, com borda escura.
- **Loop:** 4 a 6 quadros irregulares, de 2 em 2, mudando as pontas a cada quadro.
- **Brilho:** aditivo, de outra cor, com núcleo denso.
- **Clarão de disparo:** 2 a 3 quadros.
- **Acerto:** 8 a 12 quadros.
  - 1 ou 2 quadros brancos ou em negativo;
  - anel;
  - faíscas;
  - quebra em fiapos ou cubos que encolhem;
  - pausa e tremor.
