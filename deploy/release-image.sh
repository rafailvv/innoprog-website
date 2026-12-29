# Sourced by the release script and first-install entry point under set -e.
validate_image_request() {
  [[ $RELEASE =~ ^[0-9a-f]{40}$ && -z ${WEBSITE_BUILD_SSH_CONFIG:-} ]] || {
    echo 'Pass the full release SHA and stage any worker image before deployment' >&2
    return 2
  }
  if [[ ${INNOPROG_PREBUILT_DIGEST+x} ]]; then
    [[ $INNOPROG_PREBUILT_DIGEST =~ ^sha256:[0-9a-f]{64}$ && ${INNOPROG_ALLOW_LOCAL_BUILD:-0} == 0 ]] && return 0
  elif [[ ${INNOPROG_ALLOW_LOCAL_BUILD:-0} == 1 ]]; then
    return 0
  fi
  echo 'Provide INNOPROG_PREBUILT_DIGEST or explicitly authorize an emergency local build' >&2
  return 2
}

prepare_image() {
  local actual existing built
  if [[ ! ${INNOPROG_PREBUILT_DIGEST+x} ]]; then
    [[ ${INNOPROG_ALLOW_LOCAL_BUILD:-0} == 1 && -n "$build_context" ]] || return 2
    built=$(docker build --quiet --platform linux/amd64 \
      --build-arg "NEXT_DEPLOYMENT_ID=${RELEASE}" \
      --label "org.opencontainers.image.revision=${RELEASE}" "$build_context")
    [[ $built =~ ^sha256:[0-9a-f]{64}$ ]] || return 1
    INNOPROG_PREBUILT_DIGEST=$(docker image inspect --format '{{.Id}}' "$built")
  fi
  local digest=$INNOPROG_PREBUILT_DIGEST
  [[ $digest =~ ^sha256:[0-9a-f]{64}$ ]] || return 1
  actual=$(docker image inspect --format '{{.Id}} {{.Os}}/{{.Architecture}} {{index .Config.Labels "org.opencontainers.image.revision"}}' "$digest")
  [[ $actual == "$digest linux/amd64 $RELEASE" ]] || { echo 'Release image mismatch' >&2; return 1; }
  existing=$(docker image ls --no-trunc --quiet "$IMAGE")
  if [[ -z $existing ]]; then
    docker image tag "$digest" "$IMAGE"
  elif [[ $existing != "$digest" ]]; then
    echo 'Refusing to overwrite an existing release tag' >&2
    return 1
  fi
  [[ $(docker image inspect --format '{{.Id}}' "$IMAGE") == "$digest" ]] || { echo 'Unexpected tagged image ID' >&2; return 1; }
}
