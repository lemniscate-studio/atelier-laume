#!/usr/bin/env bash
# Smoke tests après déploiement (spec §13.3) : statut, en-têtes de sécurité, noindex, vraie 404.
# Usage : scripts/smoke.sh https://atelier-laume.lemniscate.studio
set -uo pipefail
base="${1:?URL du site}"
fail=0

check() { # chemin, statut attendu
  local headers status
  # Quelques essais : la purge du CDN peut prendre quelques secondes.
  for _ in 1 2 3 4 5; do
    headers=$(curl -sS -o /dev/null -D - --max-time 15 "$base$1") && break
    sleep 5
  done
  status=$(printf '%s' "$headers" | awk 'NR==1 {print $2}')
  [[ "$status" == "$2" ]] || { echo "✗ $1 : statut $status, attendu $2"; fail=1; }
  for h in 'x-robots-tag: noindex' 'strict-transport-security:' 'x-content-type-options: nosniff' \
    'content-security-policy' 'x-frame-options: deny'; do
    printf '%s' "$headers" | grep -qi "^$h" || { echo "✗ $1 : en-tête absent ($h)"; fail=1; }
  done
  echo "· $1 → $status"
}

check / 200
check /projets/ 200
check /projets/ecole-de-saint-pierre/ 200
check /agence/ 200
check /contact/ 200
check /page-introuvable/ 404

exit $fail
