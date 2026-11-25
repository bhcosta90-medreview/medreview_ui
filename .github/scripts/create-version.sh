#!/usr/bin/env bash
# Cria a próxima versão na main do remote "origin" e grava version=X.Y.Z no
# GITHUB_OUTPUT.
#
# Uso: .github/scripts/create-version.sh <branch-de-origem>
#
# A partir da origin/main: calcula a versão (next-version.sh), grava no
# package.json, commita "chore(release): X.Y.Z [skip ci]", cria a tag X.Y.Z
# nesse commit e envia os dois com push atômico. Se outro merge entrar na main
# no meio do caminho, o push é rejeitado inteiro; busca de novo, recalcula e
# tenta outra vez (até 5 vezes). RETRY_DELAY (padrão 5 s) é multiplicado pela
# tentativa.
set -euo pipefail

branch="${1:-}"
dir="$(dirname "$0")"
delay="${RETRY_DELAY:-5}"

git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"

for attempt in 1 2 3 4 5; do
  git fetch --force --tags origin main
  git reset --hard origin/main

  version="$(bash "$dir/next-version.sh" "$branch")"
  echo "Tentativa $attempt: $version"

  npm version "$version" --no-git-tag-version --allow-same-version --ignore-scripts
  git add package.json
  # --allow-empty: o package.json pode já estar nessa versão (ex.: 0.1.0 no primeiro release).
  git commit --allow-empty -m "chore(release): $version [skip ci]"
  git tag -a "$version" -m "$version"

  if git push --atomic origin HEAD:main "$version"; then
    echo "version=$version" >> "${GITHUB_OUTPUT:-/dev/null}"
    {
      echo "### Versão criada: \`$version\`"
      echo "Branch de origem: \`${branch:-desconhecida}\`"
    } >> "${GITHUB_STEP_SUMMARY:-/dev/null}"
    exit 0
  fi

  git tag -d "$version"
  sleep $((attempt * delay))
done

echo "Não foi possível criar a versão depois de 5 tentativas." >&2
exit 1
