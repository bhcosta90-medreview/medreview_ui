#!/usr/bin/env bash
# Testes do next-version.sh. Uso: bash .github/scripts/next-version.test.sh
set -uo pipefail

script="$(dirname "$0")/next-version.sh"
failures=0

check() {
  local description="$1" tags="$2" branch="$3" expected="$4" actual
  actual="$(TAGS="$tags" bash "$script" "$branch")"
  if [ "$actual" = "$expected" ]; then
    echo "ok   - $description"
  else
    echo "FAIL - $description: esperado $expected, veio $actual"
    failures=$((failures + 1))
  fi
}

check "sem tags, feature" "" "bhcosta90/feature/x" "0.1.0"
check "sem tags, hotfix" "" "bhcosta90/hotfix/x" "0.0.1"
check "sem tags, branch vazia" "" "" "0.1.0"
check "feature zera o patch" "v0.3.2" "bhcosta90/feature/x" "0.4.0"
check "hotfix com prefixo de usuário" "v0.3.0" "bhcosta90/hotfix/y" "0.3.1"
check "bugfix sem prefixo" "v0.3.1" "bugfix/z" "0.3.2"
check "hotfix sem prefixo" "v0.3.1" "hotfix/z" "0.3.2"
check "tag manual sem v vira base" $'v0.9.0\n1.0.0' "bhcosta90/feature/x" "1.1.0"
check "tag manual com v vira base" $'0.9.0\nv1.0.0' "hotfix/x" "1.0.1"
check "ordem numérica, não alfabética" $'v0.9.0\nv0.10.0\nv0.2.0' "feature/x" "0.11.0"
check "ignora pré-release e tags fora do padrão" $'v1.0.0\nv2.0.0-beta.1\nrelease\nv1.2\n01.5.0' "feature/x" "1.1.0"
check "'hotfix' fora de segmento não conta" "v1.0.0" "feature/not-hotfix-related" "1.1.0"
check "'myhotfix/' não conta como hotfix/" "v1.0.0" "bhcosta90/myhotfix/x" "1.1.0"

if [ "$failures" -gt 0 ]; then
  echo "$failures teste(s) falharam"
  exit 1
fi
echo "todos os testes passaram"
