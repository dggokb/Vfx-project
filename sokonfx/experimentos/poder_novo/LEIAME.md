# Poder novo pelo guia (`../poder_guia.md`)

- `voo.cjs`: primeiro teste, com 4 silhuetas paradas feitas de formas simples. Ficaram "clip-art".
- `fogo.cjs`: o poder completo de fogo, em partículas do Arcadia e nas camadas de cor do estilo (escura, média, clara e branca, cada uma com corte duro). Halo e brasas ficam sem corte, como secundários.
  - **Carga (0 a 0,35 s):** fagulhas fecham para dentro da mão e o núcleo cresce. Um clarão branco de 3 quadros vem antes do disparo.
  - **Disparo (0,35 s):** estouro de chamas para a frente.
  - **Voo (0,35 a 1,05 s):** a cabeça nasce na velocidade da bola e vive pouco. O núcleo branco vai à frente, com a borda escura. A cauda são línguas secundárias que ficam para trás e sobem; as brasas se soltam.
  - **Impacto (1,05 s):** clarão de 3 quadros, estouro radial, anel de choque e brasas.
- `ritmo.cjs`: renderiza no cenário com o ritmo de anime. O desenho anda em passos: de 2 em 2 (12 por segundo) na carga e no voo, e de 1 em 1 (24 por segundo) no disparo e nos 0,25 s do impacto.
