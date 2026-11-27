#!/usr/bin/env bash
# Imprime o commit da última publicação bem-sucedida de um ambiente do GitHub
# (ex.: github-pages, vercel), ou nada se não houver nenhuma.
# Uso: bash .github/scripts/deployed-sha.sh <ambiente>
#
# O Actions cria um deployment para cada job com "environment"; o status mais
# recente dele é success quando o job passou. Deployments com outro status
# (failure, error, inactive, in_progress) são pulados, então um deploy que
# falhou não conta como publicado. Olha os 30 mais recentes.
#
# Falha ao consultar a API não derruba o job: imprime nada (o chamador trata
# como "nunca publicado" e publica) e avisa no log.
#
# Precisa de GH_TOKEN (permissão deployments: read) e GITHUB_REPOSITORY. Para
# os testes, DEPLOYED_SHA (mesmo vazio) substitui a consulta.
set -euo pipefail

environment="${1:?uso: deployed-sha.sh <ambiente>}"

if [ -n "${DEPLOYED_SHA+x}" ]; then
  printf '%s' "$DEPLOYED_SHA"
  exit 0
fi

repo="${GITHUB_REPOSITORY:?GITHUB_REPOSITORY não definido}"

if ! deployments="$(gh api "repos/$repo/deployments?environment=$environment&per_page=30" --jq '.[] | "\(.id) \(.sha)"')"; then
  echo "::warning::Não deu para listar os deployments de $environment; publicando." >&2
  exit 0
fi

while read -r id sha; do
  [ -n "$id" ] || continue
  if ! state="$(gh api "repos/$repo/deployments/$id/statuses?per_page=1" --jq '.[0].state // ""')"; then
    echo "::warning::Não deu para ler o status do deployment $id de $environment; publicando." >&2
    exit 0
  fi
  if [ "$state" = success ]; then
    printf '%s' "$sha"
    exit 0
  fi
done <<<"$deployments"
