#!/usr/bin/env bash
# Run from a clean checkout. Only a trusted, disposable amd64 host may build releases.
set -euo pipefail
revision="${1:?expected full revision}"
image="${2:?destination image}"
config="${3:?pinned SSH config}"
[[ "$revision" =~ ^[0-9a-f]{40}$ && "$(git rev-parse HEAD)" == "$revision" ]] || exit 1
[[ "$image" =~ ^[a-z0-9._-]+:${revision}$ ]] || exit 1
[[ -f "$config" && ! -L "$config" ]] || exit 1
files=$(git ls-tree -r --name-only "$revision")
if printf '%s\n' "$files" | grep -E '(^|/)\.env($|\.)|\.(key|pem)$' >/dev/null; then
  echo 'Refusing to export private configuration' >&2
  exit 1
fi
worker=(ssh -F "$config" -o BatchMode=yes -o StrictHostKeyChecking=yes
        -o ForwardAgent=no -o ConnectTimeout=10 -o ServerAliveInterval=15
        -o ServerAliveCountMax=3 builder)
# Keep all build output on stderr. Only the resulting config digest is accepted.
id=$(git archive --format=tar "$revision" | "${worker[@]}" \
  "set -eu; sudo -n timeout 1200 docker build --platform linux/amd64 --build-arg NEXT_DEPLOYMENT_ID=$revision --label org.opencontainers.image.revision=$revision -t website-build:$revision - >&2; sudo -n docker image inspect --format '{{.Id}}' website-build:$revision")
[[ "$id" =~ ^sha256:[0-9a-f]{64}$ ]] || exit 1
# Export by ID so an interrupted load cannot replace any release tag.
"${worker[@]}" "sudo -n docker image save $id" | docker image load
actual=$(docker image inspect --format '{{.Id}} {{.Os}}/{{.Architecture}} {{index .Config.Labels "org.opencontainers.image.revision"}}' "$id")
[[ "$actual" == "$id linux/amd64 $revision" ]] || exit 1
docker image tag "$id" "$image"
printf 'Verified worker image %s %s\n' "$image" "$id"
