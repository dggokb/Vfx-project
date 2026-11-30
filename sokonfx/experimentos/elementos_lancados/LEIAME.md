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
