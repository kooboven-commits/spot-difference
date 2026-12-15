#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")"
browser=${BROWSER:-}
if [[ -z "$browser" ]]; then
  for candidate in chromium chromium-browser google-chrome /opt/meta-chromium/chrome; do
    if command -v "$candidate" >/dev/null; then
      browser="$candidate"
      break
    fi
  done
fi
if [[ -z "$browser" ]]; then
  echo 'Set BROWSER to the path of a local Chrome or Chromium executable.' >&2
  exit 1
fi
profile=$(mktemp -d)
trap 'rm -r -- "$profile"' EXIT
flags=()
if [[ "$browser" == /opt/meta-chromium/chrome ]]; then
  policy="$profile/webgl-policy"
  printf 'hatch-webgl-allowed-domains-v1\n' > "$policy"
  read -r hash _ < <(sha256sum "$policy")
  flags+=(--disable-crashpad-for-testing "--hatch-webgl-allowed-domains-file=$policy" "--hatch-webgl-allowed-domains-sha256=$hash")
fi
if [[ "$EUID" == 0 ]]; then
  flags+=(--no-sandbox)
fi
page_url=$(node -p 'require("node:url").pathToFileURL(require("node:path").resolve("game/index.html")).href')
mkdir -p screenshots
for state in menu play complete; do
  "$browser" "${flags[@]}" --headless --disable-dev-shm-usage --disable-background-networking \
    --no-first-run --hide-scrollbars --force-device-scale-factor=1 --window-size=1280,720 \
    "--user-data-dir=$profile/browser" "--screenshot=$PWD/screenshots/$state.png" "$page_url#$state"
done
