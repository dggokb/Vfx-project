# Frente 2: como os estúdios de jogo de luta fazem VFX 2D e anime

38 buscas (inglês e japonês), cerca de 35 páginas lidas.

**Bloqueados:**
- entrevistas Unreal de GG Strive e GBVS;
- slides da GDC 2015 do Motomura;
- CGWORLD vol.214 (estudo de caso de efeito do Xrd, só impresso);
- a palestra de efeitos de Strive do Kazuya Ogawa (CGWCC2021).

**Fontes:** [P] primária; [S] secundária (wiki com dado medido ou extraído, imprensa).

**Não há fonte primária** de quantos quadros tem a folha da faísca, nem das cores oficiais de defesa. O que existe é tempo, orçamento e regra.

## 1. Pausa de acerto (hitstop) por força

**SF6, Ryu** [S, medido]: https://wiki.supercombo.gg/w/Street_Fighter_6/Ryu/Data

| Golpe | Hitstop (quadros) |
|---|---|
| Leves | 9 |
| Médios | 11 |
| Fortes | 13 |
| Hadoken (qualquer) | 8 |
| OD Hadoken | 9 por acerto |
| Shoryuken LP/MP | 15 |
| Shoryuken HP | 20 |
| Tatsu | 15 por acerto |
| Drive Impact | 25 |
| Drive Reversal | 20 |
| Shinku Hadoken | 8 × 5 |
| Shin Hashogeki nível 1/2/3 | 18 / 20 / 23 |

- O Punish Counter ganha pausa extra (Manon: 11 → 14).

**GG Strive** [S]: https://www.dustloop.com/w/GGST/Frame_Data
- Níveis 0 a 4: hitstop 11/12/13/14/15; blockstun 9/11/13/16/18.

| Contra-ataque no Strive | Hitstop | Câmera lenta | Extra |
|---|---|---|---|
| Very Small | normal | nenhuma | nenhum |
| Small | normal | 11 | nenhum |
| Mid | 21 | 25 | nenhum |
| Large | 31 | 35 | zoom de câmera |

- Contra-ataques maiores têm visual e som mais dramáticos.
- P e K → Small; S, H aéreo e 5D → Mid; H no chão e 2D → Large; projéteis → sempre Very Small.

**Outros:**

| Jogo | Hitstop por nível | Notas |
|---|---|---|
| GBVSR [S] | 10/10/12/14/16 | Contra-ataque soma +2/+2/+4/+8/+12 |
| DBFZ [S] | 6/8/11/14/16 | |
| Marvel Tōkon [S] | 7 a 12 | |

**Smash Ultimate** [S]:
- `⌊(dano×0,65+6)×mult⌋`, com teto de 30;
- elétrico ×1,5; escudo ×0,67.

**Sakurai** [S de P]:
- a pausa cresce com o dano até um teto;
- **projétil tem menos pausa**;
- os dois congelam juntos;
- **o defensor vibra**: de lado no chão, para cima e para baixo no ar, começando grande e diminuindo;
- vibra mais com a câmera longe;
- a caixa de dano não vibra;
- o atacante vibra um pouco;
- há uma mistura de 4 quadros da pose de susto para a de dano durante a pausa.

**Skullgirls** [S]: depois do clarão de super, o defensor entra em pausa (menos quando é super de projétil).

**Consenso:** projétil tem menos pausa que golpe.

## 2. Cor como significado (estado)

- **Strive:**
  - Instant Block: o defensor pisca branco e aparece "JUST!".
  - Dust: brilho vermelho na partida.
  - Roman Cancel por cor:

    | Cor | Quando | Congela | Câmera lenta |
    |---|---|---|---|
    | Azul | neutro | 20 | 59 |
    | Vermelho | em acerto ou defesa | 25 | 39 |
    | Roxo | outros usos | 20 | 19 |
    | Amarelo | saindo da defesa | 12 | nenhuma |

- **DBFZ:**
  - contra-ataque: o rival pisca vermelho, mais "Counter!";
  - Dragon Rush: clarão verde no quadro 7;
  - recuperação (tech): pisca branco.
- **GBVSR:** Instant Block pisca branco com "Just!"; vitória no choque mostra "Crush!".
- **Skullgirls:**
  - faíscas verdes (Undizzy) e vermelhas (IPS);
  - "recovery spark" depois de combo de 3 ou mais acertos sem queda;
  - acerto em armadura: clarão e pausa.
- **SF6:** Drive Rush com aura verde.
- **KOF XV:** o Ash é o único com chama verde (identidade).
- **Padrão:**
  - **branco** = defesa bem feita;
  - **vermelho** = perigo, contra-ataque, regra quebrada;
  - **verde** = recurso do sistema e investida.

## 3. Projéteis

- **SF6** [P]: o Hadoken é feito de peças separadas (acúmulo, lançamento, voo em loop, impacto). O RE ENGINE cria emissores em eventos de partícula (faíscas ao bater no cenário). https://www.docswell.com/s/CAPCOM_RandD/538NVE-RE2023
- **Choque no DBFZ:**
  - durabilidade por nível; nível igual perde 1 acerto cada; o maior tira 1 do menor sem perder;
  - as caixas desligam no quadro do choque;
  - projétil não choca com golpe.
- **GBVSR:** golpe contra golpe de mesmo nível dá Clash (os dois podem cancelar); nível diferente dá "Crush!".

## 4. Super e efeitos de tela

- **Skullgirls:** o clarão de super para o tempo, dá zoom no atacante e mostra o retrato ao fundo; a barra é gasta no clarão.
- **GBVSR:**
  - "Superflash" é uma pausa breve na partida de todo Skybound Art.
  - O Ultimate deixa o jogo 50% mais lento do quadro 3 por 15 quadros, avançando de 2 em 2 (menos a animação do clarão).
- **Strive:** contra-ataque Large dá zoom; o Roman Cancel solta um anel de choque em volta do personagem.
- **SF6, Shin Shoryuken** [P]:
  - várias peças e etapas;
  - um efeito de "soco no queixo na frente da câmera" que acompanha a câmera;
  - imagens remanescentes do Lightning Kick com StretchBlur e stencil (nunca amostram o fundo).
- **Tekken 8** [P]: efeitos podem ignorar a câmera lenta, com uma velocidade mínima contra a pausa súbita; dt normalizado em 1/60.
- **Rivals of Aether** [P]: cada efeito de acerto tem `pause` e `pause_timer` próprios (congela separado do personagem).
- **Impact frame amador no UE5:** 12 quadros, com 7 materiais de pós-processo de 1 quadro cada.

## 5. Tamanho visual contra caixa de acerto; onde a faísca nasce

- **Rivals 2** (Anton Dessov) [P]:
  - o efeito fica "**ligeiramente maior que a caixa de acerto**, colado a ela, para nunca parecer injusto" (o oposto do jogo de um jogador só);
  - conferem quadro a quadro;
  - o efeito "não pode ficar demais nem sumir rápido demais".
- **Rivals** [P]:
  - a faísca nasce **entre o centro da caixa de acerto e a posição do rival**, com deslocamento;
  - IDs: 301 pequeno, 302 pequeno girando, 303 direcional, 304 grande, 305 sweetspot.
- **KOF XV** [P]: o efeito é preso ao modelo final e o tamanho é ajustado junto com o balanceamento do golpe.

## 6. Legibilidade: não esconder os lutadores

- **KOF XV** (Ikuta) [P]:
  - efeito forte demais atrapalha a leitura;
  - **o tamanho do efeito muda a força percebida**;
  - personagens sem efeito ganharam fumaça nos pés e ondas de choque.
- **GBVS** [P]: exagero de encenação esconde o golpe; a câmera ficou guardada para poucos golpes.
- **Rivals 2** [P]:
  - efeitos opacos recortados ("Masked") por padrão, sem brilho;
  - transparência só quando precisa de brilho, "quase nunca";
  - referência: o Smash.
- **Sakurai:** a marca de acerto importa mais com a câmera longe.

## 7. Camadas e ordem de desenho

- **RE ENGINE** [P]:
  - EmitterPriority fixa a ordem de desenho;
  - "Detonemap" por partícula (o brilho fica como o artista quis);
  - EdgeBlend pinta a borda de uma cor.
- **Rivals 2** [P]:
  - emissores ordenados por nome;
  - efeitos feitos virados para a direita, para espelhar;
  - textura de no máximo 2048, com máscaras nos canais.

## 8. Identidade do personagem e cor

- **Rivals 2** [P]:
  - um material-mestre por personagem;
  - **imagem em cinza colorida por curva de cerca de 6 cores** (o máximo é 9);
  - as skins recolorem pela paleta.
- **KOF XV:** Dolores com lama, Kula com gelo translúcido, Ash com fogo verde; formas de chama vindas da pixel art antiga.

## 9. ASW e estilo anime

- **GG Xrd** (GDC 2015): só quadros-chave, sem interpolação, câmera dinâmica.
- **Ogawa (ASW):** usa 3ds Max, Photoshop, After Effects e CLIP STUDIO; a vaga pede efeito com cara de cel e "2.5D 演出".
- **Strive (especulação no realtimevfx):** flipbooks desenhados à mão, às vezes sobre malha 3D (anel). Efeito a mais de 100 por segundo ao lado de personagem a cerca de 24 fica estranho.
- **Under Night:** corta os intermediários do golpe; um rastro liso a partir da primeira chave de recuperação esconde o salto.
- **Skullgirls:** um soco tinha que acertar em 6 quadros.

## 10. Orçamento

- **Tekken 8:**
  - 60 por segundo obrigatórios;
  - cerca de 4 ms de GPU para efeito transparente mais luz do cenário;
  - um acerto repetido reaproveita a mesma instância;
  - criação escalonada entre quadros;
  - textura mínima (de 128 para 16 px).
- **Capcom:** efeitos chegam por último; um exemplo de 2 ms.

## Síntese para jogo 2D [inferência]

- **Hitstop:** L 9, M 11, H 13; projétil cerca de 8; especial de 15 a 20; classe Drive Impact cerca de 25.
- **Contra-ataque:** pausa bem maior (21 ou 31; +12), cor vermelha, zoom nos maiores.
- **Defesa:** visual diferente do acerto; branco na defesa perfeita.
- **Faísca:** nasce entre a caixa e o rival, do tamanho da caixa ou um pouco maior.
- **Pausa do efeito:** decidir por efeito se congela durante o hitstop.
- **Projétil:** 4 peças com loop próprio, mais durabilidade no choque.
- **Super:** congela, zoom e retrato ou fundo, depois pausa forçada no defensor.
- **Identidade:** rampa de cerca de 6 cores por personagem, mais um material assinatura.
