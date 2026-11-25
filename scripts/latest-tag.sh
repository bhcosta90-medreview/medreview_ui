#!/usr/bin/env bash
# Imprime a maior tag de versão do repositório, com o nome exato (com ou sem
# "v"), ou nada se não houver nenhuma.
#
# Só contam tags X.Y.Z ou vX.Y.Z; pré-releases e tags fora do padrão são
# ignoradas. A variável TAGS (uma por linha) substitui a leitura do git, para
# os testes.
set -euo pipefail

tags="${TAGS-$(git tag -l)}"

printf '%s\n' "$tags" \
  | sed -nE 's/^(v?)(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$/\2 \3 \4 \1\2.\3.\4/p' \
  | sort -k1,1n -k2,2n -k3,3n \
  | tail -n1 \
  | cut -d' ' -f4
