#!/bin/sh
# Smoke-test a running portfolio: the page renders, its assets and the résumé
# are served, and /version.txt reports the expected revision.
# Usage: smoke.sh BASE_URL [REVISION] [ATTEMPTS]
set -eu
BASE=${1:?Usage: smoke.sh BASE_URL [REVISION] [ATTEMPTS]}
REVISION=${2:-}
ATTEMPTS=${3:-20}

check() {
    page=$(curl -fsS --max-time 10 "$BASE/") || return 1
    echo "$page" | grep -q 'Dheeraj Gajula' || { echo "home page is missing the name" >&2; return 1; }
    asset=$(echo "$page" | grep -oE '/_next/static/[^"]+\.css' | head -n 1)
    [ -n "$asset" ] || { echo "home page links no stylesheet" >&2; return 1; }
    curl -fsS --max-time 10 -o /dev/null "$BASE$asset" || return 1
    curl -fsS --max-time 10 -o /dev/null "$BASE/dheeraj_gajula_resume.pdf" || return 1
    if [ -n "$REVISION" ]; then
        # the query string keeps Cloudflare from answering with a cached copy
        live=$(curl -fsS --max-time 10 "$BASE/version.txt?v=$REVISION") || return 1
        [ "$live" = "$REVISION" ] || { echo "serving revision '$live', expected '$REVISION'" >&2; return 1; }
    fi
}

i=1
while ! check; do
    if [ "$i" -ge "$ATTEMPTS" ]; then
        echo "smoke test failed for $BASE after $i attempts" >&2
        exit 1
    fi
    i=$((i + 1))
    sleep 3
done
echo "smoke test passed for $BASE${REVISION:+ at $REVISION}"
