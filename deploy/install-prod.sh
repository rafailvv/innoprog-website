#!/usr/bin/env bash
set -euo pipefail

DOMAIN="${DOMAIN:-innoprog.ru}"
EMAIL="${EMAIL:-education@innoprog.ru}"
# First installation on a standalone host only. Edge uses deploy-blue-green.sh.
RELEASE=${1:?full pushed SHA}
IMAGE=innoprog-website:$RELEASE
source "$(dirname "$0")/release-image.sh"
validate_image_request
[[ ${INNOPROG_PREBUILT_DIGEST+x} ]] || { echo 'Stage the first image before installation' >&2; exit 2; }
APP_DIR="${APP_DIR:-/root/website}"
APP_PORT="${APP_PORT:-8082}"

if [[ "$(id -u)" != "0" ]]; then
  echo "Run as root."
  exit 1
fi

cd "$APP_DIR"
checkout_status=$(git status --porcelain)
[[ $(git rev-parse HEAD) == "$RELEASE" && -z $checkout_status ]] || exit 1
[[ ! -e /etc/nginx/sites-enabled/${DOMAIN} && ! -e /etc/nginx/sites-available/${DOMAIN} ]] || { echo 'Existing site detected' >&2; exit 1; }
containers=$(docker ps -aq --filter name=^/innoprog-website$)
[[ -z $containers ]] || { echo 'Existing website container detected' >&2; exit 1; }
prepare_image

if ! command -v certbot >/dev/null 2>&1; then
  apt-get update
  apt-get install -y certbot python3-certbot-nginx
fi

IMAGE_TAG="$RELEASE" IMAGE_REVISION="$RELEASE" HOST_PORT="$APP_PORT" \
  docker compose -f docker-compose.prod.yml up -d --wait --no-build website
[[ $(docker inspect --format '{{.Image}}' innoprog-website) == "$INNOPROG_PREBUILT_DIGEST" ]] || exit 1

cat > /etc/nginx/sites-available/${DOMAIN} <<NGINX
server {
    listen 80;
    server_name ${DOMAIN};

    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/${DOMAIN} /etc/nginx/sites-enabled/${DOMAIN}
nginx -t
systemctl reload nginx

server_ip="$(curl -fsS4 https://ifconfig.me || hostname -I | awk '{print $1}')"
domain_ip="$(getent ahostsv4 "$DOMAIN" | awk '{print $1; exit}')"

if [[ -z "$domain_ip" || "$domain_ip" != "$server_ip" ]]; then
  echo "DNS for ${DOMAIN} points to '${domain_ip:-empty}', but this server is '${server_ip}'."
  echo "Update the A record and complete TLS with certbot --nginx"
  exit 2
fi

certbot --nginx \
  --non-interactive \
  --agree-tos \
  --redirect \
  --email "$EMAIL" \
  -d "$DOMAIN"

nginx -t
systemctl reload nginx

echo "Done: https://${DOMAIN}"
