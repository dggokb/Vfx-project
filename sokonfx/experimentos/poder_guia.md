# Como um poder lançado de jogo de luta funciona e deve parecer

Pesquisa de 02/12, feita para o dono antes de recomeçar os poderes do zero. Junta fontes da Capcom (SF6), da Arc System Works (Guilty Gear) e da Riot (League of Legends); de artistas de VFX em tempo real (realtimevfx, 80.lv); de animação de efeitos (Gilland, modulação de taxa de quadros); e o relatório do projeto `reports/VFX de luta estilo anime.md`.

## 1. Um poder é uma sequência de 4 peças, não uma bola

A Capcom, em SF6, divide o Hadoken em **acúmulo → lançamento → voo → impacto**, cada um como peça separada ([Capcom R&D](https://www.docswell.com/s/CAPCOM_RandD/538NVE-RE2023)). Cada partícula vive três tempos: **aparece, mantém, some**. Os artistas de fora repetem a mesma divisão (carga, voo, impacto) ([80.lv](https://80.lv/articles/creating-stylized-combat-vfx-in-the-zelda-style/); [80.lv](https://80.lv/articles/how-to-design-and-animate-a-fireball-vfx-in-unreal-engine-5)).

| Peça | Quando, no golpe | O que comunica | Regra |
|---|---|---|---|
| Acúmulo | quadros de início (startup) | "vai sair um poder", e quando | Vai de **forma grande e fraca para pequena e forte**. Termina num **clarão curto logo antes do disparo**, para o rival saber o momento ([realtimevfx](https://realtimevfx.com/t/feedback-fighting-game-character-super-move/9250)). |
| Lançamento (boca) | o quadro em que a bola nasce | força, direção | Estouro curto na mão, com forma própria e pontas na direção do tiro ([Game Developer](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite)). |
| Voo | ativo, em loop | o que é, para onde vai, o tamanho do que acerta | Cabeça + corpo + rastro (abaixo). |
| Impacto | no acerto ou na defesa | que acertou e com que força | Clarão de 2 a 3 quadros, estouro que some por volta do quadro 10, riscos até o 16 ([relatório do projeto](../../../game-luta-gpt/reports/VFX%20de%20luta%20estilo%20anime.md)). |

**Velocidade não é uniforme:** a carga não pode desacelerar ("vira câmera lenta"); o mais rápido fica no fim, no disparo ([realtimevfx](https://realtimevfx.com/t/feedback-fighting-game-character-super-move/9250)).

## 2. O projétil em voo: cabeça, corpo e rastro, com uma hierarquia

- **A frente é o que machuca, então ela é o foco.** Ali ficam o valor mais claro **e** o mais escuro (o maior contraste), a cor mais saturada e o detalhe mais nítido. O rastro só reforça o tema: é secundário, com valor mais baixo, menos opaco e mais simples ([Riot, parte 1](http://realtimevfx.com/t/anatomy-of-a-league-of-legends-missile-part-1-creating-areas-of-focus/11614); [VFX Apprentice](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)).
- **"Se tudo é importante, nada é importante"** ([Riot, parte 1](http://realtimevfx.com/t/anatomy-of-a-league-of-legends-missile-part-1-creating-areas-of-focus/11614)). Um ponto só de máxima atenção.
- **Velocidade se lê pela ponta da frente.** Claro pico colado a um escuro na borda dianteira: "o olho persegue a silhueta da frente". A outra forma de mostrar velocidade é o borrão ou esticamento da forma ([VFX Apprentice](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)).
- **Valores:** nada de preto 0% nem branco 100% no corpo; o corpo fica em tons médios; o branco quase total é reservado ao clarão instantâneo e ao miolo da frente ([VFX Apprentice](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips)).
- **Base escura por baixo** para o poder não sumir em cenário claro (Arc System Works, rastro de Strive, no relatório do projeto).

## 3. Forma e tamanho dizem a força e a área

- Mais forte = **maior, mais claro, formas mais pontudas, tempo que chama mais atenção**. Um super não pode ter o tamanho de um especial comum ([Riot, parte 2](https://realtimevfx.com/t/anatomy-of-a-league-of-legends-missile-part-2-what-are-we-communicating-with-our-vfx/13062)).
- A forma precisa dizer **o que é e para onde vai num relance**. Pontas para a frente marcam direção; formas redondas marcam área; linhas radiais puxam o olho ao centro ([Game Developer](https://gamedeveloper.com/design/vfx-as-game-design-tools-the-ludology-of-vfx-in-god-of-war-ragnarok-and-halo-infinite)).
- **A parte visível que parece machucar tem que ser a que machuca.**
  - Em jogo de luta, o efeito fica "ligeiramente maior que a área de acerto", e o mais próximo dela possível, para nunca ser injusto (diretor de Rivals of Aether 2, [80.lv](https://80.lv/articles/creating-a-sequel-to-indie-fighting-rivals-of-aether-in-unreal-engine)).
  - O rastro e o anel não podem parecer perigosos se não acertam ([realtimevfx](https://realtimevfx.com/t/fighting-game-character-vfx-showcase-feedback/9498)).
  - A Arc dessatura o que já não tem área de acerto.
- **Efeito grande atrás dos lutadores, efeito fino na frente**, para não esconder o personagem (Arc, relatório do projeto).
- **Identidade:** cada personagem traz uma expressão nova na forma, no movimento ou no efeito (Arc). Cor sozinha não diferencia: a forma vem do golpe.

## 4. Tempo de animação de efeito

- **Animação limitada:** desenhos segurados, sem interpolação. Na Arc, cada pose fica de 1 a 4 quadros (a 60 por segundo), com tempos diferentes por pose; reduzir quadros de algo liso "parece 3D perdendo quadros". O **movimento** do projétil pela tela é liso (60 por segundo), mas o **desenho** dele troca em passos (relatório do projeto).
- **Variar a taxa é a ferramenta**, não um defeito ([Wave Motion Cannon](https://wavemotioncannon.com/2016/12/31/an-introduction-to-framerate-modulation/); [Animation Obsessive](https://animationobsessive.substack.com/p/a-subtle-art-with-visceral-power)):
  - **de 1 em 1** (24 desenhos por segundo): o estouro do disparo e a explosão. "A recompensa depois de uma grande antecipação."
  - **de 2 em 2** (12 por segundo): o voo normal.
  - **de 3 em 3 ou mais** (8 por segundo): peso, carga pesada, o choque elétrico que "estala" no acerto.
  - Elementos secundários numa taxa diferente da do núcleo (núcleo de 2 em 2, brilhos de 1 em 1).
  - Tudo na mesma taxa enfraquece a ação. A mistura de segurados 2-4-2-3 é o que dá força.
- **Curva do efeito:** antecipação curta → pico de valor e saturação **no primeiro quarto da vida** → dissipação suave. Tempo linear "mata" o efeito; efeito que fica demais esconde o rival ([VFX Apprentice](https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips); [80.lv](https://80.lv/articles/creating-a-sequel-to-indie-fighting-rivals-of-aether-in-unreal-engine)).
- **Escala não basta:** "se você usa escala em todos os elementos, fica com cara de barato" (Ogawa, Arc). Parte das camadas precisa trocar de forma, por desenhos novos ou por erosão.
- **Explosão (Gilland, a 24 por segundo):** o 1º quadro é igual em toda explosão, o 2º encolhe, do 3º ao 6º vem a expansão violenta, e o 7º e o 8º trazem um quadro em negativo e depois um preto e branco.

## 5. Erros de iniciante citados pelas fontes

1. Tudo igualmente claro e detalhado, sem um foco.
2. Efeito parecendo machucar onde não machuca, ou menor que a área de acerto.
3. Carga em câmera lenta, sem um sinal claro de disparo.
4. Tempo linear e tudo na mesma taxa de desenho.
5. Animar só com escala, giro e opacidade.
6. Efeito que fica tempo demais e tampa o rival.
7. Camadas transparentes demais empilhadas, que viram uma "papa" ilegível.
8. Bordas e emendas duras de malha, ou cortes onde não devia.

## 6. O que isso diz das tentativas anteriores (autocrítica)

- **Fogo, água, gelo e raio:** começaram pela física do elemento, não pela peça do golpe (acúmulo, disparo, voo, impacto). Faltou o foco: tudo tinha o mesmo peso. Isso explica o "infantil" e o "não parece golpe".
- **Flecha:** a forma aprovada tinha o foco certo, a ponta branca na frente. As animações quebraram justamente a regra 5: escala sozinha, depois peças que só esticavam. Também faltava dizer que a ponta da frente é o que manda na leitura.
- **Mecha:** o problema foi de comunicação. A pesquisa não resolve isso; o método de opções numeradas resolve.

## 7. Como aplicar no próximo poder

Um passo por vez, com o dono escolhendo entre opções lado a lado:

1. **Voo, parado:** a silhueta, com a cabeça como foco, o corpo e o rastro secundário.
2. **Voo, em loop:** o desenho da cabeça troca de 2 em 2 e os brilhos de 1 em 1. Parte das camadas troca de forma; não é só escala.
3. **Lançamento:** estouro de 1 em 1, na direção do tiro, com 3 a 6 desenhos.
4. **Acúmulo:** de grande e fraco para pequeno e forte, com clarão antes do disparo.
5. **Impacto:** clarão de 2 a 3 quadros, estouro até o quadro 10, riscos até o 16, por cima da pausa de acerto.
6. **No jogo:** conferir a área de acerto contra o desenho e o tamanho contra o personagem, gravado em vídeo.
