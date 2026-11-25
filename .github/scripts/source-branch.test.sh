#!/usr/bin/env bash
# Testes do source-branch.sh. Uso: bash .github/scripts/source-branch.test.sh
set -uo pipefail

script="$(dirname "$0")/source-branch.sh"
failures=0

check() {
  local description="$1" pr_branch="$2" message="$3" expected="$4" actual
  actual="$(PR_BRANCH="$pr_branch" MESSAGE="$message" bash "$script")"
  if [ "$actual" = "$expected" ]; then
    echo "ok   - $description"
  else
    echo "FAIL - $description: esperado '$expected', veio '$actual'"
    failures=$((failures + 1))
  fi
}

check "PR tem prioridade sobre a mensagem" "bhcosta90/hotfix/x" "Merge branch 'feature/y'" "bhcosta90/hotfix/x"
check "squash: PR sem mensagem de merge" "bugfix/z" "fix something (#3)" "bugfix/z"
check "merge pull request" "" "Merge pull request #12 from org/bhcosta90/hotfix/a" "bhcosta90/hotfix/a"
check "merge branch local" "" "Merge branch 'bhcosta90/feature/b'" "bhcosta90/feature/b"
check "merge branch into main" "" "Merge branch 'hotfix/c' into main" "hotfix/c"
check "merge remote-tracking" "" "Merge remote-tracking branch 'origin/feature/d' into main" "origin/feature/d"
check "só a primeira linha conta" "" $'docs: typo\n\nMerge branch \'hotfix/e\'' ""
check "push direto" "" "docs: typo" ""
check "sem mensagem" "" "" ""

if [ "$failures" -gt 0 ]; then
  echo "$failures teste(s) falharam"
  exit 1
fi
echo "todos os testes passaram"
