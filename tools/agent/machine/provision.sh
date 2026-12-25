#!/usr/bin/env bash
# Installs the system packages a development machine needs, on Linux with apt and on macOS with Homebrew
# (the list is in Brewfile), and the pinned Rust. Again after the container is recreated (the home directory
# survives a restart; anything installed with apt does not); what is there already stays as it is.
#   tools/agent/machine/provision.sh && tools/dev/infra.sh up
: "${TOKULY_DEV_HOME:=$HOME/tokuly-dev}"
set -euo pipefail
here=$(dirname "$(readlink -f "$0" 2>/dev/null || echo "$0")")
RUST_VERSION=$(sed -n 's/^channel = "\(.*\)"/\1/p' "$here/../../../backend/rust-toolchain.toml")

if [ "$(uname -s)" = Darwin ]; then
  # Without upgrades, also of what a new package links to: a program built against the library before it
  # (node, ffmpeg) then no longer starts, for every agent.
  export HOMEBREW_NO_AUTO_UPDATE=1 HOMEBREW_NO_INSTALL_CLEANUP=1 HOMEBREW_NO_INSTALLED_DEPENDENTS_CHECK=1 HOMEBREW_NO_INSTALL_UPGRADE=1
  brew bundle check --no-upgrade --file "$here/Brewfile" >/dev/null 2>&1 || brew bundle install --no-upgrade --file "$here/Brewfile"
  PATH=$HOME/.cargo/bin:/opt/homebrew/opt/rustup/bin:$PATH
  rustup toolchain list | grep -q "^$RUST_VERSION-" || rustup toolchain install "$RUST_VERSION" --profile minimal -c clippy -c rustfmt
  pnpm_version=$(sed -n 's/.*"packageManager": "pnpm@\([0-9.]*\).*/\1/p' "$here/../../../package.json")
  [ "$("$TOKULY_DEV_HOME/npm/bin/pnpm" --version 2>/dev/null)" = "$pnpm_version" ] \
    || npm install -g --prefix "$TOKULY_DEV_HOME/npm" "pnpm@$pnpm_version"
  # Spotlight leaves the build directories alone.
  touch "$TOKULY_DEV_HOME/.metadata_never_index"
  echo "provisioned: $(brew bundle list --file "$here/Brewfile" | tr '\n' ' ')rust $RUST_VERSION, pnpm $pnpm_version"
  exit 0
fi

export DEBIAN_FRONTEND=noninteractive

sudo -E apt-get update -qq
sudo -E apt-get install -y -qq --no-install-recommends \
  postgresql-18 postgresql-18-postgis-3 postgresql-18-pgvector postgresql-18-h3 postgresql-18-cron postgresql-18-partman \
  valkey-server docker.io docker-compose-v2 docker-buildx \
  clang lld mold pkg-config libssl-dev cmake ninja-build jq unzip rsync tini \
  qemu-system-x86 qemu-utils cloud-image-utils genisoimage ovmf openssh-client curl file
# Tauri's Linux build of apps/studio (the system webview and what it links); libdbus for the keychain (Secret Service).
sudo -E apt-get install -y -qq --no-install-recommends \
  libwebkit2gtk-4.1-dev libgtk-3-dev libsoup-3.0-dev libjavascriptcoregtk-4.1-dev librsvg2-dev \
  libayatana-appindicator3-dev libxdo-dev libdbus-1-dev file xdg-utils

# Web work: the dev API converts pictures, sound and videos with ffmpeg;
# the fonts keep Japanese text and emoji from being drawn as boxes in a picture.
sudo -E apt-get install -y -qq --no-install-recommends ffmpeg fonts-noto-cjk fonts-noto-color-emoji
# The browser tests, the gallery and the icons run the real Chrome (`channel: "chrome"`), which no
# distribution packages. Google's package adds its own apt source, so later upgrades come with apt.
if ! command -v google-chrome >/dev/null; then
  chrome=$(mktemp -d)
  curl -fsSL -o "$chrome/chrome.deb" https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
  chmod 0755 "$chrome"
  sudo -E apt-get install -y -qq --no-install-recommends "$chrome/chrome.deb"
  rm -rf "$chrome"
fi

# The packaged services must not grab the default ports; tools/dev/infra.sh runs its own instances.
# Where systemd runs, it would start them again with the machine.
for service in postgresql valkey-server; do
  if [ -d /run/systemd/system ]; then sudo systemctl disable --now "$service" >/dev/null 2>&1 || true
  else sudo service "$service" stop >/dev/null 2>&1 || true; fi
done

# buf lives in the persistent tool directory; the proto crate's build script needs it on PATH.
BUF_VERSION=1.75.0
BUF="${TOKULY_DEV_HOME:-$HOME/tokuly-dev}/bin/buf"
mkdir -p "${BUF%/*}"
if [ ! -x "$BUF" ] || [ "$("$BUF" --version 2>/dev/null)" != "$BUF_VERSION" ]; then
  curl -fsSL -o "$BUF" "https://github.com/bufbuild/buf/releases/download/v${BUF_VERSION}/buf-Linux-x86_64"
  chmod 0755 "$BUF"
fi
sudo ln -sf "$BUF" /usr/local/bin/buf

# The Rust version of backend/rust-toolchain.toml. In the container RUSTUP_HOME belongs to root, so
# cargo cannot install it on first use; a rustup of the user's own is run as the user, so that
# nothing in its home ends up root's.
# rustup's own home is the directory above its bin/ (here /opt/.cargo), not necessarily ~/.cargo.
RUSTUP_BIN=$(readlink -f "$(command -v rustup)")
as=(); [ -w "${RUSTUP_HOME:-$HOME/.rustup}" ] || as=(sudo)
"${as[@]}" env RUSTUP_HOME="${RUSTUP_HOME:-$HOME/.rustup}" CARGO_HOME="${CARGO_HOME:-$(dirname "$(dirname "$RUSTUP_BIN")")}" "$RUSTUP_BIN" toolchain install "$RUST_VERSION" \
  --profile minimal -c clippy -c rustfmt >/dev/null

echo "provisioned: $(/usr/lib/postgresql/18/bin/postgres --version), $(valkey-server --version | cut -d' ' -f1-3), buf $(buf --version), rust $RUST_VERSION, $(qemu-system-x86_64 --version | head -1), $(google-chrome --version)"
