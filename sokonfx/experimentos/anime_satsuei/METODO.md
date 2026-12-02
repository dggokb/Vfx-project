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
