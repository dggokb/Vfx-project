# Issen (efeitos de energia) dentro do Sōkon FX

Cópia de parte do código de **ISSEN 一閃**, de Leon Lin, licença MIT (ver `LICENSE`): um curta de luta de espada
em anime desenhado só por código (Canvas2D + WebGL2).

- Origem: https://github.com/Leonxlnx/issen
- Commit copiado: `20b3fdd4a235d4bf1df8492d7f7a745d119418c3` (28/10/2026)
- Copiado, sem mudança: `core/math.js`, `core/draw.js`, `fx/lightning.js` (raio, faíscas, paletas), `fx/slash.js`
  (corte em lua crescente), `fx/impact.js` (estouro de energia, quadro de impacto) e, desde 06/12, `core/camera.js`
  (câmera 2.5D), `fx/particles.js` (faíscas, brilhos, poeira, estouro serrilhado), `fx/crystals.js` (cristais
  facetados e estilhaços) e `fx/shockwave.js` (anel de choque). Ficaram de fora o compositor WebGL, o cenário, os
  personagens, o som e os vídeos.

O `sokonfx/build.mjs` junta estes arquivos num módulo só (cada arquivo num bloco, `import` resolvido pelo caminho) e o embute no `SokonFX.html`
no lugar de `ISSEN_MODULO()`. O gerador "Energia Issen" (`src/js/09zf-gerador-issen.js`) chama as funções daqui
e faz no Canvas2D o que o compositor WebGL do Issen fazia: camada de luz somada, ganho e brilho em vários níveis.

O gerador "Erupção de cristais" (`src/js/09zg-gerador-erupcao.js`) usa os cristais, a câmera, as partículas e a onda
de choque daqui com a estrutura da lança de gelo do threejs-vfx (só ideias e números, nenhum código copiado). Como
usar os dois: skill `.claude/skills/issen-threejs`.
