#!/usr/bin/env bash
# Calcula a próxima versão semver a partir das tags do repositório.
#
# Uso: .github/scripts/next-version.sh <branch-de-origem>
#
# - Base: a maior tag X.Y.Z ou vX.Y.Z (pré-releases e tags fora do padrão são
#   ignoradas); 0.0.0 se não houver nenhuma.
# - Branch com um segmento "bugfix/" ou "hotfix/" (ex.: hotfix/x,
#   bhcosta90/hotfix/x): incrementa o patch.
# - Qualquer outra branch, ou branch vazia: incrementa o minor e zera o patch.
#
# Imprime a versão sem o "v". A variável TAGS (uma por linha) substitui a
# leitura do git, para os testes (repassada ao latest-tag.sh).
set -euo pipefail

branch="${1:-}"
latest="$(bash "$(dirname "$0")/latest-tag.sh")"
latest="${latest#v}"
latest="${latest:-0.0.0}"

IFS=. read -r major minor patch <<<"$latest"

case "$branch" in
  bugfix/* | hotfix/* | */bugfix/* | */hotfix/*)
    patch=$((patch + 1))
    ;;
  *)
    minor=$((minor + 1))
    patch=0
    ;;
esac

echo "$major.$minor.$patch"
