#!/bin/sh
# Swap the live container for IMAGE. The old container is kept, stopped, as
# "$CONTAINER_NAME-previous"; if the new one fails its smoke test it is removed
# and the old one is started again.
# Usage: deploy.sh IMAGE [REVISION]
set -eu
IMAGE=${1:?Usage: deploy.sh IMAGE [REVISION]}
REVISION=${2:-}
CONTAINER_NAME=${CONTAINER_NAME:-portfolio}
HOST_PORT=${HOST_PORT:-3010}
PREVIOUS="$CONTAINER_NAME-previous"

# one deploy at a time, whether from Jenkins or by hand
exec 9>"/var/tmp/$CONTAINER_NAME.deploy.lock"
flock -w 120 9

docker image inspect "$IMAGE" >/dev/null

OLD_PRESENT=false
NEW_ATTEMPTED=false
PROMOTED=false

rollback() {
    status=$?
    trap - EXIT HUP INT TERM
    if [ "$PROMOTED" != true ]; then
        echo 'Promotion failed; restoring the previous container.' >&2
        if [ "$NEW_ATTEMPTED" = true ]; then
            docker logs --tail 20 "$CONTAINER_NAME" >&2 2>/dev/null || true
            docker rm -f "$CONTAINER_NAME" >/dev/null 2>&1 || true
        fi
        if [ "$OLD_PRESENT" = true ]; then
            docker rename "$PREVIOUS" "$CONTAINER_NAME"
            docker start "$CONTAINER_NAME" >/dev/null
        fi
        [ "$status" -ne 0 ] || status=1
    fi
    exit "$status"
}
trap rollback EXIT
trap 'exit 1' HUP INT TERM

if docker container inspect "$CONTAINER_NAME" >/dev/null 2>&1; then
    docker rm -f "$PREVIOUS" >/dev/null 2>&1 || true
    docker stop -t 10 "$CONTAINER_NAME" >/dev/null
    docker rename "$CONTAINER_NAME" "$PREVIOUS"
    OLD_PRESENT=true
fi

NEW_ATTEMPTED=true
docker run -d --name "$CONTAINER_NAME" --init --restart unless-stopped \
    --read-only --tmpfs /tmp --security-opt no-new-privileges:true \
    --log-opt max-size=10m --log-opt max-file=3 \
    -p "$HOST_PORT:3012" "$IMAGE" >/dev/null
sh "$(dirname "$0")/smoke.sh" "http://127.0.0.1:$HOST_PORT" "$REVISION"

PROMOTED=true
echo "Deployed $IMAGE on :$HOST_PORT. Previous release kept as $PREVIOUS."
