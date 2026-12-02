# Frente 5: o que separa o VFX profissional do amador

Fontes principais: as tópicos de crítica do realtimevfx, a VFX Apprentice (resumo do guia de VFX do LoL), os textos da Riot e o 80.lv. As URLs estão em cada item.

## Critério de avaliação (15 categorias)

| # | Categoria | Profissional | Teste rápido |
|---|---|---|---|
| 1 | Propósito | uma mensagem clara; a área visível é a área de acerto | quem não conhece sabe dizer a ação e o peso? |
| 2 | Escala | tamanho, brilho, duração e pausa crescem com o peso do golpe | fraco, forte e super lado a lado mostram 3 níveis? |
| 3 | Hierarquia | o primário tem o valor mais alto, borda nítida e é opaco; o secundário tem valor mais baixo, menos opacidade e formas mais simples e borradas | apertando os olhos, sobra 1 ponto que salta? |
| 4 | Valor | o corpo em tons médios; o pico só no clarão do acerto; sem 0% nem 100% | em tons de cinza ainda lê, com 1 pico só? |
| 5 | Forma | assimétrica, com espessura variada; a forma combina com a intenção (agressivo = angular) | espelhando o quadro, alguma coisa muda? |
| 6 | Detalhe | primeiro as formas grandes; detalhe com moderação; borda dura misturada com borda macia | apertando os olhos, aparecem 2 ou 3 formas grandes? |
| 7 | Tempo | antecipação → pico cedo → dissipação, com fases que se sobrepõem e contraste entre calma e explosão | ao passar quadro a quadro, sobra ar morto? |
| 8 | Fim | quebra em pedaços que se afastam e encolhem; cada peça sai numa hora | os últimos 30% quebram ou só desbotam? |
| 9 | Movimento | regra 3-3-3 (3 tamanhos, 3 velocidades, 3 ritmos); sai rápido e freia | tudo morre no mesmo quadro? |
| 10 | Cor | 1 tom dominante, com o complementar só como detalhe; o tom muda ao longo da vida; a fumaça tingida | existe 1 tom dominante? |
| 11 | Contraste com o fundo | camada de baixo escura ou saturada atrás do núcleo claro | lê no cenário mais claro e no mais escuro? |
| 12 | Integração | poeira, detritos e luz no entorno; julgado dentro do jogo | funciona numa luta com outros efeitos na tela? |
| 13 | Contenção | "menos é mais"; o momento antes do golpe fica limpo; lê sem o bloom | tirando um elemento, melhora? |
| 14 | Processo | tempo e composição resolvidos num rascunho cinza antes do estilo | o rascunho cinza sozinho já tem força? |
| 15 | Ofício 2D de anime | animação limitada, poses seguradas, smear entre poses distantes, quadro de impacto de cerca de 1 quadro; estilo Kanada com retas, ângulos fortes e tempo irregular | cada desenho segurado lê como pose forte? |

## Os 30 erros mais comuns e a correção

1. **O efeito não diz o que faz.** Definir propósito, elemento principal e medidas antes de animar.
2. **A intensidade não combina com a importância.** Escalar tamanho, valor e duração pela importância.
3. **A mesma pausa e o mesmo clarão para todo golpe.** A 60 quadros por segundo: fraco 2 a 4 quadros, forte 6 a 10, super 12 a 18.
4. **O visual não bate com a área de acerto, ou tapa o alvo.** Área visível igual à área de acerto; impacto pequeno o bastante para enxergar o personagem.
5. **Sem antecipação, ou antecipação desproporcional.** Juntar energia aos poucos.
6. **Tempo linear.** Separar ativação, acúmulo, disparo e consequência.
7. **Todas as fases com a mesma duração.** Dar a cada fase o seu tempo.
8. **Quadros mortos entre as fases.** A próxima fase começa antes de a anterior sumir.
9. **Golpe que demora para aparecer e sumir.** "Comece com vida bem curta."
10. **Efeito que fica demais.** "Se parece longo, está longo demais." Termina quando a mensagem foi dada.
11. **Efeito cortado de repente.** Ter uma saída, ou deixar um elemento secundário ficando.
12. **Primeiros quadros sem força.** Sprites de clarão pontudos no 1º e no 2º quadro.
13. **Clarão longo**, que "parece interface de atordoamento". Usar 1 a 2 quadros, junto com a pausa e o som.
14. **Polir antes de o tempo funcionar.** Fazer o rascunho cinza primeiro.
15. **Desbotar tudo pela opacidade.** Usar erosão, ou quebrar em formas menores que se afastam e encolhem.
16. **Tudo morrendo no mesmo quadro.** Vidas sorteadas.
17. **Sem hierarquia entre primário e secundário.** Primário claro e nítido; secundário mais apagado, transparente e simples.
18. **Branco e preto puros espalhados.** Tons médios no corpo; o pico só no clarão; conferir em tons de cinza.
19. **Ruído fino em todo lugar.** Formas grandes primeiro, depois o detalhe.
20. **Camadas de alfa demais empilhadas, virando "papa".** Usar formas pintadas à mão, e não ruído.
21. **Nível de detalhe diferente entre os elementos.** Igualar o detalhe e a resolução.
22. **Simetria, linhas paralelas, espaçamento igual.** Variar, mesmo que pouco.
23. **Núcleo redondo de bolota, estouro que não parece explosão.** Mais pontudo e radial; faíscas finas que esticam e viram pontos.
24. **Forma que contradiz a intenção.** Agressivo é angular; cura é macia.
25. **Forma parada.** A forma sempre evolui; a borda da frente é a mais clara e nítida.
26. **Partículas uniformes, formando um "domo crescendo".** Sortear velocidade, tamanho e giro; vários jatos em cone; regra 3-3-3.
27. **Sem movimento secundário ou consequência.** Faíscas que ficam e fumaça que assenta.
28. **Cor parada ao longo da vida, fumaça cinza, complementar meio a meio.** Mudar o tom ao longo da vida, tingir a fumaça e manter um dominante.
29. **Efeito que some em fundo claro (só aditivo).** Camada escura por baixo, borda saturada mais escura e núcleo claro.
30. **Exagerar e julgar fora do contexto.** Testar no jogo, com vários efeitos na tela e em todos os cenários.

## Notas de anime 2D

- **Estilo Kanada:** retas, ângulos fortes e tempo irregular (https://animetudes.com/2021/07/09/the-kanada-style-now/).
- **Xrd:** animação limitada para ficar claro (https://gdcvault.com/play/1022031).
- **Smear:** liga poses distantes; smear demais confunde.
- **Em luta, o tempo fica preso ao quadro do dano.**

## Checklists publicados

- **Guia de VFX do LoL (Riot, 2017):** clareza, menos poluição, tema, encanto (https://www.vfxapprentice.com/blog/10-league-of-legends-vfx-design-tips).
- **GDC 2017 "Visual Effects Bootcamp":** forma e área, contraste e foco, cor e identidade, tempo e ameaça.
- **Critérios da Riot ao atualizar VFX:** área de acerto, depois leitura, depois ruído, depois brilho.
- **"Revisão de uma hora" (gamineai):** primeiro contato, início da pausa, pico do clarão e som com no máximo 1 quadro de diferença; refazer o teste com o dobro de inimigos.
- **vfxdoc:** regra 3-3-3; envelope ADSR; antecipação de pelo menos 0,25 s quando o jogador precisa perceber.
