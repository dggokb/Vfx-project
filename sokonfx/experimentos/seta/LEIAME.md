# Projétil-flecha (parado), a partir de uma imagem do dono

Recomeço dos poderes (02/12): começar simples e sem animar, só representar no Arcadia a imagem de referência que o dono mandou.

A referência é uma flecha de energia laranja apontando para a direita:

- um raio fino e reto atrás, branco no miolo e laranja em volta;
- a cabeça branca em ponta de V;
- lâminas brancas curtas e agulhas laranja compridas, jogadas para trás;
- brilho quente em volta.

Todas as peças são camadas de imagem: a chama (`flame`) e um triângulo (`poly` n=3) para a cabeça. O brilho é o brilho por camada (`glowL`).

- `node seta.cjs saida.json` gera o efeito.
- `node quadro.cjs saida.json 0.1 seta.png` tira um quadro com fundo cinza.

Medidas do sprite `flame` (tela de 128): a base fica na borda esquerda (x=0), a ponta em x≈110 e a altura útil é ≈52. A função `fl()` posiciona uma chama pela base, com o ângulo, o comprimento e a altura.

## Segunda montagem: peça por peça, pela medida da imagem

O dono disse "ainda diferente" duas vezes, então refiz a flecha medindo a imagem dele (279x77, ampliada 8x com grade).

- A comp é 4x a imagem. `X(x)` e `Y(y)` convertem das coordenadas da imagem.
- `ch(x1,y1,x2,y2,h)` põe uma chama da base (x1,y1) até a ponta (x2,y2), com altura h em pixels da imagem.

Estrutura medida:

- **Cabeça branca:** em forma de pipa. A frente é um triângulo afiado (ponta em 262, larga até 224, meia-altura 11). A traseira é uma chama branca para trás, mais farpas brancas que entram no laranja.
- **Asas laranja:** chamas com a base grossa escondida embaixo da cabeça e a ponta indo para trás em diagonal. São 6 de cada lado, laranja-escuro por baixo e laranja por cima.
- **Penas:** estrias finas laranja-escuro por fora, de (196,15) até (138,10) e espelhadas.
- **Raio:** uma haste laranja larga em volta (meia-altura ~10 junto da cabeça) e o miolo branco fino até x=36, com um rabicho fraco no fim.

A diferença média por canal contra a imagem caiu de 12,7 para 9,8.

## Terceira: ajuste automático pela imagem (`ajusta.cjs`)

O dono disse "ainda diferente" em tudo, então parei de ajustar no olho. O `ajusta.cjs` parte da montagem medida e mexe sozinho, em cada camada, na posição, no tamanho, na proporção, no ângulo, na cor, na opacidade e no brilho. Ele só fica com a mudança se a imagem renderizada ficar mais parecida com a referência (erro quadrático por pixel na escala da imagem, sobre o cinza 71).

- Uso: `node ajusta.cjs entrada.json saida.json segundos`. Cada rodada parte da anterior.
- Foram 4 rodadas, cerca de 30 minutos no total. O erro caiu de 1713 para 198 e a diferença média por canal, de 9,8 para 3,8.
- O resultado é `seta_ajustada.json`.

## Aprovada (dono, 02/12: "Boa é isso") e animada

A forma aprovada é a `seta_ajustada.json`. O `anima.cjs` faz dela um loop de voo: `node anima.cjs seta_ajustada.json seta_voo.json`.

- O loop dura 0,5 s, com 6 desenhos a 12 por segundo (chaves "hold", troca seca de anime) e emenda no início.
- **Chamas:** cada uma estica e encolhe com a base parada. Muda só a ponta, porque o x e o y andam junto com a escala. Cada peça tem a sua fase.
  - asas e penas: escala de 0,75 a 1,15, sobem e descem 3 px;
  - farpas brancas: de 0,85 a 1,1;
  - raio: de 0,9 a 1,08, sem subir nem descer.
- **Cabeça branca:** escala de 0,96 a 1,04.
- **Opacidade:** tremula um pouco em todas as peças.
- `quadros.cjs` tira os quadros com fundo transparente: `node quadros.cjs seta_voo.json 60 pasta`.

## Animação v2 (o dono achou a v1 "muito simples e amador")

A v1 só pulsava as peças paradas. A v2 (`anima2.cjs`) mantém a forma aprovada como base e põe movimento de VFX de jogo por cima:

- **Fluxo das asas:** lâminas laranja nascem na frente das asas e escorrem para trás abrindo, afinando e sumindo. Ficam por baixo da forma, então parecem sair de dentro dela.
- **Riscos de velocidade:** brancos e laranja correm para trás pelo raio.
- **Brasas e faíscas:** se soltam, freiam com turbulência e ficam para trás.
- **Cabeça e farpas brancas:** trocam de desenho a 12 por segundo.
- **Brilho da cabeça:** pulsa.

`voa.cjs` faz a flecha andar de verdade numa comp em escala de jogo (4000x1467, que reduzida dá 1200 de largura). As partículas nascem no mundo e ficam para trás como rastro. `cena.cjs` renderiza sobre o fundo do cenário.

## Animação v3 (`anima4.cjs`): a forma inteira se mexe

O dono, sobre a v2: "não tô vendo animação nenhuma, tô vendo uma imagem estática com luzinha". A forma parada ficava por cima e escondia o movimento.

Na v3, cada lâmina laranja da forma aprovada vive um ciclo de 0,4 s, com fases diferentes:

- nasce curta junto da cabeça;
- cresce até o tamanho aprovado;
- se solta e escorre para trás, afinando e sumindo.

As lâminas grandes têm uma cópia com meio ciclo de atraso, para cobrir o vão. As asas abrem e fecham em volta da cabeça (de -9° a +6°, com troca a cada 2 desenhos). São 24 desenhos por segundo, num loop de 0,8 s.

**Ponta da cabeça:** o dono disse "quebrou a ponta quando você animou diferente". Agora o triângulo da cabeça fica preso pela ponta e só respira para trás (escala de 0,96 a 1,04). As farpas brancas também ficam presas pela base, sem escorrer. Só o laranja escorre.

Corrigido também: as cópias das lâminas ficavam com o ângulo inválido e desenhavam no canto.

## Recomeço pela parte de fora (dono: "pega a referência de novo e faz só a parte de fora primeiro")

A v3 animada "perdeu completamente a referência", então recomecei pela imagem do dono, e só pela camada de fora: o laranja em volta, sem a cabeça branca nem o raio branco.

- O miolo branco da referência (pixels com todos os canais acima de 205) sai da conta: `ajusta_fora.cjs` só compara fora dele.
- O erro é absoluto (L1), e não quadrático, para não borrar as pontas.
- O ponto de partida são as peças laranja da aprovada, mais 12 espinhos medidos na grade 8x da imagem (as penas de cima e de baixo).
- O resultado é `fora.json`. A comparação justa recorta o mesmo miolo do nosso render.

## Camada de fora desenhada (dono: "não fazer mais como a imagem, só a parte de fora, ou seja, somente o laranja escuro")

O `escuro.cjs` faz uma camada só: laranja-escuro (206,92,28), numa silhueta com corte duro. É desenhada, não copiada pixel a pixel:

- a ponta da seta é um V (de 261 até 196, meia-altura 24);
- a haste é fina e vai para trás até x=40;
- são 6 espinhos de asa de cada lado, com a base escondida dentro do V e a ponta para trás e para fora.

Cada espinho é um triângulo (`poly` n=3) posicionado pela ponta e pelo meio da base, com a meia-largura dada (função `esp`).

### Camada de fora animada (`escuro_anim.cjs`)

O dono pediu as pontas andando da direita para a esquerda, "tipo aura de Super Saiyajin ou cabelo ao vento dos Cavaleiros do Zodíaco".

- **Parado:** a ponta em V (de 261 até 214, meia-altura 17,5), a haste e uma raiz curta das asas (4 espinhos de cada lado), que segura a massa e esconde os cantos do V.
- **Correndo:** 10 espinhos de cada lado. Cada um nasce junto do V, cresce (seno do ciclo), escorre para trás com a base indo de x=220 a x=180, abre o ângulo e balança como cabelo ao vento (±5°, 2 vezes por ciclo). Depois some lá atrás.
- As fases são espalhadas: sempre há espinhos nascendo e outros sumindo.
- O loop dura 0,75 s, com 24 desenhos por segundo e emenda no início.
- **Correção (dono: "não fazem o movimento da direita para a esquerda, você só ficou alternando o tamanho"):** agora são 7 espinhos de cada lado que andam de verdade. A base vai de x=224 a x=114, ou seja 110 px da imagem por ciclo, enquanto a asa abre de 5 para 14. O tamanho fica quase constante: só nasce nos primeiros 12% do caminho e some nos últimos 20%. A raiz parada ficou com um espinho só de cada lado.
- **Refeito (dono: "? wtf"):** as pontas andando se amontoavam no meio, abriam buracos e a forma aprovada sumia. Agora a silhueta é a aprovada (`escuro2`: o V, a haste e os 6 espinhos de cada lado). Cada espinho virou um fluxo na própria direção: duas cópias dele, com meio ciclo de diferença, correm da frente para trás ao longo do eixo do espinho. Cada cópia nasce dentro do V (com 40% do tamanho) e some na ponta. Cada espinho tem a sua fase.

### Cabelo ao vento (`escuro_cabelo.cjs`), pela referência do dono

A referência é um GIF de cabelo ao vento dos Cavaleiros do Zodíaco: 6 desenhos a 10 por segundo, com mechas longas, finas e curvas. A mecha não se solta; o que anda é a onda, da raiz até a ponta.

- Cada espinho aprovado virou uma mecha presa na raiz, dentro do V, 15% mais comprida.
- A mecha é uma corrente de 16 elipses que afinam, na mesma cor e com corte duro.
- A linha central tem uma onda que corre da raiz para a ponta: a amplitude cresce para a ponta (s^1,3), com 4 a 7 px da imagem e comprimento de onda de 0,55 a 0,8 da mecha. A fase de cada mecha é diferente.
- Animação limitada: 6 desenhos a 10 por segundo, num loop de 0,6 s que emenda.
- **Corrigido (dono: "era a referência da animação, não do movimento"):** o GIF vale para o jeito de animar (poucos desenhos segurados, 10 por segundo, mechas longas e curvas que afinam), não para a onda. O movimento continua o pedido: as pontas correm da direita para a esquerda. Em `escuro_cabelo2.cjs`, cada mecha curva desliza para trás ao longo do próprio trilho: nasce dentro do V, passa da ponta e some. São duas mechas por trilho, com meio ciclo de diferença, em 6 desenhos a 10 por segundo.
- **Pontas andando de verdade (`serra.cjs`), porque o dono disse "você só aumentou e diminuiu":** antes, o contorno ficava sempre igual e só se via a ponta crescendo. Agora são 4 pontas de cada lado, de tamanho fixo (comprimento 56, meia-largura 10). Elas nascem escondidas atrás do V e atravessam a asa inteira da direita para a esquerda (base de x=212 a x=126, abrindo de 6 para 15). Só somem no fim do caminho. Um corpo parado de asa fecha os buracos entre a haste e as pontas. São 12 desenhos a 10 por segundo.
