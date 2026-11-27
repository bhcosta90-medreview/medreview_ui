#!/usr/bin/env bash
# Testes do storybook-changed.sh e do deployed-sha.sh (sem rede: DEPLOYED_SHA
# substitui a API e CHANGED_FILES o git diff).
# Uso: bash .github/scripts/storybook-changed.test.sh
set -uo pipefail

dir="$(dirname "$0")"
failures=0

assert() {
  local description="$1" expected="$2" actual="$3"
  if [ "$actual" = "$expected" ]; then
    echo "ok   - $description"
  else
    echo "FAIL - $description: esperado '$expected', veio '$actual'"
    failures=$((failures + 1))
  fi
}

deployed() { DEPLOYED_SHA="$1" bash "$dir/deployed-sha.sh" github-pages; }
changed() { DEPLOYED_SHA="${2-abc1234}" CHANGED_FILES="$1" bash "$dir/storybook-changed.sh" github-pages; }
# Sem CHANGED_FILES: usa o git de verdade com um commit publicado inexistente.
unknown_commit() { DEPLOYED_SHA=0000000000000000000000000000000000000000 bash "$dir/storybook-changed.sh" github-pages; }

assert "deployed-sha: usa o DEPLOYED_SHA" "abc1234" "$(deployed abc1234)"
assert "deployed-sha: DEPLOYED_SHA vazio = nenhuma publicação" "" "$(deployed "")"

assert "sem publicação anterior" "true" "$(changed "README.md" "")"
assert "commit publicado fora do histórico" "true" "$(unknown_commit)"
assert "componente" "true" "$(changed "src/components/Button/MButton.vue")"
assert "só story" "true" "$(changed "src/components/Button/MButton.stories.ts")"
assert "só teste" "false" "$(changed "src/components/Button/MButton.spec.ts")"
assert "teste e story" "true" "$(changed $'src/components/Button/MButton.spec.ts\nsrc/components/Button/MButton.stories.ts')"
assert "configuração do Storybook" "true" "$(changed ".storybook/preview.ts")"
assert "Tailwind do Storybook" "true" "$(changed "tailwind.config.ts")"
assert "PostCSS" "true" "$(changed "postcss.config.js")"
assert "package.json" "true" "$(changed "package.json")"
assert "lockfile" "true" "$(changed "pnpm-lock.yaml")"
assert "vite.config.ts" "true" "$(changed "vite.config.ts")"
assert "tsconfig" "true" "$(changed "tsconfig.json")"
assert "gerador do themes.css" "true" "$(changed "scripts/build-theme-css.ts")"
assert "docs e CI" "false" "$(changed $'README.md\nCLAUDE.md\n.github/workflows/release.yml\n.github/scripts/storybook-changed.sh')"
assert "config de lint e testes" "false" "$(changed $'eslint.config.js\nvitest.config.ts')"
assert "nada mudou" "false" "$(changed "")"
assert "arquivo com src no meio não conta" "false" "$(changed "docs/src/x.ts")"

if [ "$failures" -gt 0 ]; then
  echo "$failures teste(s) falharam"
  exit 1
fi
echo "todos os testes passaram"
