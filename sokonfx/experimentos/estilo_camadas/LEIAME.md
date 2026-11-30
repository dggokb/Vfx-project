# Estilo de camadas de cor (aprovado pelo dono em 30/11)

"As camadas estão certas, vamos manter essas camadas como nosso estilo." Tirado da referência que o dono mandou
(arte de efeitos LIGHTSOUL, esfera azul; a imagem é de terceiros e não fica no repositório) e aprovado numa bola
simples (`bola_camadas.py`, python3 + Pillow + numpy; `REF=caminho/da/referencia python3 bola_camadas.py`).

Ordem das camadas, de fora para dentro, todas chapadas e de borda dura:

1. **Base escura dominante** (marinho `#0a0a5a`, ~25% da referência): a massa e o contorno.
2. **Faixas de um tom vizinho** (roxo `#4a0ad2`) em meia-lua dentro da base.
3. **Corpo de cor** (azul royal `#1e32fa`), menor e deslocado para o lado da luz (cima e frente).
4. **Ponto de luz** (ciano `#0abefa` e ciano claro `#7af2ff`), mais deslocado e pequeno.
5. **Cortes da cor da base** em meia-lua passando por cima do corpo.
6. **Halo** suave de um tom vizinho no fundo (`#5a4ce0`), e uma luz fraca vazando das partes claras.

Pouca área clara. As cores trocam por personagem; a ordem e as proporções ficam. A forma (pinceladas varridas em
espiral, como na referência) ainda não foi decidida.
