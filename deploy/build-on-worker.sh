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
loaded=$("${worker[@]}" "sudo -n docker image save $id" | docker image load)
[[ "$loaded" =~ ^Loaded\ image\ ID:\ (sha256:[0-9a-f]{64})$ ]] || exit 1
local_id="${BASH_REMATCH[1]}"
if [[ "$local_id" != "$id" ]]; then
  # The containerd image store names a legacy import by its manifest,
  # whereas Docker's classic store names it by the config digest.
  config_id=$(sudo -n ctr -n moby content get "$local_id" |
    python3 -c 'import json,sys; print(json.load(sys.stdin)["config"]["digest"])')
  [[ "$config_id" == "$id" ]] || exit 1
fi
actual=$(docker image inspect --format '{{.Id}} {{.Os}}/{{.Architecture}} {{index .Config.Labels "org.opencontainers.image.revision"}}' "$local_id")
[[ "$actual" == "$local_id linux/amd64 $revision" ]] || exit 1
existing=$(docker image ls --no-trunc --quiet "$image")
if [[ -z $existing ]]; then
  docker image tag "$local_id" "$image"
elif [[ $existing != "$local_id" ]]; then
  echo 'Refusing to overwrite an existing release tag' >&2
  exit 1
fi
printf 'Verified worker image %s %s (source %s)\n' "$image" "$local_id" "$id"
