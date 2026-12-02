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
