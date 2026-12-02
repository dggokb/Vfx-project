# Efeito de ANIME gerado por código: forma 2D + tons chapados + composição (撮影) (02/12)

O dono rejeitou o 3D toon ("é anime, não é toon"). A diferença:

- **Toon** é sombra em faixas sobre volume 3D, com contorno: cara de desenho animado.
- **Anime digital** é a célula de efeito desenhada (forma 2D, de 2 a 4 tons chapados, sem linha) mais o 撮影 (satsuei, a composição): brilho com queda de luz, luz que envolve o personagem, fagulhas, névoa e correção de cor.

## Fonte

Junpei Takatsu, compositor de anime, em "[Anime Compositing] Torch Flame" ([note.com](https://note.com/taka2composite/n/n2021970f01ce?hl=en)). A chama dele é feita assim:

1. Um círculo recebe um borrão direcional e vira uma chama triangular.
2. O "Rough Edges" (nitidez 10) dá a borda de ilustração.
3. Duas ondulações deformam a forma: uma senoidal grande e uma de ruído pequena, ligadas entre si (velocidade × 0,8).
4. O "Posterize Time" baixa a taxa de quadros para dar cara de anime.
5. A cor vem de duas cópias com preenchimentos diferentes (F6A70E e F6550E).

Por cima entra a composição:

- brilho de emissão com queda de luz (lei do inverso do quadrado);
- LightWrap no personagem;
- fagulhas em modo "Lighten", "para não estourar";
- névoa, correção de cor e vinheta.

## A receita em Python (`bola_fogo.py`: numpy + OpenCV, sem 3D)

1. **Campo de forma:**
   - A cabeça tem raio irregular, que ferve com o ruído pelo ângulo. É alongada para trás (÷1,9) e achatada na frente (÷0,95).
   - A cauda são 7 línguas: fitas gaussianas, cada uma na sua curva ondulada. A largura cai até a ponta, e o comprimento respira ±18% por ciclo.
2. **Ondulação:** um deslocamento de ruído que corre para trás, maior quanto mais atrás.
3. **Borda de ilustração:** um borrão de 1,6 px no campo e mais um ruído médio (±0,045) antes do limiar, para ter recortes grandes e limpos, sem grão.
4. **Tons:** 5 limiares do mesmo campo (0,16 / 0,30 / 0,48 / 0,66 / 0,84) dão formas aninhadas, com corte seco: vermelho-escuro, vermelho, laranja, amarelo e branco. O branco fica no núcleo, na frente.
5. **Composição:**
   - O brilho tem 3 raios (8, 24 e 64 px) sobre a parte quente, somados ao fundo.
   - As fagulhas (riscos curtos) ficam para trás, em "lighten".
6. **Tempo:** 8 desenhos em loop a 12 por segundo (de 2 em 2).

`prev_0.png` a `prev_7.png` são os 8 desenhos sobre o cinza.

## Próximos

O mesmo método faz o resto do poder:

- **Disparo:** estouro com as línguas radiais.
- **Acerto:** um anel, línguas para todos os lados e clarão.
- **Fumaça de anime:** as bolas viram formas de tinta com 2 tons.

## Acerto (`acerto.py`) e o poder completo

O acerto usa o mesmo método. Os quadros andam a 24 por segundo: de 1 em 1 do quadro 0 ao 8, e de 2 em 2 depois.

- **Clarão:** quadros 0 e 1, uma forma branco-creme irregular.
- **Línguas radiais:** 13 espinhos retos. Crescem até o quadro 4 e recolhem afinando até o 9.
- **Anel de choque:** fino, dos quadros 2 a 6.
- **Núcleo de fogo:** cresce até o quadro 6 e some entre o 8 e o 14.
- **Fumaça de anime:** a partir do quadro 6, 13 bolas que sobem. São 2 tons, com a sombra deslocada para baixo e para a direita, e se desfazem por erosão de ruído grande depois de 35% da vida.

O poder completo no cenário tem três partes:

1. **Disparo:** o acerto sem a fumaça, na escala 0,32, na mão.
2. **Voo:** a bola de fogo, por 0,55 s.
3. **Acerto:** na escala 0,62, no rival.

## Validação cega (02/12)

O dono pediu "achar uma forma de validar se está profissional ou não". O teste montado:

- **Banco profissional:** `validador/banco_pro.py` separa quadros de GIFs de jogos e animes conhecidos, identificados pelo nome. Cada quadro é o que tem mais efeito visível, recortado em 256 px. Fica só no scratchpad e não vai para o repositório, porque é material de terceiros.
- **Grades cegas:** `validador/rodada.py` mistura 12 quadros nossos com 12 profissionais, embaralhados e numerados, e guarda o gabarito à parte.
- **Avaliador:** um agente independente, que não vê o gabarito, dá nota de 1 a 10 a cada quadro como diretor de efeitos de anime e aponta o defeito principal.
- **Placar:** `validador/placar.py` compara as notas com o gabarito. Passa quando a média dos nossos chega à média da metade de cima dos profissionais.

| Rodada | O que mudou | Nossos | Profissionais |
|---|---|---|---|
| 1 | poder v2 | 4,1 | 7–8 nos melhores |
| 2 | acerto direcional e assimétrico | 4,8 (o acerto novo tirou 6) | 7–8 |
| 3 | bola com camada escura atrás, banco limpo | 5,2 | o melhor 7; metade de cima 5,3 |
| 4 | estouro sem espinhos escuros, línguas irregulares | ~5 | o melhor 7 |
| 8 | pela medição: mais branco, borda fundida no brilho, forma mais compacta | 5,6 | metade de cima 6,0 (amostra fraca) |
| 7 | acerto desenhado com curvas de Bézier planejadas (hierarquia de espinhos, assimetria escolhida) | 4,4 | metade de cima 6,6 |
| 6 | equilíbrio: núcleo branco menor, faixas chapadas nítidas, brilho só por fora | 5,5 (de 4 a 6) | metade de cima 8,0 |
| 5 | luz dominante: sem a faixa escura, borda laranja clara, núcleo branco maior, brilho forte | 5,75 (todos entre 5 e 6) | 8, 8, 7; metade de cima 7,7 |

**Conclusão honesta: platô em cerca de 5/10.** O avaliador repete os mesmos defeitos:

- a faixa mais escura funciona como contorno grosso e dá cara de "toon";
- o estouro lê como "POW" de quadrinho;
- as línguas da cauda saem uniformes;
- falta a diferença entre tons chapados nítidos e brilho.

Os efeitos profissionais de 7 a 8 ficam acima do que esta geração procedural alcançou em 4 rodadas.

Na rodada 5, mudar a hierarquia para luz dominante subiu a nota para 5,75, mas o avaliador passou a apontar o oposto: "o branco estourado ocupa a forma e os tons viram degradê". O equilíbrio entre tons chapados e brilho ainda não está certo, e a distância para os profissionais (7,7) continua em cerca de 2 pontos.

**Depois de 6 rodadas, o platô se confirma:** a geração procedural fica entre 5 e 6 e o profissional entre 7 e 8, seja qual for o ajuste. O que falta é desenho: formas com intenção, espessura variada, ritmo e assimetria pensados. Ajustar parâmetros num campo de ruído não chega lá.

Rodada 7: o acerto desenhado com curvas planejadas (`acerto_desenhado.py`) tirou **nota menor** (4,4). O avaliador o leu como "estrela de clip-art com contorno grosso", porque a camada vermelha de fora vira contorno, e a cauda da bola continua "borrada". Desenhar a forma por curvas, sozinho, não resolveu.

## Medição objetiva (`validador/medir.py`) e o que as 8 rodadas mostram

A mediana dos quadros profissionais de fogo e energia:

- 23% do efeito é quase branco;
- a borda é fundida no brilho (dureza 21, contra 54 nos nossos);
- o brilho em volta fica 34 acima do fundo;
- a forma é compacta (0,13).

Ressalvas da medição:

- O cenário do nosso jogo, todo em dourado, vermelho e lanternas, conta como "pixel de efeito" e contamina a medida dos nossos.
- O fogo se camufla nesse fundo quente.

Quanto ao avaliador:

- Ele oscila entre rodadas. Na rodada 4 pediu "tirar o contorno escuro"; na rodada 8 pediu "faixa escura de contorno".
- A amostra de profissionais de cada rodada varia muito: a metade de cima foi de 6,0 a 8,0.

Resultado: os nossos ficaram entre 5,5 e 5,75 da rodada 5 em diante, contra 6 a 8 dos profissionais.

## Rodadas 9 a 15: efeito novo feito pela skill `vfx-anime-pro` (02/12)

Bola de energia azul e acerto, em `energia/` (`folha.png` mostra os desenhos sobre cinza neutro):
- `ki.py`: ovo mais línguas desenhadas que varrem para trás e trocam de lado a cada desenho; 5 tons do mesmo campo; raios de 2 larguras; brilho em 3 passadas; 6 desenhos com segurados de 2-3-2-2-3-2.
- `imp.py`: acerto direcional em leque de agulhas, crescentes de choque abrindo para a frente, lascas que esticam, faíscas de 1 desenho.
- `compoe.py`: monta o poder (disparo, voo, acerto) com tremor e pausa sobre um fundo do aparelho (o cenário do jogo não vai para o repositório).

Banco profissional mais rigoroso: só quadros onde o efeito aparece (27). Na rodada 14 entrou `validador/rodada_fundos.py`, que põe o nosso efeito sobre fundos tirados dos próprios quadros profissionais. Assim o juiz não reconhece o cenário do jogo. Tudo isso fica só no scratchpad.

| Rodada | O que mudou | Nossos | Metade de cima dos profissionais | Defeito que o juiz apontou |
|---|---|---|---|---|
| 9 | primeira versão | 4,6 | 7,7 | clarão e bola estourados em branco, disparo pequeno |
| 10 | menos brilho, bola maior | 4,75 | 7,5 | clarão branco chapado sem aro, bola redonda |
| 11 | mais faixas, línguas longas, raios | 5,4 | 7,3 | contorno escuro "toon", estrela simétrica |
| 12 | clarão com faixas | 5,2 | 7,0 | estrela simétrica = "POW" de quadrinho ocidental |
| 13 | acerto direcional | 5,0 (os 12 com 5) | 7,2 | nota igual para tudo: reconhece o protótipo |
| 14 | fundos variados (controle) | 5,25 | 8,2 | contorno azul-marinho "toon", sem brilho, adesivo |
| 15 | sem contorno escuro, brilho forte, leque | 4,9 | 7,7 | "bolha borrada", núcleo estourado |

**Conclusão (a mesma das rodadas 1 a 8, agora com controle):**
- A nota fica entre 4,6 e 5,4 com dois desenhos diferentes, com correções opostas e com o cenário escondido.
- O juiz pede o contrário a cada rodada: menos brilho, depois mais brilho; tirar o contorno, depois "falta contorno".
- O mesmo defeito ("núcleo branco estourado") custa 5 num quadro nosso e vale 8 num quadro profissional.
- A cobertura de tela do nosso efeito (28%) já é maior que a dos profissionais (17%), então tamanho não explica a diferença.

**Leitura:** o juiz automático separa "protótipo" de "jogo lançado", mas não mede mais as melhorias de desenho que fiz. Ele serve para pegar defeitos graves (sem foco, adesivo, estrela simétrica), não para dar o selo de "profissional". Dar esse selo é decisão de gosto, e só o dono dá, vendo em vídeo.

### Rodada 16: energia na "gramática da luz" (`energia/luz.py`, `folha_luz.png`)

Comparei lado a lado os quadros profissionais de nota 8 e 9 com os nossos. A energia deles é feita de luz:
- núcleo branco pequeno e redondo, com aro ciano fino;
- raios retos e finos atravessando o núcleo;
- auréola de espinhos miúdos;
- relâmpagos grandes;
- brilho forte.

O nosso usava línguas largas de cor chapada, que é a gramática do fogo. Refiz na gramática da luz. Nas grades, o resultado ficou quase igual ao do profissional.

**Nota:** 4,2 contra 7,2. O juiz chamou de "lens flare procedural". Um quadro profissional do mesmo GIF e do mesmo desenho tirou **9** na rodada 14 ("great glowing ki ball") e **5** nesta, onde aparecia ao lado dos nossos, que eram parecidos ("still radial lens-flare spikes").

**Prova de que o juiz depende do contexto da grade:** a nota de um mesmo estilo cai quando ele se repete na grade. Com 12 quadros nossos do mesmo efeito em cada grade, o juiz sempre vai penalizar a repetição. Esse teste não consegue dar o selo de "profissional" a nenhum efeito nosso, por melhor que ele fique.

### Rodadas 17 a 20: juiz corrigido (`validador/rodada_um.py`)

**Correção do juiz:** cada grade passa a ter **1 quadro nosso e 7 profissionais** sorteados de um banco de 27. Cada grade vai para um subagente juiz separado, que não vê as outras grades. Assim o juiz não penaliza a repetição do nosso estilo. O nosso efeito fica sobre fundos tirados dos quadros profissionais.

**Passa se:** a nossa média for maior ou igual à média dos 4 melhores profissionais de cada grade (a metade de cima).

| Rodada | O que mudou | Nossos | Todos os profissionais | Metade de cima | Defeito que o juiz apontou |
|---|---|---|---|---|---|
| 17 | luz (rodada 16) | 6,17 | 6,21 | 7,04 | núcleo branco borrado, espinhos iguais |
| 18 | crescentes direcionais no acerto | 6,33 | 5,90 | 6,96 | acerto cinza e branco, sem cor |
| 19 | bola combinada (`combina.py`): línguas chapadas de `ki.py` por baixo e núcleo de luz por cima | 6,50 | 6,17 | 7,21 | "orbe genérico pequeno" |
| 20 | núcleo com tom médio, raios com hierarquia (1 grosso, 3 finos), relâmpago principal grosso | 6,33 | 6,10 | 7,12 | núcleo "chapado", acerto monocromático |

**Leitura:**
- Com o juiz corrigido, o nosso efeito fica **na média dos profissionais ou acima dela** (6,2 a 6,5 contra 5,9 a 6,2).
- Ainda fica **cerca de 0,7 abaixo da metade de cima**. Não passa.
- Os defeitos apontados agora se repetem de rodada para rodada, em vez de oscilar:
  - núcleo branco borrado, sem faixas de tom dentro;
  - espinhos e raios de tamanho igual;
  - acerto em cinza e branco, sem um miolo quente nem cor.
- Melhor quadro nosso (nota 8): relâmpago bem ramificado, com camadas do miolo quente ao brilho.

### Rodadas 21 e 22: passou no juiz corrigido (v11, `energia/luz.py`, `folha_v11.png`)

Três mudanças contra os defeitos que se repetiam:
1. **Núcleo em faixas chapadas visíveis:** azul, ciano, ciano claro, com bordas onduladas diferentes, e uma estrela branca angular de 5 pontas no centro (no lugar do círculo).
2. **Metade do brilho sobre o núcleo** (de 1,4 para 0,7): o núcleo deixa de ser uma bolha estourada.
3. **Acerto com cor:**
   - cunhas chapadas azul-saturadas nos quadros 0 a 3, em leque para a frente, com ciano por dentro e um fio claro no eixo;
   - 5 faíscas quentes (laranja e creme) dos quadros 2 a 9, só como detalhe complementar.

| Rodada | Quadros | Nossos | Todos os profissionais | Metade de cima | Posições (de 8) |
|---|---|---|---|---|---|
| 21 | 14, 20, 26, 32, 47, 50 (os mesmos da rodada 20) | **7,17** | 6,12 | 7,12 | 4, 3, 1, 2, 1, 1 |
| 22 | 6, 20, 38, 45, 53, 57, com outro sorteio de profissionais | **7,83** | 5,57 | 6,46 | 1, 1, 1, 1, 1, 1 |
| 21 e 22 juntas (12 grades, 12 juízes) | | **7,50** | 5,85 | 6,79 | 1º lugar em 9 de 12 |

**Leitura:**
- Passou no critério nas duas rodadas.
- A rodada 22 sorteou profissionais mais fracos (metade de cima 6,46). Mesmo na rodada 21, com os mesmos quadros e uma metade de cima de 7,12, passou.
- A diferença da rodada 20 para a 21, com os mesmos quadros, foi de 6,33 para 7,17. A mudança veio do núcleo em faixas, do brilho menor e da cor no acerto.
- O defeito que ainda aparece é "o núcleo branco estoura". Mas agora ele aparece também em profissionais de nota 8.

**O que isso vale:** é o juiz automático dizendo que o quadro parado está no nível dos profissionais. Não mede tempo nem integração no jogo, e não substitui o olho do dono (seção D da skill).

### Teste de movimento (`validador/rodada_mov.py`) e v13

O teste de quadro parado não mede o tempo. Montei um teste de **movimento**:
- cada linha da grade é uma tira de 6 quadros em sequência;
- cada grade tem 1 tira nossa e 5 profissionais (tiradas dos GIFs de origem do banco);
- cada grade vai para um juiz separado, que julga fases, evolução da forma, acerto como evento e dissipação;
- **passa se** a nossa nota for maior ou igual à média das 3 melhores tiras profissionais de cada grade.

| Rodada | Versão | Nossos | 3 melhores profissionais | Todos | Lugar (de 6) | Defeito que o juiz apontou |
|---|---|---|---|---|---|---|
| m1 | v11, recorte seguindo a bola | 5,50 | 6,50 | 5,50 | 3, 5, 4, 4, 3, 2 | "a bola só pulsa, nunca é lançada" (o fundo andava com a bola: falha do teste) |
| m2 | v12: fundo fixo, disparo próprio, quadro em negativo | 5,83 | 6,78 | 5,57 | 2, 3, 2, 4, 4, 3 | acerto pequeno, "estrela genérica", não se quebra |
| m3 | v13: domo que racha e vira lascas | **7,67** | 7,22 | 6,13 | 1, 1, 1, 1, 3, 3 | anel um pouco geométrico |
| m4 | v13, outros fundos e outros profissionais | **7,67** | 6,94 | 6,10 | 1, 1, 1, 1, 5, 1 | anel e lascas "limpos demais" |

E o quadro parado da v13 (rodada 23): **7,33** contra 6,88 da metade de cima, lugares 1, 4, 1, 1, 2, 2.

**O que mudou da v11 para a v13** (`energia/luz.py`, `compoe_luz.py`, `folha_v13.png`):
1. **Disparo próprio** (`luz.py boca`): cone de cunhas grossas para a frente, sem bola. Antes era o desenho do acerto em tamanho menor.
2. **Voo:** a bola estica na direção do voo, alternando 2 esticamentos.
3. **Contato:** 1 quadro em negativo (a tela invertida, puxada para o azul).
4. **Acerto como evento (estouro Kanada):**
   - o miolo some em 3 quadros;
   - vira um **domo** chapado azul com aro claro;
   - o domo **racha** num anel quebrado;
   - o anel vira **lascas** angulares de 3 e 4 pontas, que voam e encolhem.

**Defeito que sobra** (aparece em 4 das 6 grades da m4): o anel e as lascas parecem "geométricos, limpos demais". O próximo passo seria uma quebra mais orgânica, com lascas de tamanhos mais variados e fumaça.

### v14: quebra orgânica (lascas 3-3-3 e fumaça Kanada)

Contra o defeito que sobrou na v13 ("anel e lascas geométricos, limpos demais"):
1. **Lascas pela regra 3-3-3:** 4 grandes e lentas (vida de 9 quadros), 7 médias (7 quadros), 12 pequenas e rápidas (5 quadros). Cada tamanho tem a sua cor: azul, ciano e ciano claro.
2. **Fumaça chapada Kanada:** sólida, em 2 tons (azul-escuro com luz em cima), lenta. Sobe um pouco e some **por erosão**, quebrando em pedaços; não desbota. A fumaça **não brilha**: fica fora do brilho da energia.
3. **Anel rachado mais irregular:** um harmônico a mais na borda enquanto racha.

| Rodada | Nossos | 3 melhores profissionais | Todos | Lugar (de 6) |
|---|---|---|---|---|
| m5 (v14) | **7,83** | 6,39 | 5,40 | 1º nas 6 |
| m6 (v14, outros fundos e profissionais) | **8,17** | 6,39 | 5,20 | 1º nas 6 |

**Leitura:**
- Nas 4 rodadas de movimento da v13 e da v14 (24 grades), o nosso efeito ficou em 1º lugar em 21.
- Os defeitos que sobram:
  - "a viagem é curta": a tira só mostra 1 quadro de voo;
  - "as lascas ainda são um pouco duras".

**Quadro parado da v14 (rodada 24):**
- Quadros 20, 38, 50, 54, 62 e 70, cobrindo voo, domo, lascas e fumaça.
- Nossos **7,00** contra 7,00 da metade de cima dos profissionais (todos: 6,00): passa no limite.
- Notas: 8, 8, 8, 8, 8 e **2**. O 2 foi o quadro 70, o fim da dissipação ("quase sem efeito, só um arco fino"). Sem ele, a média seria 8,0.
- Nota: o banco profissional usa o quadro de maior efeito de cada GIF. Um quadro de fim de dissipação sempre perde nessa comparação.
- Os 5 quadros de pico ficaram em 1º ou 2º lugar.

### v15 e v16: o efeito no jogo, com o adversário à vista

O juiz cego manda ignorar os personagens, então **não mede se o efeito esconde o lutador**. No cenário do jogo, a v14 cobria 95 a 98% do adversário nos quadros do domo, e ainda 47% no quadro 62. A fumaça parecia "pedras escuras" e o adversário não reagia ao golpe.

**v15:**
- domo menor e mais curto;
- menos lascas, menores;
- fumaça menor e mais clara;
- o adversário recua (knockback) e fica por cima do estouro (85%) a partir do 3º desenho.

**v16:** o estouro volta a ser grande, mas só por 2 desenhos, e abre já no 2º. O anel é grosso e afina. As lascas são maiores e saem de mais longe e mais rápido.

| Rodada | Nossos | 3 melhores profissionais | Todos | Lugar (de 6) |
|---|---|---|---|---|
| m7 (v15) | 7,00 | **7,33** | 5,73 | 1, 3, 3, 2, 4, 2: **reprova** |
| m8 (v16) | **7,00** | 6,89 | 6,13 | 1, 2, 1, 5, 2, 3: passa no limite |

**Leitura:**
- Liberar o adversário custa nota no juiz cego. Os 6 juízes da m7 deram o mesmo defeito: "anel fino, lascas esparsas, impacto sem peso".
- A v16 recupera parte da nota. O defeito que sobra é o mesmo, mais fraco: "arcos de impacto finos", "some sem quebrar em pedaços".
- A v14 continua mais forte no juiz (8,17), mas tapa o lutador.
- A escolha entre o tamanho do acerto e enxergar o adversário é do dono, no vídeo.

**v17:**
- arcos de impacto bem mais grossos;
- lascas maiores e com vida mais longa;
- fumaça longe do centro, em volta do adversário e não em cima.

Corrigi também um erro na montagem: os 4 últimos desenhos da dissipação nunca entravam (o corte era em `f<=13`). Por isso o efeito "sumia de repente".

| Rodada | Nossos | 3 melhores profissionais | Todos | Lugar (de 6) |
|---|---|---|---|---|
| m9 (v17) | 7,00 | 7,17 | 5,97 | 3, 2, 1, 2, 1, 5 |

**Leitura:**
- A v15, a v16 e a v17 tiraram exatamente 7,00. A barra dos profissionais varia entre 6,89 e 7,33 conforme a rodada.
- Com o adversário livre, o efeito fica **empatado com a metade de cima dos profissionais, dentro do ruído do juiz**. Mais rodadas de parâmetro não separam sinal de ruído.
- O que decide daqui pra frente é o olho do dono no vídeo, e não o juiz.

## Juiz no jogo e garantia de formato e animação (v18 a v24)

O dono disse: "melhorou na cor e brilho, mas animação e formato ainda estão longe". O juiz de movimento pequeno (C2) dava 7 a isso, então troquei por um **juiz no jogo**: `validador/rodada_jogo.py` e `placar_jogo.py`, com tiras de 6 quadros no cenário, com o rival, 2 versões nossas e 4 profissionais por grade e um juiz por grade. Ele dá 2 notas: `vfx` (forma e animação) e `leitura`. Mais as medidas objetivas de `validador/medidas.py`. Regras e números estão na skill `vfx-anime-pro`, seção 10.

| Rodada | Versões (A contra B) | A: vfx / leitura | B: vfx / leitura | Profissionais (vfx) | 2 melhores por grade |
|---|---|---|---|---|---|
| j1 | v14 contra v17 | 5,33 / 6,00 | 5,17 / 6,33 | 7,29 | 8,42 |
| j2 | v18 contra v17 | 5,17 / 7,83 | 5,17 / 6,33 | | |
| j3 | v19 contra v18 | 6,00 / 5,17 | 5,50 / 6,67 | | |
| j4 | v20 contra v19 | **6,17** / 6,67 | 5,67 / 5,67 | 6,83 | 8,00 |
| j5 | v21 contra v20 | 5,67 / 6,33 | 5,83 / 6,50 | 6,50 | 7,83 |
| j6 | v22 contra v21 | 5,00 / 5,83 | 5,17 / 6,33 | 6,46 | 7,75 |
| j7 | v23 contra v22 | **5,67** / 6,67 | 5,17 / 7,00 | 6,92 | 8,08 |
| j8 | v24 contra v23 | 4,83 / 6,00 | 4,83 / 6,33 | 6,58 | 7,50 |
| j9 | v25 contra v24 | **5,83** / **6,83** | 5,67 / 6,17 | 5,92 | 6,92 |
| j10 | v26 contra v25 | 5,67 / 6,50 | 5,67 / 6,67 | 6,17 | 7,50 |

**O que entrou em cada versão** (gerador `energia/acerto.py`, montagem `energia/compoe_luz.py`):
- **v18:** o acerto anima dentro da pausa (`segurado` caiu para 0,05). Antes, congelado, dava 0,11.
- **v19:** núcleo que muda de família, crescente de espessura assimétrica e lascas como sólidos 3D.
- **v20:** camada de trás e da frente; estrela menor.
- **v21:** raios com ângulos novos a cada desenho; lascas em agulha.
- **v22:** crescente com borda dura em 3 tons, quebra progressiva e passa atrás do rival a partir do 3º desenho.
- **v23:** quadro de impacto em tinta, com linhas de velocidade e o rival posterizado. Foi a **única mudança que ganhou na mesma grade**: 3 vitórias e 3 empates, e todos os juízes disseram "o quadro de mangá funciona".
- **v24:** o núcleo racha em cunhas que voam, em vez de desbotar; brilho largo só na pausa.
- **v25:** havia um **erro**: a ponta do golpe passava da borda do cel de 440 px e era cortada reta. Era isso o "retângulo branco duro" e o "feixe chapado" dos juízes.
  - Agora o cel tem 600 px e a ponta mais longa é limitada, então afina dentro do quadro.
  - Ganhou 1 grade e empatou 5. A queixa do retângulo sumiu.
- **v26:** a lâmina que atravessa virou um elemento próprio, pela pesquisa `sokonfx/pesquisa_vfx_pro/10_feixe.md`:
  - largura variável e bordas independentes que fervem;
  - 4 faixas cel e núcleo ondulado fora do centro;
  - riscos deslizando;
  - fim com cauda que solta e corpo que racha;
  - atrás do rival a partir do 2º desenho.
  - Empatou com a v25 nas 6 grades.

**Leitura:**
- **Ruído:** a mesma v23 tirou 5,67 na j7 e 4,83 na j8. A mesma v20 tirou 6,17 e 5,83.
  - Com esse ruído (cerca de ±0,8), mudança pequena não aparece. Só conta o que ganha **na mesma grade**.
- **Placar:** subimos de cerca de 5,2 para uma faixa de 5 a 6 (5,67 a 5,83 na v25 e na v26). Na j9 e na j10 a distância para a média dos profissionais caiu para 0,1 a 0,5. Os profissionais variam de 5,9 a 7,3 conforme a rodada, e os 2 melhores de cada grade de 6,9 a 8,4.
  - Ainda não passa.
- **Defeito do feixe:** a queixa do feixe logo depois do clarão ("retângulo chapado") era a ponta cortada na borda do cel, corrigida na v25.
- **O que sobra na v26**, espalhado e sem um defeito dominante:
  - "dissipação em bolinhas genéricas";
  - "desenhos 3 e 4 parecidos";
  - "cobre o tronco".
- **Mancha azul:** a queixa da "mancha azul macia que só desbota" caiu na v24 (o núcleo racha), mas ainda aparece.
- **Medidas no trecho do acerto, v24:**
  - `muda_forma`: 0,79 (profissional de 0,50 a 0,76);
  - `solidez`: 0,46;
  - `segurado`: 0,15, só na cauda. Sobram a agulha que escapou e poucas lascas em 2s; o núcleo muda a cada desenho.
