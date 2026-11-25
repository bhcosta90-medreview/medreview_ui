#!/usr/bin/env bash
# Testes do package-changed.sh e do latest-tag.sh.
# Uso: bash .github/scripts/package-changed.test.sh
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

latest() { TAGS="$1" bash "$dir/latest-tag.sh"; }
changed() { TAGS="${3-v1.0.0}" CHANGED_FILES="$2" bash "$dir/package-changed.sh"; }

assert "latest-tag: sem tags" "" "$(latest "")"
assert "latest-tag: mantém o v" "v0.10.0" "$(latest $'v0.9.0\nv0.10.0\nv0.2.0')"
assert "latest-tag: mistura com e sem v" "1.0.0" "$(latest $'v0.9.0\n1.0.0')"
assert "latest-tag: ignora pré-release e fora do padrão" "v1.0.0" "$(latest $'v1.0.0\nv2.0.0-beta.1\nrelease\nv1.2\n01.5.0')"

assert "sem tags: primeira versão" "true" "$(changed "" "README.md" "")"
assert "componente" "true" "$(changed "" "src/components/Button/MButton.vue")"
assert "tokens" "true" "$(changed "" "src/tokens/palette.ts")"
assert "só story" "false" "$(changed "" "src/components/Button/MButton.stories.ts")"
assert "só teste" "false" "$(changed "" "src/components/Button/MButton.spec.ts")"
assert "story e componente" "true" "$(changed "" $'src/components/Button/MButton.stories.ts\nsrc/components/Button/MButton.vue')"
assert "package.json" "true" "$(changed "" "package.json")"
assert "lockfile" "true" "$(changed "" "pnpm-lock.yaml")"
assert "vite.config.ts" "true" "$(changed "" "vite.config.ts")"
assert "tsconfig" "true" "$(changed "" "tsconfig.json")"
assert "gerador do themes.css" "true" "$(changed "" "scripts/build-theme-css.ts")"
assert "docs e CI" "false" "$(changed "" $'README.md\nCLAUDE.md\n.github/workflows/release.yml')"
assert "Storybook e Tailwind do Storybook" "false" "$(changed "" $'.storybook/preview.ts\ntailwind.config.ts\npostcss.config.js')"
assert "outros scripts" "false" "$(changed "" $'.github/scripts/next-version.sh\n.github/scripts/package-changed.sh')"
assert "nada mudou" "false" "$(changed "" "")"
assert "arquivo com src no meio não conta" "false" "$(changed "" "docs/src/x.ts")"

if [ "$failures" -gt 0 ]; then
  echo "$failures teste(s) falharam"
  exit 1
fi
echo "todos os testes passaram"
