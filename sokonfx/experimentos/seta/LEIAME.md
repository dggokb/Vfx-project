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
