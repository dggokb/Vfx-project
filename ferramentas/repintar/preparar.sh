#!/usr/bin/env bash
# Prepara a repintura: compila o stable-diffusion.cpp (MIT) e baixa o modelo e o decodificador.
# Nada disso entra no repositório (público): fica em $REPINTAR (padrão ~/.cache/sokonfx-repintar).
# Precisa de git, cmake, g++ e uns 5 GB de disco. CPU basta (cerca de 1,6 min por quadro de 768 px em 4 núcleos).
set -euo pipefail
D="${REPINTAR:-$HOME/.cache/sokonfx-repintar}"; mkdir -p "$D"; cd "$D"
SDCPP=95bb623c301d6d7ececcc70c474bec8958afe36f
if [ ! -x sdcpp/build/bin/sd-cli ]; then
  rm -rf sdcpp; git init -q sdcpp; git -C sdcpp remote add origin https://github.com/leejet/stable-diffusion.cpp
  git -C sdcpp fetch -q --depth 1 origin "$SDCPP"; git -C sdcpp checkout -q FETCH_HEAD
  git -C sdcpp submodule update -q --init --recursive --depth 1
  cmake -S sdcpp -B sdcpp/build -DCMAKE_BUILD_TYPE=Release -DGGML_NATIVE=ON >/dev/null
  cmake --build sdcpp/build -j"$(nproc)" --target sd-cli >/dev/null
fi
baixa(){ # arquivo url sha256
  if [ -f "$1" ] && echo "$3  $1" | sha256sum -c --status; then return; fi
  curl -fL -o "$1" "$2"; echo "$3  $1" | sha256sum -c
}
# Animagine XL 4.0 (Cagliostro Research Lab) + Hyper-SDXL 4 passos (ByteDance), GGUF Q8: openrail++.
baixa modelo.gguf https://huggingface.co/SearchingMan/animagine-xl-4.0-opt-hyper4-GGUF/resolve/main/animagine-xl-4.0-opt-hyper4-Q8_0.gguf \
  61fa89fdb7492ce58b574e3023bacfbf3bb791efb111e6adcdf91ecddd91f92e
# TAESD XL (madebyollin), MIT: decodifica em segundos em vez de minutos.
baixa taesdxl.safetensors https://huggingface.co/madebyollin/taesdxl/resolve/main/diffusion_pytorch_model.safetensors \
  ff4824aca94dd6111e0340fa749347fb74101060d9712cb5ef1ca8f1cf17502f
echo "pronto em $D"
