# Gerar efeito de anime 2D por código: o método "3D para 2D" no Blender sem tela (02/12)

## Por que este método

Uma semana de tentativas montando a forma com peças 2D (partículas, chamas e triângulos do Arcadia) deu efeitos "infantis" ou "amadores". A pesquisa mostrou que o efeito de anime profissional feito por máquina não é montado com peças 2D. Ele é **3D com sombreamento toon, renderizado como 2D**:

- A Arc System Works modela fumaça, chama e clarão em 3D, sem luz real, com o sombreado chapado na textura ([4Gamer](https://www.4gamer.net/games/216/G021678/20140714079/), no relatório `reports/VFX de luta estilo anime.md` do jogo).
- Os cursos de efeito de anime fazem o mesmo: Houdini e Nuke com Toon Color Shader de 3 regiões (claro, médio e sombra, em cores chapadas), contorno tirado do alfa, retime exagerado e "obake" ([Kate Xagoraris](https://www.katexagoraris.com/creating-3d-to-2d-vfx-tips); [Voxyde, Anime FX in Houdini & Nuke](https://voxyde.com/workshops/anime-fx-in-houdini-nuke/); [DoubleJump, Anime Impact FX](https://www.doublejumpacademy.com/workshops/anime-impact-fx)).
- No Blender, explosões de anime procedurais usam o mesmo princípio ([Simon3D, via BlenderNation](https://www.blendernation.com/2022/04/10/anime-explosion-smoke/); [Kristof Dedene, via Lesterbanks](https://lesterbanks.com/2020/10/create-anime-style-explosion-effects-in-blender/)).
- Desenho de anime: a fumaça é feita de círculos sobrepostos que crescem uns dentro dos outros; o fogo é breve e vira fumaça; a sequência é clarão, bola de fogo crescendo, nuvens de fumaça e dissipação ([AnimeOutline](https://www.animeoutline.com/how-to-draw-explosions-smoke-fire-step-by-step/)).
- Erosão: um ruído vira máscara do alfa e o limiar é animado; a fumaça grossa e opaca dá sombra forte e definida ([Blender Artists](https://blenderartists.org/t/how-to-make-near-perfect-toon-stylized-smoke-with-proper-fade-disintegration-in-2-9/1286548); [Vimeo, toon explosions](https://vimeo.com/64150083)).

O Blender 5.3 roda aqui como módulo Python (`pip install bpy` num ambiente separado), sem tela e sem placa de vídeo, no Cycles por CPU. Em 4 núcleos, 16 desenhos de 512 px saem em cerca de 5 s.

## A receita (`explosao.py`)

1. **Forma:** um cacho de esferas separadas (24, de 6 tamanhos), cada uma com relevo de ruído (Displace com Clouds, força 0,18). Esferas separadas, e não bolhas que se fundem (metaball), porque cada esfera precisa da própria meia-lua de sombra. Com metaball virou uma massa só.
2. **Sombra chapada sem luz real:** emissão cuja cor vem de uma rampa CONSTANTE (4 faixas) sobre N·L.
   - L é uma direção fixa, de cima, da esquerda e da frente.
   - Um ruído 4D (escala 1,8, peso 0,7) quebra a linha da sombra.
   - O miolo quente é a "frente" (1 − Facing do Layer Weight), somada à luz só enquanto é fogo.
3. **Fogo → fumaça:** as 4 cores da rampa passam de fogo para vermelho escuro e daí para fumaça, entre os quadros 6 e 12. Não há degradê intermediário bege.
4. **Erosão:** 0,55 × ruído + 0,6 × (1 − Facing) > limiar. As bordas somem primeiro, e o limiar sobe do quadro 11 até o fim.
5. **Peças de impacto:**
   - clarão branco (esfera chapada) nos quadros 0 a 2;
   - 11 espinhos radiais (cones de 4 lados, chapados), que crescem em 3 quadros e afinam até sumir no 7.
6. **Ritmo:** de 1 em 1 nos quadros 0 a 8 e de 2 em 2 depois, numa base de 24 por segundo.
7. **Base escura:** contorno vermelho-escuro (60, 8, 8), do alfa dilatado em 7 px, por baixo. É a camada de base escura do estilo aprovado.

`c_000.png` a `c_022.png` são os desenhos finais, com fundo transparente e o número do quadro no nome.

## Como reproduzir

    python3 -m venv blender_env && blender_env/bin/pip install bpy==5.3.0
    blender_env/bin/python explosao.py -- /pasta/de/saida

## Próximos efeitos com a mesma receita

A mesma receita vale para o resto: mudar a forma, a rampa e o tempo.

- **Bola de energia:** núcleo de esferas e uma cauda de cones que ficam para trás.
- **Acerto:** espinhos e anel.
- **Poeira:** esferas baixas e largas, cinza-areia.
- **Aura:** chamas (cones torcidos) em volta.
