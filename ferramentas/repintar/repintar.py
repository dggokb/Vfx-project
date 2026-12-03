"""Repinta os quadros de entrada do gerador "Anime repintado" do Sōkon FX com o modelo anime.

uso: python3 repintar.py repintar_<forma>_<n>.zip [saida.png]

Lê o zip que o botão "Baixar a entrada para repintar" gera (16 PNGs + receita.json), repinta cada
desenho diferente uma vez (img2img, mesma semente em todos: é o que dá coerência entre quadros) e
monta a folha 4 × 4 (2048 px) que volta no campo "Folha repintada" do gerador. Rode antes o
preparar.sh. Pasta dos binários e do modelo: $REPINTAR (padrão ~/.cache/sokonfx-repintar).
"""
import sys, os, json, zipfile, hashlib, subprocess, tempfile, time
from PIL import Image

D = os.environ.get('REPINTAR', os.path.expanduser('~/.cache/sokonfx-repintar'))
LADO = 768   # resolução em que o modelo desenha (abaixo disso o SDXL perde o traço)

def main():
    entrada = sys.argv[1]
    saida = sys.argv[2] if len(sys.argv) > 2 else os.path.splitext(entrada)[0] + '_repintado.png'
    z = zipfile.ZipFile(entrada)
    receita = json.loads(z.read('receita.json'))
    nomes = sorted(n for n in z.namelist() if n.startswith('entrada_'))
    assert len(nomes) == 16, f'esperava 16 quadros, achei {len(nomes)}'
    feitos, quadros = {}, []
    with tempfile.TemporaryDirectory() as tmp:
        for i, n in enumerate(nomes):
            dados = z.read(n); h = hashlib.sha1(dados).hexdigest()
            if h not in feitos:   # quadros repetidos (desenho de dois em dois) são repintados uma vez
                ent = os.path.join(tmp, f'e{i:02d}.png'); sai = os.path.join(tmp, f's{i:02d}.png')
                with open(os.path.join(tmp, 'q.png'), 'wb') as f: f.write(dados)
                Image.open(os.path.join(tmp, 'q.png')).convert('RGB').resize((LADO, LADO), Image.LANCZOS).save(ent)
                t0 = time.time()
                subprocess.run([os.path.join(D, 'sdcpp/build/bin/sd-cli'), '-m', os.path.join(D, 'modelo.gguf'),
                    '--taesd', os.path.join(D, 'taesdxl.safetensors'), '--diffusion-fa', '--steps', '4', '--cfg-scale', '1',
                    '--sampling-method', 'ddim_trailing', '-W', str(LADO), '-H', str(LADO), '-t', str(os.cpu_count() or 4),
                    '-s', str(receita.get('semente_modelo', 5)), '--strength', str(receita['forca']),
                    '-i', ent, '-p', receita['tags'], '-o', sai], check=True, capture_output=True)
                feitos[h] = Image.open(sai).convert('RGB').resize((512, 512), Image.LANCZOS)
                print(f'quadro {i:2d} repintado em {time.time()-t0:.0f} s', flush=True)
            quadros.append(feitos[h])
    folha = Image.new('RGB', (2048, 2048))
    for i, q in enumerate(quadros): folha.paste(q, ((i % 4) * 512, (i // 4) * 512))
    folha.save(saida); print('folha:', saida)

main()
