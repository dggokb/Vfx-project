# Elementos pela física (30/11)

Fogo, água, gelo e raio no Arcadia, na pintura das camadas aprovada (três tons recortados chapados: base escura,
corpo, luz; halo por baixo). `node fisica.cjs <fogo|agua|gelo|raio> saida.json` gera o efeito; `render.cjs` desenha.
A bola "voa" para a direita: o vento relativo empurra o que é leve para trás.

- **Fogo:** o ar quente sobe (gravidade negativa) e é arrastado para trás; turbulência curl com base calma e ponta
  rasgada (turbRamp); línguas alinhadas à velocidade; quente embaixo e no centro (o tom claro vive pouco), frio nas
  pontas (o escuro vai mais longe); brasas subindo.
- **Água:** pesada e coesa: massa que gira e ondula devagar (força para o centro + giro lento, turbulência lenta, o
  recorte funde as gotas numa massa), gotas que se soltam da borda, alongadas na direção do voo e caindo.
- **Gelo:** sólido, parado: prismas fixos em volta do núcleo (rastros de lados paralelos que fecham em ponta e
  param), grandes e pequenos; a face clara é só uma faixa de um lado; brilho piscando; só a névoa fria se mexe,
  pesada, descendo e indo para trás.
- **Raio:** instantâneo: cada arco é uma linha quebrada de quinas secas (caminho de pontos sem curva, que troca de
  forma de uma vez com chave "hold"), preenchida de uma vez por partículas coladas: aparece inteiro, fica 1-2 quadros
  e some; pedaços de tamanho e ângulo irregulares e um galho saindo do meio do arco; núcleo pisca. (O zigue-zague do
  motor não serve: vira curva, porque gira a direção aos poucos.)
