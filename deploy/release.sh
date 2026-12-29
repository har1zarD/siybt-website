#!/usr/bin/env bash
# Starts the given image tag; goes back to the previous one if it does not become healthy.
set -euo pipefail
cd "$(dirname "$0")"
new="${1:?usage: release.sh <tag>}"
touch .env
old="$(sed -n 's/^TAG=//p' .env)"

use() { { grep -v '^TAG=' .env || true; echo "TAG=$1"; } > .env.new && mv .env.new .env; }

use "$new"
if ! docker compose up -d --wait --wait-timeout 120; then
  docker compose logs --tail 50 web || true
  if [ -n "$old" ] && [ "$old" != "$new" ]; then
    echo "Release $new failed, going back to $old"
    use "$old"
    docker compose up -d --wait --wait-timeout 120
  fi
  exit 1
fi
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile

# Keep the running and the previous image.
docker images siybt-web --format '{{.Tag}}' | grep -vxF -e "$new" -e "${old:-$new}" | sed 's/^/siybt-web:/' | xargs -r docker rmi || true
echo "Running $new"
