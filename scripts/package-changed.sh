#!/usr/bin/env bash
# Diz se o pacote publicado mudou desde a última versão: imprime "true" ou
# "false". O release só cria versão nova quando é "true".
#
# - Sem nenhuma tag de versão: "true" (primeira versão).
# - Com tag: compara a tag com o HEAD. Contam os arquivos que entram no
#   pacote ou mudam o build dele:
#   - src/**, menos stories (*.stories.*) e testes (*.spec.*);
#   - package.json, pnpm-lock.yaml, vite.config.ts, tsconfig*.json e
#     scripts/build-theme-css.ts (gera o themes.css do dist).
#   tailwind.config.ts e postcss.config.js são só do Storybook.
#
# A comparação é com a última tag, não com o push anterior: se um release
# falhar, o próximo push ainda enxerga a mudança.
#
# Para os testes: TAGS (uma por linha) substitui as tags do git e
# CHANGED_FILES (um por linha) substitui o git diff.
set -euo pipefail

tag="$(bash "$(dirname "$0")/latest-tag.sh")"

if [ -z "$tag" ]; then
  echo true
  exit 0
fi

files="${CHANGED_FILES-$(git diff --name-only "$tag" HEAD)}"

while IFS= read -r file; do
  case "$file" in
    src/*.stories.* | src/*.spec.*) ;;
    src/* | package.json | pnpm-lock.yaml | vite.config.ts | tsconfig*.json | scripts/build-theme-css.ts)
      echo true
      exit 0
      ;;
  esac
done <<<"$files"

echo false
