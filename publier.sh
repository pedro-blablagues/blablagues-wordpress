#!/usr/bin/env bash
# Sends the plugin to WordPress.org. MODE=essai shows the list and sends nothing.
set -euo pipefail
SVN_URL="${SVN_URL:-https://plugins.svn.wordpress.org/blablagues}"
SRC="$(cd "$(dirname "$0")" && pwd)"
WORK="$(mktemp -d)/svn"

VERSION="$(sed -n 's/^Stable tag:[[:space:]]*//p' "$SRC/blablagues/readme.txt" | tr -d '\r')"
HEADER="$(sed -n 's/^ \* Version:[[:space:]]*//p' "$SRC/blablagues/blablagues.php" | tr -d '\r')"
[[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]] || { echo "Version illisible dans readme.txt : $VERSION"; exit 1; }
[ "$VERSION" = "$HEADER" ] || { echo "Versions differentes : readme $VERSION, extension $HEADER"; exit 1; }

svn checkout -q --depth immediates "$SVN_URL" "$WORK"
cd "$WORK"
for d in trunk tags assets; do
  if [ -d "$d" ]; then
    if [ "$d" = tags ]; then svn update -q --set-depth immediates tags; else svn update -q --set-depth infinity "$d"; fi
  else
    svn mkdir -q "$d"
  fi
done
[ ! -e "tags/$VERSION" ] || { echo "La version $VERSION est deja publiee."; exit 1; }

find trunk assets -type f -not -path '*/.svn/*' -delete
cp -r "$SRC/blablagues/." trunk/
cp -r "$SRC/fiche/." assets/
svn add -q --force trunk assets
svn status trunk assets | sed -n 's/^!  *//p' | while read -r f; do svn delete -q "$f"; done
find assets -name '*.png' -exec svn propset -q svn:mime-type image/png {} +
svn copy -q trunk "tags/$VERSION"

echo "Version $VERSION, mode ${MODE:-essai}"
svn status
if [ "${MODE:-essai}" != publier ]; then echo "Essai : rien n'a ete envoye."; exit 0; fi
[ -n "${SVN_PASSWORD:-}" ] || { echo "Le mot de passe SVN_PASSWORD manque."; exit 1; }
printf '%s' "$SVN_PASSWORD" | svn commit -m "Version $VERSION" --username blablagues --password-from-stdin --non-interactive --no-auth-cache
