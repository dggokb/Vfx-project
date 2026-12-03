# Repintar (gerador "Anime repintado")

O movimento do efeito nasce no Sōkon FX (simulação de fluido ou forma por código). Um modelo de imagem
treinado em anime repinta cada quadro **fora do HTML**: são 4 GB e minutos de CPU, não cabem no navegador.
A folha repintada volta para o Sōkon FX, que faz o resto (recorte pela máscara do movimento, corte duro que
sobe com o tempo, trava de paleta, export para o jogo).

1. No Sōkon FX, efeito **Anime repintado**: escolha a forma e a variação e toque em
   **Baixar a entrada para repintar (.zip)**.
2. Aqui (Linux ou macOS com git, cmake, g++, Python 3 com Pillow, uns 5 GB):
   ```
   ./preparar.sh
   python3 repintar.py repintar_explosao_11.zip
   ```
   Cerca de 1,6 min por desenho de 768 px em 4 núcleos (explosão: 16 desenhos; faísca: 8).
3. De volta no Sōkon FX, carregue o `..._repintado.png` em **Folha repintada** e exporte para o jogo.

| Peça | Licença |
|---|---|
| [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp) (compilado no `preparar.sh`) | MIT |
| [Animagine XL 4.0](https://huggingface.co/cagliostrolab/animagine-xl-4.0) + [Hyper-SDXL](https://huggingface.co/ByteDance/Hyper-SD) 4 passos, GGUF Q8 ([este arquivo](https://huggingface.co/SearchingMan/animagine-xl-4.0-opt-hyper4-GGUF)) | CreativeML Open RAIL++-M: uso comercial permitido, com as restrições de uso do parágrafo 5 e do anexo A; sem crédito obrigatório nas imagens |
| [TAESD XL](https://huggingface.co/madebyollin/taesdxl) | MIT |

O que já foi aprovado e reprovado nesta receita (03/12) está no `docs/DIARIO.md`.
