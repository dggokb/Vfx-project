---
name: vfx-anime-pro
description: Ofício profissional de VFX 2D de jogo de luta estilo anime (não toon, não cartoon ocidental), destilado de 6 frentes de pesquisa (sakuga japonês, estúdios de luta, 撮影/composição, geração por código, critério profissional vs amador, poderes icônicos). Use ANTES de criar, gerar por código, animar, julgar ou corrigir qualquer efeito (fogo, fumaça, explosão, raio, feixe, faísca de acerto, poder lançado, super), e para validar se um efeito está profissional. Junto com vfx-luta (regras do dono) quando o efeito for para o jogo.
---

# VFX de luta 2D estilo anime: como um profissional faz

As fontes completas estão em `sokonfx/pesquisa_vfx_pro/01..06_*.md` (com links). Esta página é a regra de trabalho. **Em cada etapa, confira contra o critério da seção 9 antes de mostrar ao dono.**

## 0. Os três erros que já cometi (não repetir)

1. **Bolota de ruído.** Fazer ruído e depois cortar num limiar dá mancha sem desenho. **A silhueta vem de uma forma desenhada** (SDF, Bézier, máscara ou degradê com forma). O ruído só mexe na borda, com 0,1 a 0,3 da amplitude.
2. **Animar só com escala, giro e opacidade.** "Parece barato" (Ogawa, Arc System Works). O desenho tem que **trocar de forma** a cada pose.
3. **Brilho e degradê sujo onde devia haver 2 tons chapados.** Luz e sombra são 2 áreas; o detalhe fica só na fronteira (OLM). Degradê sujo lê como CG.

## 0b. Lições das rodadas 9 a 15 (efeito de energia)

- **Energia e luz não levam contorno escuro** (regra do dono no `AGENTS.md`: efeito é luz, sem contorno preto). O contorno azul-marinho foi lido como "toon ocidental". A borda de fora é um azul saturado luminoso que se dissolve no brilho.
- **Acerto em estrela simétrica = "POW" de quadrinho.** O acerto de anime tem direção: leque de agulhas para onde o golpe vai, crescentes de choque abrindo para a frente, lascas e faíscas no mesmo sentido.
- **Clarão não é uma bolha branca chapada.** Mesmo no quadro do clarão: núcleo branco, aro ciano, borda azul e brilho.
- **O núcleo branco é pequeno.** Se ele toma a bola, as faixas somem ("bolha borrada").
- **O juiz automático oscila e reconhece o protótipo.** Use-o para pegar defeito grave, não para dar o selo de "profissional". Ver `sokonfx/experimentos/anime_satsuei/METODO.md`.
- **Repositório público:** prévia com sprite, cenário do jogo ou quadro de terceiros não entra no commit, só fundo neutro.

## 0c. Lições das rodadas 16 a 20 (gramática da luz)

- **Energia é luz:** sem contorno escuro.
- **Núcleo:** branco pequeno e redondo, com uma faixa de tom médio claro e um aro ciano fino. Crescentes internos dão a ideia de giro.
- **Raios com hierarquia:** 1 grosso dominante e 2 ou 3 finos. Nunca todos iguais.
- **Espinhos da auréola:** cerca de 20% longos e o resto curtos.
- **Relâmpago:** o principal grosso, os galhos finos.
- **Bola:** línguas chapadas azuis por baixo e o núcleo de luz por cima (`energia/combina.py`). Foi a melhor nota.
- **Acerto:** direcional (leque de agulhas e crescentes abrindo para a frente). A estrela simétrica lê como "POW" ocidental.
- **O que fez passar** (rodadas 21 e 22, nota 7,5 contra 6,8 da metade de cima dos profissionais):
  - núcleo em **faixas chapadas visíveis** (azul, ciano, ciano claro, cada borda ondulada diferente) com uma **estrela branca angular**, e não um círculo;
  - **metade do brilho** sobre o núcleo, para ele não virar bolha;
  - **acerto com cor:** cunhas chapadas azul-saturadas em leque nos primeiros 4 quadros, mais 5 faíscas quentes de complemento.

- **Em movimento** (o que fez a v13 passar no teste de movimento):
  - o disparo precisa de um desenho próprio (cone de cunhas), não do acerto em miniatura;
  - no contato, 1 quadro em negativo;
  - o acerto não pode repetir a bola: o miolo some em 3 quadros e entra o estouro Kanada (domo chapado, que racha em anel, que vira lascas angulares que voam e encolhem);
  - a bola estica na direção do voo.
  - **dissipação (v14, 1º lugar em 12 de 12 grades de movimento):** lascas em 3 tamanhos, 3 velocidades e 3 vidas, e fumaça chapada em 2 tons que some por erosão, sem brilho.
  - **no jogo, o juiz cego não basta:** ele manda ignorar os personagens e premia o estouro que cobre tudo. Sempre medir quanto do adversário o efeito cobre, quadro a quadro, no cenário do jogo.
    - A v14 cobria 95% do adversário no domo.
    - Resolver encolhendo o domo derrubou a nota (v15: 7,00 contra 7,33).
    - O meio-termo (v16):
      - estouro grande só por 2 desenhos, abrindo já no 2º;
      - anel grosso;
      - adversário por cima a partir do 3º desenho, recuando com o golpe.

## 1. Anatomia de um efeito anime: o cel e o 撮影

- **Cel:** a forma chapada.
  - De 3 a 4 tons mais o branco, todos como **limiares deslocados do mesmo campo**, para formarem formas concêntricas.
  - Borda dura (cerca de 1 px, `fwidth`).
  - Luz e sombra em proporção de cerca de **7:3 ou 3:7** (Nagura).
  - Faixa escura de fora: só em fumaça e detrito, nunca contorno preto. **Energia e luz não levam** (seção 0b).
- **撮影 (composição) por cima:**
  - **Brilho em 3 passadas** (núcleo, corpo e halo), cada uma com cor e borrão próprios, somadas. Com L = largura do quadro:
    - núcleo: borrão de 0,3 a 0,5% de L, em Add;
    - corpo: 1 a 2% de L, em Add ou Screen, peso de 0,3 a 0,5;
    - halo: 8 a 15% de L, em Screen, peso de 0,1 a 0,2.
  - O halo tem **outra cor**, mais quente ou mais fria. Nunca um gaussiano uniforme só.
  - T光 (luz transmitida) no centro quase branco.
  - パラ (degradê suave por cima do cel) e light wrap em Lighten ou Screen (não Add) nos lutadores.
- **O efeito tem que ler sem o brilho.** Se só lê com bloom, a forma está fraca.

## 2. Forma

- **A forma (フォルム) é o que mais importa** (Yoshida).
- **Lê como silhueta chapada:** massa inclinada, com vazios de espaço negativo.
- **Assimetria e espessura variada.**
  - Largura nunca constante: `w=wMax*4q(1-q), q=u^1.6`; ponta de agulha `*(1-u^8)`.
  - Espelhando o quadro, alguma coisa tem que mudar.
- **Fogo:**
  - a base quase não mexe;
  - **curva em S vira C e volta a S**;
  - incha e estrangula;
  - pedaços se soltam, sobem, encolhem e somem;
  - **cada ponta aponta para o lado oposto ao do quadro anterior**;
  - miolo branco-amarelo e fora laranja-vermelho; o preto (fumaça) é o que sobra no fim;
  - ruído celular (Voronoi) para as línguas, não FBM.
- **Fumaça:**
  - feita de **tufos** (união de círculos, smin);
  - 2 tons por N·L com degrau;
  - contorno escuro dilatado atrás;
  - some **soltando tufos inteiros da borda e encolhendo**, nunca furando a massa.
- **Explosão:**
  - começa círculo e vai para todas as direções;
  - círculos de tamanhos misturados, nunca perfeitos;
  - **centro claro, fora escuro**;
  - esfria ao crescer: branco, amarelo, laranja, vermelho, fumaça marrom-escura;
  - explosões novas nascem dentro das velhas.
- **Raio e feixe:**
  - ângulos agudos e retas ligadas;
  - **linhas nunca se cruzam**;
  - traço grosso misturado com fino;
  - o feixe se desenha como raio; violento = mais grosso e serrilhado.
- **Faísca e estrela de impacto:**
  - espinhos com comprimentos variados puxados para longos;
  - afinam até virar agulha;
  - largura medida em distância real (código na frente 4, seção 3);
  - as grandes seguem o fluxo e as pequenas espalham ao acaso.
- **Kanada (agressivo):** retas, ângulos duros, triângulos e V. **Moderno:** manchas de cor simples sem linhas, detritos cúbicos.

## 3. Tempo (o que mais separa o profissional)

- **Base de 24 por segundo em passos.** No jogo a 60 por segundo, isso dá desenho segurado de 2 a 4 quadros.
  - `tq=floor(t*fps)/fps`, aplicado também à posição e à escala do desenho.
  - O deslocamento do projétil pela tela pode ser liso.
- **Modulação irregular:** misturar segurados (2-4-2-3; o desenho 1 em 2 quadros e o 2 em 3).
  - De 1 em 1 para o estouro e a recompensa; de 2 em 2 para o voo; de 3 ou 4 em 4 para peso e carga.
  - Elementos secundários num ritmo diferente do núcleo.
  - Tudo na mesma taxa enfraquece.
- **Curva:** antecipação curta, **pico nos primeiros 25% da vida**, dissipação com cauda.
  - Desacelerar até parar (タメ) dá peso; velocidade uniforme mata o peso.
- **Anime é mais rápido que o real:** fumaça de "3 s" vira cerca de 1,5 s.
- **Ciclos:**
  - fogo com 6 a 8 desenhos, ou 16 em loop; a chama básica tem 4 desenhos de 3 em 3;
  - quebrar a regularidade: trocar a ordem, espelhar, tirar quadros;
  - nada de "twinning" (desenhos parecidos demais);
  - o loop nunca cresce além do primeiro desenho.
- **Explosão do Kanada:** 2 desenhos, de 5 e 7 quadros (a 24 por segundo).
- **Profundidade:** o longe mais lento (de 2 em 2, alternado) e o perto de 1 em 1.

## 4. Poder lançado: 4 peças (Capcom, SF6)

| Peça | Regra |
|---|---|
| Acúmulo | de grande e fraco para pequeno e forte; carga a 120%, depois 0, depois 100%; clarão curto logo antes do disparo |
| Disparo | estouro de 1 em 1, com 3 a 6 desenhos, pontas na direção do tiro |
| Voo | cabeça (o foco: valor mais claro colado ao mais escuro, a cor mais saturada, o detalhe mais nítido), corpo em tons médios, rastro secundário mais simples e menos opaco; loop de 4 a 6 desenhos irregulares de 2 em 2 com as pontas mudando a cada quadro |
| Impacto | detalhado na seção 5 |

- **"Se tudo é importante, nada é importante"** (Riot): um ponto só de atenção máxima.
- **Tamanho = força** (KOF, Riot): o super é visivelmente maior, mais claro e mais pontudo.
- **A parte que parece machucar é a que machuca.** O efeito fica **ligeiramente maior que a caixa de acerto**, colado a ela (Rivals 2).

## 5. Acerto: é um evento, não um sprite

- **Sequência em 8 a 12 quadros:**
  - 1 a 3 quadros de clarão branco, negativo ou impact frame (preto e branco que sustenta o golpe);
  - anel que expande e se dissolve;
  - faíscas afiadas;
  - detritos;
  - fumaça sólida e lenta;
  - fim **quebrando em pedaços que encolhem e escurecem**, não desbotando.
- **Hitstop** (a 60 por segundo):

  | Golpe | Quadros |
  |---|---|
  | Leve | 9 |
  | Médio | 11 |
  | Forte | 13 |
  | Projétil | cerca de 8 (projétil tem menos pausa) |
  | Especial | 15 a 20 |
  | Muito pesado | cerca de 25 |
  | Contra-ataque | até 21 ou 31, mais zoom |

  - **O defensor vibra**: de lado no chão, para cima e para baixo no ar, começando grande e diminuindo.
  - Decidir por efeito se ele congela durante a pausa.
- **A faísca nasce entre o centro da caixa de acerto e o rival.**
- **Cor como estado:** branco = defesa perfeita; vermelho = contra-ataque ou perigo; verde = recurso. A cor do personagem é identidade (rampa de cerca de 6 cores).
- **Super:** congela, dá zoom, retrato ou fundo, depois pausa forçada no defensor.
- **Fotossensibilidade:** no máximo 3 flashes por segundo que cubram mais de 1/4 da tela, cuidado com vermelho vivo; nada de inverter a tela mais de 3 vezes por segundo.

## 6. Cor e contraste

- **1 tom dominante**; o complementar só como detalhe. O tom muda ao longo da vida; a fumaça vem tingida.
- **Valor:** o corpo em tons médios. O quase branco só no núcleo e no clarão. Sem 0% nem 100% no corpo.
- **Fundo:** uma camada escura ou saturada atrás do núcleo claro, para ler no cenário claro e no escuro.
  - **Medir em fundo neutro e no cenário mais difícil.** O cenário dourado e vermelho do jogo camufla o fogo.
- **Efeito grande atrás dos lutadores, fino na frente.** Nunca esconder o personagem. Opaco recortado é o padrão; transparência só onde precisa de brilho.

## 7. Receitas de código

O código está nas frentes 3 e 4.

- **Erosão em degrau:**
  - `erode(m,p,fe)`: as pontas finas somem primeiro;
  - `mask=floor(mask*4)/4` para a erosão "desenhada".
- **Chama:**
  - `sdUnevenCapsule` mais ruído de 2 oitavas esticado no eixo do movimento;
  - distorção zero na base e máxima na ponta;
  - faixas em 0,02 / 0,30 / 0,55 do mesmo campo;
  - círculos subtraídos que sobem para soltar as línguas.
- **Fumaça (McGuire 2D):** smin de 4 a 7 círculos, altura `sqrt(-sd/R)`, `step(0,N·L)`, contorno dilatado preto atrás, 4 variantes fixas.
- **Loop:** ruído 4D num círculo de tempo, com sementes fixas. Gerar variantes e **escolher no olho e no medidor**.
- **Ferramentas:**
  - Python numpy/OpenCV (`sokonfx/experimentos/anime_satsuei/`);
  - Blender headless;
  - Arcadia (Playwright mais SokonFX.html);
  - EffectCraft (skill `effectcraft`).

## 8. Processo

1. **Rascunho cinza primeiro:** forma e tempo sem cor nem brilho. Se não tem força em cinza, não adianta pintar.
2. Um passo por vez, na ordem da seção 4. Mostrar **opções numeradas lado a lado** e fazer **exatamente o que o dono disse** (não inventar, não mudar a forma aprovada).
3. Cor em tons chapados, depois o 撮影.
4. Validar (seção 9), corrigir o pior item, validar de novo.
5. Gravar em vídeo dentro do jogo, com 2 lutadores e outro efeito na tela.

## 9. Validar se está profissional (antes de mostrar)

**A. Critério de 15 categorias** (frente 5). Responder cada teste rápido; qualquer "não" se corrige antes:

1. Propósito.
2. Escala: fraco, forte e super mostram 3 níveis.
3. Hierarquia: apertando os olhos, sobra 1 ponto.
4. Valor: lê em tons de cinza.
5. Forma: espelhar muda alguma coisa.
6. Detalhe: 2 ou 3 formas grandes.
7. Tempo: sem ar morto.
8. Fim: quebra em pedaços.
9. Movimento: regra 3-3-3.
10. Cor: 1 tom dominante.
11. Fundo: lê no claro e no escuro.
12. Integração.
13. Contenção: tirar um elemento não melhora.
14. O cinza sozinho tem força.
15. Ofício 2D: cada desenho segurado lê como pose.

**B. Medidor** (`validador/medir.py`, num recorte centrado no efeito e em fundo neutro). Faixas da mediana dos profissionais:

| Medida | Profissional | Nosso estava em |
|---|---|---|
| Quase branco | cerca de 23% | |
| Dureza da borda | cerca de 21 | 54, "adesivo" |
| Luz do halo | cerca de 34 | |
| Compacidade | cerca de 0,13 | |

**C. Juiz cego:**
- `validador/banco_pro.py` monta o banco de quadros profissionais (fica só no scratchpad, nunca no commit).
- `rodada.py` monta grades com 12 nossos e 12 profissionais embaralhados. `rodada_fundos.py` faz o mesmo com o nosso efeito sobre fundos profissionais, para esconder o cenário do jogo; renderize antes com `energia/compoe.py <saída> <fundos> <quadros>`. Tudo no scratchpad.
- **Use `rodada_um.py`** (desde a rodada 17): cada grade tem 1 quadro nosso e 7 profissionais sorteados, e cada grade vai para um subagente juiz separado. Com 12 nossos na mesma grade, o juiz penaliza a repetição: o mesmo quadro profissional tirou 9 numa grade e 5 noutra. As versões `rodada.py` e `rodada_fundos.py` ficaram só como histórico.
- Um subagente independente dá nota de 1 a 10 mais o defeito; `placar.py` compara.
- **Passa se a média nossa for maior ou igual à média da metade de cima dos profissionais.**
- O juiz oscila de uma rodada para outra: usar os defeitos que se repetem, não um palpite isolado.
- Parei em cerca de 5,5 contra cerca de 7 tentando ajustar paleta. **O que falta é a seção 2 e a 3** (forma desenhada e tempo modulado), não mais cor nem brilho.

**C2. Juiz de movimento** (`validador/rodada_mov.py`, desde a m1): tiras de 6 quadros em sequência, 1 nossa e 5 profissionais por grade, um juiz por grade, **fundo parado** (`FIXO=1`). Passa se a nota nossa for maior ou igual à média das 3 melhores. Sem esse teste, um efeito pode passar no quadro parado e falhar no tempo: a v11 tirou 7,5 parada e 5,5 em movimento. A v13 passou nos dois (movimento 7,67 contra 7,22 e 7,67 contra 6,94; parado 7,33 contra 6,88).

**D. Quem decide é o dono, em vídeo.** Gosto não se resolve trocando de modelo. Se ele achar feio mesmo passando no A, no B e no C, pedir um alvo visual dele em vez de girar rodadas.

## 10. Garantia de formato e animação (pedido do dono: "melhorou na cor e brilho, mas animação e formato ainda estão longe")

Cor e brilho não garantem forma nem animação. Antes de mostrar, cada item abaixo precisa de um **teste que se roda**, não de opinião.
Pesquisa por trás: `sokonfx/pesquisa_vfx_pro/07_forma.md`, `08_animacao.md`, `09_como_fazer_por_codigo.md`. Gerador que aplica tudo: `energia/acerto.py`.

**Medidas objetivas** (`validador/medidas.py`, máscara das luzes; banco de 153 GIFs profissionais):

| Medida | O que pega | Profissional (p25 / mediana / p75) | Regra |
|---|---|---|---|
| `segurado` | desenho parado (hold morto) | 0 / 0,012 / 0,059 | ≤ 0,06. A v17 congelava na pausa do acerto; a v18 em diante dá 0,05 |
| `muda_forma` | a forma muda entre desenhos ou só escala | 0,50 / 0,64 / 0,76 | entre 0,50 e 0,76 |
| `solidez` | borda recortada ou bolha redonda | 0,54 / 0,61 / 0,65 | não passar de 0,70 (bolha) |

**Forma: o que tem que estar no desenho**
- F1. Pontas de comprimento cauda-longa (Pareto), ângulos irregulares e 60 a 70% da massa para o lado do golpe. Uma estrela de pontas iguais lê como "cata-vento de clip-art" (todos os 6 juízes da j6).
- F2. O núcleo muda de **família**, não de tamanho: espinhos, depois espinho mais lóbulo, depois redondo com furos radiais, depois pedaços, depois grãos.
- F3. O crescente tem frente grossa, rabo fino e borda dura em 3 tons (frente branca, corpo ciano, rabo azul). O brilho é curto. Ele quebra em pedaços que afinam nas pontas e se afastam um a um. Brilho largo e uniforme lê como "névoa azul genérica".
- F4. As lascas são sólidos 3D finos (agulhas) com a face clara trocando de lado. As grandes ficam perto e lentas, as pequenas vão longe e rápidas, e 1 a 3 escapam. Lasca redonda lê como "gelo" ou "pedra".
- F5. Fumaça: círculos de tamanhos variados, a grande engolindo a pequena, poucas bolas. Muitas bolas do mesmo tamanho leem como "cacho de uva".
- F6. Quadro de impacto em tinta: fundo preto, linhas de velocidade irregulares saindo do acerto, rival posterizado (só as luzes em branco, para a pose ler) e efeito em branco puro. Estrela branca sobre cinza chapado lê como placeholder.

- F7. A lâmina ou feixe (`10_feixe.md`) tem raiz pinçada, barriga, cabeça maior e ponta. As bordas de cima e de baixo têm ruído próprio. Por dentro vão 3 ou 4 faixas cel com núcleo branco ondulado fora do centro, e riscos que deslizam para frente. No fim, a casca encolhe rápido e o corpo racha em 3 a 6 pedaços desiguais com o arco invertido. Bordas paralelas mais um degradê leem como "barra" ou "retângulo".
- F8. **Nada encosta na borda do cel.** Teste: a coluna e a linha da borda do alfa devem estar vazias em todo tick. Uma ponta cortada pela borda vira uma "barra chapada", foi o erro da v24.

**Animação: o que tem que acontecer no tempo**
- A1. O efeito anima **dentro** da pausa do acerto: só os lutadores congelam. Teste: `segurado` ≤ 0,06.
- A2. Nenhum desenho repete nem só escala. Os raios e o leque ganham **ângulos novos** a cada desenho. Erro da v20: o leque fixo, só crescendo, lia como "quadros 3 e 4 iguais".
- A3. As camadas correm em relógios defasados: faíscas em 1s, núcleo e lascas em 2s, fumaça em 3s. A tela nunca para inteira.
- A4. A cor esfria em patamares: branco, ciano, azul, azul escuro.
- A5. Os trajetos saem rápidos e freiam (ease-out). Os pedaços só encolhem no fim.
- A6. Ordem das camadas: a faísca fica na frente do rival durante a pausa. A partir do 3º desenho, a massa e a onda vão para trás dele (85%), o que mostra que atravessou e libera o tronco. Faíscas, raios e lascas continuam na frente.

**Juiz no jogo** (`validador/rodada_jogo.py <rodada>` e `placar_jogo.py <rodada>`):
- Tiras de 6 quadros no cenário do jogo, com o rival, nos quadros 24, 45, 48, 52, 58 e 66. Cada grade tem 2 versões nossas (`VA`, `VB`) e 4 profissionais, e cada grade vai para um juiz separado.
- Duas notas por linha: `vfx` (forma e animação) e `leitura` (enxergar quem apanha).
- O juiz pequeno de movimento (C2) era brando demais: dava 7 para o que o dono achou longe. Este concorda com o dono.
- **Ruído:** a mesma v23 tirou 5,67 numa rodada e 4,83 na outra, e os profissionais variaram de 6,46 a 7,29. Uma mudança só conta se ganhar da versão anterior **na mesma grade** em 2 rodadas seguidas.
- **Placar até a v24** (tabela em `METODO.md`):
  - nossos de 5 a 6, profissionais de 6,5 a 7, os 2 melhores por grade de 7,5 a 8,4;
  - mudanças que ganharam na mesma grade: o quadro de impacto em tinta (F6) e a ponta sem corte (F8);
  - nas rodadas j9 e j10, nossos 5,7 a 5,8 contra profissionais 5,9 a 6,2 (os 2 melhores por grade, 6,9 a 7,5).

## 11. Forma fina (corte, raio) no Arcadia: o que o dono decidiu e o que o motor faz (03/12)

- **Regra do dono:** desenho do Codex (ou de qualquer IA) é só **referência para olhar**. Animar o desenho dele direto
  foi reprovado ("vc animou oq o codex mandou, n usou como referência"). O efeito é montado no Arcadia, dentro do Sōkon FX.
- **Repintar com modelo de imagem** (Animagine) serve para massa (explosão, fumaça, faísca), não para forma fina:
  o modelo ignora o arco.
- **Corte aprovado** (`sokonfx/vendor/arcadia/sokon/corte_anime.json`; o script que gera os números fica fora do repositório):
  - 3 rastros (`render:'trail'`) no mesmo caminho (`em.path`, `mode:'both'`, `along:'start'`, `aim:'tangent'`,
    `lock:1`), um por tom (ciano, ciano claro, branco puxado para dentro), com `sizeOT` em crescente e pontas
    convergindo no mesmo nó;
  - **pré-rolagem**: o traço nasce antes do 0 (`start` negativo) e anda devagar. O rastro grava 1 ponto a cada
    1/60 s, então traço rápido sai em ângulos. A espessura (`sizeOL` pela vida) deixa o quadro 0 fino e engrossa no 1 e no 2;
  - racha em fatias (rastros curtos nascendo ao longo do arco, `aim:'tangent'`) e estilhaços `shard` em 3 tamanhos;
    brilho (`glowL`) só nos primeiros quadros.
- **Limites do caminho com `lock`:** perde velocidade em cada quina (use `flow` igual à velocidade para recuperar);
  quina acima de ~90° inverte a velocidade e o traço empaca; cantos saem levemente arredondados.
- **Raio:** 2 rodadas no Arcadia não passaram ("não parece raio"). Com caminho por partícula, a quina dura de
  raio não sai. Se voltar a ele, o próximo passo é um traço de quina dura no Arcadia (desenhar os nós direto, ponta
  afiada, qualquer ângulo), e só com pedido do dono.
- O controle **Direção** do Sōkon (padrão −15°) gira o modelo: compare com a referência em 0°.
