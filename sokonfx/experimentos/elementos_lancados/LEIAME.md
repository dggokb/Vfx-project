# Poder lançado de cada elemento

Parte da física aprovada em `../elementos_fisica` e das camadas de cor do nosso estilo.

- `node lanca.cjs <fogo|agua|gelo|raio> saida.json` gera o efeito do Arcadia.
- `node render_largo.cjs pasta fps a.json ...` renderiza os quadros. Com `BG=imagem.png`, usa a imagem como fundo.

O emissor anda de verdade (x com chaves, da mão ao alvo). Tudo o que nasce fica no mundo, então o que é leve fica para trás sozinho, sem vento falso.

| Elemento | No voo | No alvo |
|---|---|---|
| Fogo | Chamas sobem e ficam para trás. | Estoura para todos os lados e sobe. |
| Água | Massa coesa que anda com a bola (força que anda junto). Gotas se soltam e caem. | Espirra e cai. |
| Gelo | Cristal sólido (camadas de imagem que andam e giram juntas, translúcidas). Lascas caem e a névoa desce. | Estilhaça em cacos. |
| Raio | Núcleo piscando e arcos de quina seca que estalam e somem. | Descarga de arcos grandes. |

A emissão desliga no alvo zerando a taxa, não fechando a camada, para os rastros continuarem vivos.

## Segunda versão: poder com forma de golpe (`poder.cjs`)

A primeira versão era só o elemento solto indo até o adversário. Esta tem a forma de um poder de jogo de luta, escolhida pelo dono, feita com a física do elemento:

| Elemento | Forma | Como é feito |
|---|---|---|
| Fogo | Cometa | Cabeça redonda que anda com a bola. A cauda de chamas nasce parada, fica para trás, afina e sobe; a ponta rasga. |
| Água | Projétil em espiral | Bala d'água na frente. Dois fios em hélice (y em seno, opostos) ficam no ar como esteira torcida e soltam gotas que caem. |
| Gelo | Espinhos no chão | Espinhos (camadas de imagem, três tons) brotam do chão em fileira e crescem até o adversário. Depois estilhaçam em cacos, com névoa rente ao chão. |
| Raio | Serpente | A cabeça corre em onda. O corpo é um caminho de quinas secas que muda a cada estalo. Termina em descarga no alvo. |

Uso: `node poder.cjs <fogo|agua|gelo|raio> saida.json`.

### Ajuste: corpo de golpe, tamanho e acerto

O dono marcou três problemas: não parecia golpe, o tamanho estava errado e o acerto era fraco.

- **Tamanho:** os poderes passaram a ter mais ou menos a altura do tronco do lutador, cerca do dobro de antes. Os espinhos de gelo ficaram mais largos e altos.
- **Acerto:** todos ganharam um clarão em estrela e um anel de choque (`impacto()`, nos tons cortados), além de um estouro, espirro e descarga maiores.

### Ajuste: tirar a cara infantil

O dono achou formato, desenho e pintura infantis. O diagnóstico:

- **Formas:** bolotas redondas.
- **Contorno:** o tom escuro como contorno grosso e igual em volta de tudo, cara de adesivo.
- **Pintura:** cores chapadas inteiras.

O que mudou:

- **Tons deslocados, não aninhados:** o escuro fica do mesmo tamanho, deslocado para baixo e para trás, e vira sombra de um lado só. O claro fica deslocado para cima e para a frente.
- **Fogo:** a cauda virou lâminas (stretch 1.4).
- **Acerto:** lâminas radiais em rastro que afina, no lugar de bolinhas.
- **Raio:** sem borda escura, com brilho somado em volta.
- **Água:** bala esticada no sentido do voo, com os fios mais finos.

### Ajuste: as seis camadas do estilo, com borda afiada

Agora as cabeças usam as seis camadas do estilo aprovado: base escura, faixa de tom vizinho, corpo deslocado para a luz, ponto de luz, recortes e halo. As bordas são lâminas, não bolotas.

- **Fogo:** a traseira da cabeça se abre em lâminas de chama. Os recortes escuros ficam dentro da massa e o ponto de luz tem forma de chama.
- **Água:** a bala virou um torpedo esticado, com rastros d'água finos saindo para trás.
- **Raio:** o núcleo virou uma estrela de raios curtos.
- **Gelo:** cada espinho ganhou faceta clara num lado, faixa de tom vizinho, base escura deslocada e um brilho fino em cruz na ponta quando brota.

### Ajuste: anel de choque definido

O dono achou o anel sem definição: a forma não se lia, a borda era mole e faltava contraste. Agora ele é feito de três camadas de imagem do sprite de anel, numa elipse vertical (o choque fica de frente para o golpe):

- borda escura grossa por fora, corpo e um fio de luz fino por dentro;
- borda dura, com corte;
- cresce rápido e some de uma vez.

As lâminas radiais do acerto caíram pela metade para não brigar com o anel.

### Ideia do dono (02/12): só duas camadas

O dono quer só duas camadas, uma escura e uma clara com brilho, para manter um estilo artístico próprio. O `duas.cjs` faz isso a partir do poder de seis camadas: `node duas.cjs poder_<el>.json saida.json`.

- Ficam só a camada escura (a forma inteira, embaixo) e a clara (por cima).
- A clara cresce um pouco (30%, ou 50% no raio), porque os tons do meio saíram.
- O brilho é uma cópia somada e macia da clara: as mesmas partículas, por fora do corte, porque o corte apagaria o brilho da camada. A força do brilho é 0,16 no fogo e 0,24 nos outros.
- No gelo, o reflexo dos espinhos ganha o brilho do próprio sprite.
- O anel de choque fica com a borda escura e a clara (espessura 0,13) com brilho.
