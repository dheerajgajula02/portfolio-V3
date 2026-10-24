#!/bin/sh
# Run a freshly built image on a throwaway loopback port with the production
# flags, and smoke-test it before it goes anywhere near the live container.
# Usage: candidate.sh IMAGE [REVISION]
set -eu
IMAGE=${1:?Usage: candidate.sh IMAGE [REVISION]}
NAME="portfolio-candidate-${BUILD_NUMBER:-manual}-$$"
cleanup() { docker rm -f "$NAME" >/dev/null 2>&1 || true; }
trap cleanup EXIT
trap 'exit 1' HUP INT TERM

docker run -d --name "$NAME" --init --read-only --tmpfs /tmp \
    --security-opt no-new-privileges:true \
    -p 127.0.0.1::3012 "$IMAGE" >/dev/null
PORT=$(docker port "$NAME" 3012/tcp | head -n 1 | sed 's/.*://')
if ! sh "$(dirname "$0")/smoke.sh" "http://127.0.0.1:$PORT" "${2:-}"; then
    docker logs --tail 30 "$NAME" >&2 || true
    exit 1
fi
