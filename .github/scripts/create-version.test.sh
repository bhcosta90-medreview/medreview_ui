#!/usr/bin/env bash
# Testes do create-version.sh contra um repositório remoto temporário (bare).
# Uso: bash .github/scripts/create-version.test.sh
set -uo pipefail

script="$(cd "$(dirname "$0")" && pwd)/create-version.sh"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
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

git_q() { git -c init.defaultBranch=main -c advice.detachedHead=false "$@" >/dev/null 2>&1; }

# Remote com um package.json em 0.1.0 e um clone de trabalho.
git_q init --bare "$tmp/remote.git"
git_q clone "$tmp/remote.git" "$tmp/work"
cd "$tmp/work" || exit 1
git_q checkout -b main
printf '{\n  "name": "x",\n  "version": "0.1.0"\n}\n' > package.json
git_q add package.json
git_q -c user.name=t -c user.email=t@t commit -m init
git_q push origin main

run() {
  : > "$tmp/out"
  GITHUB_OUTPUT="$tmp/out" RETRY_DELAY=0 bash "$script" "$1" >/dev/null 2>&1
  sed -n 's/^version=//p' "$tmp/out"
}
remote_version() { git -C "$tmp/remote.git" show main:package.json | sed -nE 's/.*"version": "([^"]+)".*/\1/p'; }
tag_commit() { git -C "$tmp/remote.git" rev-parse "$1^{commit}" 2>/dev/null; }
main_commit() { git -C "$tmp/remote.git" rev-parse main; }

assert "primeira versão (package.json já em 0.1.0)" "0.1.0" "$(run "bhcosta90/feature/a")"
assert "tag aponta para o commit de release" "$(main_commit)" "$(tag_commit 0.1.0)"
assert "mensagem do commit" "chore(release): 0.1.0 [skip ci]" "$(git -C "$tmp/remote.git" log -1 --format=%s main)"

assert "hotfix sobe o patch" "0.1.1" "$(run "bhcosta90/hotfix/b")"
assert "package.json acompanha" "0.1.1" "$(remote_version)"

# Corrida: outro merge entra na main e o primeiro push é rejeitado uma vez.
git_q clone "$tmp/remote.git" "$tmp/other"
(cd "$tmp/other" && git_q checkout main && echo x > race && git_q add race \
  && git_q -c user.name=t -c user.email=t@t commit -m race && git_q push origin main)
cat > "$tmp/remote.git/hooks/pre-receive" <<HOOK
#!/bin/sh
[ -f "$tmp/rejected" ] && exit 0
touch "$tmp/rejected"
exit 1
HOOK
chmod +x "$tmp/remote.git/hooks/pre-receive"

assert "corrida: tenta de novo e cria a versão" "0.2.0" "$(run "feature/c")"
assert "corrida: commit de release em cima do merge concorrente" "race" "$(git -C "$tmp/remote.git" log -1 --skip=1 --format=%s main)"
assert "corrida: tag no commit de release" "$(main_commit)" "$(tag_commit 0.2.0)"

if [ "$failures" -gt 0 ]; then
  echo "$failures teste(s) falharam"
  exit 1
fi
echo "todos os testes passaram"
