#!/usr/bin/env bash
# Passo "O pacote mudou?" do release.yml: grava package-changed=true|false no
# GITHUB_OUTPUT e uma linha no resumo da execução. A regra está em
# package-changed.sh. Fora do Actions, só imprime o resultado.
set -euo pipefail

dir="$(dirname "$0")"
changed="$(bash "$dir/package-changed.sh")"
tag="$(bash "$dir/latest-tag.sh")"

echo "package-changed=$changed" >> "${GITHUB_OUTPUT:-/dev/null}"

if [ "$changed" = true ]; then
  summary="### Pacote mudou desde \`${tag:-nenhuma tag}\`: versão nova"
else
  summary="### Pacote igual à \`$tag\`: sem versão nova"
fi
echo "$summary" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
echo "$summary"
