#!/usr/bin/env bash
# Diz se o Storybook mudou desde a última publicação bem-sucedida num ambiente
# (github-pages ou vercel): imprime "true" ou "false". Os jobs storybook e
# vercel só publicam quando é "true".
# Uso: bash .github/scripts/storybook-changed.sh <ambiente>
#
# - Sem publicação anterior (ou sem conseguir consultar): "true".
# - Commit publicado fora do histórico (ex.: force-push): "true".
# - Senão, compara esse commit com o HEAD. Contam os arquivos que aparecem no
#   Storybook ou mudam o build dele:
#   - src/**, inclusive stories, menos testes (*.spec.*);
#   - .storybook/**;
#   - package.json, pnpm-lock.yaml, tailwind.config.ts, postcss.config.js,
#     vite.config.ts, tsconfig*.json e scripts/build-theme-css.ts.
#
# A comparação é com a última publicação que deu certo, não com o push
# anterior: se um deploy falhar, o próximo push ainda enxerga a mudança.
#
# Para os testes: DEPLOYED_SHA (ver deployed-sha.sh) e CHANGED_FILES (um por
# linha, substitui o git diff).
set -euo pipefail

environment="${1:?uso: storybook-changed.sh <ambiente>}"
sha="$(bash "$(dirname "$0")/deployed-sha.sh" "$environment")"

if [ -z "$sha" ]; then
  echo true
  exit 0
fi

if [ -z "${CHANGED_FILES+x}" ] && ! git cat-file -e "$sha^{commit}" 2>/dev/null; then
  echo true
  exit 0
fi

files="${CHANGED_FILES-$(git diff --name-only "$sha" HEAD)}"

while IFS= read -r file; do
  case "$file" in
    src/*.spec.*) ;;
    src/* | .storybook/* | package.json | pnpm-lock.yaml | tailwind.config.ts | postcss.config.js | vite.config.ts | tsconfig*.json | scripts/build-theme-css.ts)
      echo true
      exit 0
      ;;
  esac
done <<<"$files"

echo false
