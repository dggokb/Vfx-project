# Bola de energia do Ryūga (experimento, 29–30/11)

Bola em voo no esquema do GIF 67 que o dono escolheu no Pinterest (CGWELL, bola azul com casca de ovo). O GIF não
está no repositório (é de terceiros): fica no rascunho da sessão. Feito em camadas somadas como luz, cada uma de um
script (python3, numpy, Pillow), 16 quadros em loop, 512x512:

1. `cupula.py` — casca: corpo cheio com manchas ciano/azuis correndo para trás, arco claro na frente e duas pontas
   abrindo para fora atrás. Versão aprovada na forma (`c9`):
   `{"w":512,"h":512,"cx":312,"cy":230,"rxf":100,"ry":92,"rxc":125,"rxb":170,"abre":0.12,"pontaP":0.45,"borrao":18,"gx":2,"gy":16,"limC":0.66,"limA":0.6,"forcaGlow":0.6,"fundo":0.0}`
2. `bala.py` — fios + espinhos: a "gota de dentro"; ponta irregular e assimétrica (`fios5`):
   `{"w":512,"h":512,"cx":312,"cy":230,"rxf":100,"ry":92,"len":300,"fecha":0.58,"pManchas":0.12,"n":120,"espinhos":30,"forcaGlow":0.7,"borrao":16,"irregular":1.7,"assim":1.0}`
3. Frente: `frente.py` modo curva (`fr4`: `{"modo":"curva","ry":92,"de":-95,"ate":-5,"compMul":0.55,"abreMin":0.35,"abreMax":0.8}`)
   + `aberto.py H` (o arco do "C" na posição da 4). O dono aprovou "4 com o arco da 7 na posição da 4".
4. `junta.py saida casca 1.0 fios 0.9 frente 1.0` soma as camadas.

Conferência: `silh.py` (silhueta em negativo contra o GIF), `medir.py` (quanto de cada cor).

Reprovado pelo dono: franja de pontinhas na borda de cima; frente em leque, para dentro ou para a frente; arrasto de
riscos e de partículas; o acerto (parede, atravessar o corpo, `acerto.py` espirrando para trás). Nada disso foi para o jogo.
