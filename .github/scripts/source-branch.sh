#!/usr/bin/env bash
# Descobre a branch que originou o push na main e imprime o nome (vazio se
# não der para saber, o que vira minor no next-version.sh).
#
# 1) PR associado ao commit (cobre merge commit, squash e rebase), pela API
#    do GitHub: precisa de REPO, SHA e GH_TOKEN.
# 2) Primeira linha da mensagem do commit (MESSAGE):
#    "Merge pull request #N from owner/<branch>", "Merge branch '<branch>'"
#    ou "Merge remote-tracking branch '<branch>'".
#
# Para os testes: PR_BRANCH (mesmo vazia) substitui a consulta à API.
set -euo pipefail

if [ -n "${PR_BRANCH+set}" ]; then
  branch="$PR_BRANCH"
else
  branch="$(gh api "repos/$REPO/commits/$SHA/pulls" --jq '.[0].head.ref // empty' 2>/dev/null || true)"
fi

if [ -z "$branch" ]; then
  first_line="$(printf '%s\n' "${MESSAGE:-}" | head -n1)"
  case "$first_line" in
    "Merge pull request #"*)
      branch="$(printf '%s' "$first_line" | sed -E 's|^Merge pull request #[0-9]+ from [^/]+/||')"
      ;;
    "Merge branch '"* | "Merge remote-tracking branch '"*)
      branch="$(printf '%s' "$first_line" | sed -E "s|^Merge (remote-tracking )?branch '([^']+)'.*|\2|")"
      ;;
  esac
fi

echo "$branch"
