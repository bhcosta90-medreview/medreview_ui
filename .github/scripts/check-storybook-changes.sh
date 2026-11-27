#!/usr/bin/env bash
# Passo "O Storybook mudou?" do release.yml: grava storybook-changed (GitHub
# Pages) e vercel-changed (Vercel) como true|false no GITHUB_OUTPUT e uma
# linha por destino no resumo da execução. A regra está em
# storybook-changed.sh; cada destino compara com a própria última publicação.
# Fora do Actions, só imprime o resultado.
set -euo pipefail

dir="$(dirname "$0")"

check() {
  local output="$1" environment="$2" label="$3" changed sha summary
  sha="$(bash "$dir/deployed-sha.sh" "$environment")"
  changed="$(DEPLOYED_SHA="$sha" bash "$dir/storybook-changed.sh" "$environment")" # sem consultar a API de novo

  echo "$output=$changed" >> "${GITHUB_OUTPUT:-/dev/null}"

  if [ -z "$sha" ]; then
    summary="### $label: nenhuma publicação anterior, publica"
  elif [ "$changed" = true ]; then
    summary="### $label: Storybook mudou desde \`${sha:0:7}\`, publica"
  else
    summary="### $label: Storybook igual ao \`${sha:0:7}\`, não publica"
  fi
  echo "$summary" >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
  echo "$summary"
}

check storybook-changed github-pages "GitHub Pages"
check vercel-changed vercel "Vercel"
