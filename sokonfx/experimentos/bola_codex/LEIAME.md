# Bola de fogo com arte gerada pelo Codex (02/12)

Depois de uma semana sem efeito aprovado montando a forma com peças de código, a forma passou a vir de um desenho gerado. É o que o relatório `reports/VFX de luta estilo anime.md` já dizia: "a forma que carrega o traço precisa vir de imagem desenhada ou gerada".

- `voo_gerado.png`: folha 2x2 gerada pelo Codex (gerador de imagens, conta do dono no ChatGPT), em fundo verde.
  - O pedido seguiu o guia `../poder_guia.md`: cabeça como foco, núcleo branco na frente, línguas de cauda que mudam a cada quadro.
  - As cores seguem as camadas do estilo: base escura, faixa vizinha, corpo deslocado para a luz, ponto de luz, cortes e halo.
- `0.png` a `3.png`: os 4 desenhos recortados.
  - O halo desenhado vem misturado com o verde: tudo com G > R + 4, ou esverdeado com R < 240, sai.
  - No lugar dele entra um brilho laranja próprio, que é o alfa borrado em 18 px.
- Animação: os 4 desenhos em loop a 12 por segundo (de 2 em 2 a 24), voando reto da mão até o rival. No cenário, a escala é de 0,34.
