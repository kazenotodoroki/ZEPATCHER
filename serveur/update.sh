#!/bin/bash
# Met ZePatch a jour depuis GitHub (branche main). --force reconstruit meme sans nouveau commit.
# Si la nouvelle version ne repond pas, l'ancienne est remise en place.
set -euo pipefail
export XDG_RUNTIME_DIR=/run/user/$(id -u)
REPO=https://github.com/kazenotodoroki/ZEPATCHER.git
cd ~
new=$(git ls-remote "$REPO" refs/heads/main | cut -f1)
[ -n "$new" ] || { echo "GitHub injoignable"; exit 1; }
if [ "$new" = "$(cat .deployed-commit 2>/dev/null || true)" ] && [ "${1:-}" != --force ]; then echo "Deja a jour (${new:0:7})"; exit 0; fi
rm -rf src.new
git clone -q --depth 1 "$REPO" src.new
podman build -q -t localhost/zepatch:new -f src.new/serveur/Containerfile src.new
podman image exists localhost/zepatch:latest && podman tag localhost/zepatch:latest localhost/zepatch:previous
podman tag localhost/zepatch:new localhost/zepatch:latest
systemctl --user restart zepatch
ok=
for i in $(seq 1 30); do
  code=$(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:5080/ || true)
  case $code in 200|401) ok=1; break;; esac
  sleep 2
done
if [ -z "$ok" ]; then
  echo "La nouvelle version ne repond pas : retour a la precedente"
  podman image exists localhost/zepatch:previous && podman tag localhost/zepatch:previous localhost/zepatch:latest && systemctl --user restart zepatch
  rm -rf src.new; exit 1
fi
rm -rf src; mv src.new src
git -C src rev-parse HEAD > .deployed-commit
# le deuxieme nom est indispensable : sans lui, podman retire tous les noms, :latest compris
podman untag localhost/zepatch:new localhost/zepatch:new >/dev/null 2>&1 || true
podman image prune -f >/dev/null
echo "ZePatch a jour : ${new:0:7}"
