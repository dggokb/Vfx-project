# Elementos pela física (30/11)

Fogo, água, gelo e raio no Arcadia, na pintura das camadas aprovada (três tons recortados chapados: base escura,
corpo, luz; halo por baixo). `node fisica.cjs <fogo|agua|gelo|raio> saida.json` gera o efeito; `render.cjs` desenha.
A bola "voa" para a direita: o vento relativo empurra o que é leve para trás.

- **Fogo:** o ar quente sobe (gravidade negativa) e é arrastado para trás; turbulência curl com base calma e ponta
  rasgada (turbRamp); línguas alinhadas à velocidade; quente embaixo e no centro (o tom claro vive pouco), frio nas
  pontas (o escuro vai mais longe); brasas subindo.
- **Água:** pesada e coesa: massa que gira e ondula devagar (força para o centro + giro lento, turbulência lenta, o
  recorte funde as gotas numa massa), gotas que se soltam da borda, alongadas na direção do voo e caindo.
- **Gelo:** sólido, parado: espinhos fixos em volta do núcleo (rastros que afinam e param), facetas pelos tons
  deslocados, brilho piscando; só a névoa fria se mexe, pesada, descendo e indo para trás.
- **Raio:** instantâneo: arcos em rajadas, cada um nasce quase inteiro (rápido e com freio), dura 1 a 2 quadros e some;
  zigue-zague forte (6500°/s) e galhos; núcleo pisca de tamanho.
