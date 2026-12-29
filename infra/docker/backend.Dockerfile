# syntax=docker/dockerfile:1
#
# The `tokuly` backend image. One image runs every backend role
# (`api`, `realtime`, `worker`, `media`, `migrate`); compose picks the role per service.
# Build context: the repository root.

ARG BUF_VERSION=1.75.0
ARG CARGO_CHEF_VERSION=0.1.78
# The version tools/ci/third-party-notices.sh pins (it uses this one when it finds it).
ARG CARGO_ABOUT_VERSION=0.9.3

FROM bufbuild/buf:${BUF_VERSION} AS buf

# Any Rust image for rustup: the version is backend/rust-toolchain.toml's.
FROM rust:1-slim-trixie AS toolchain
ARG CARGO_CHEF_VERSION
RUN apt-get update \
 && apt-get install -y --no-install-recommends build-essential cmake pkg-config clang perl \
 && rm -rf /var/lib/apt/lists/*
WORKDIR /src/backend
COPY backend/rust-toolchain.toml ./
RUN rustup toolchain install && rustc --version
RUN cargo install cargo-chef --version "${CARGO_CHEF_VERSION}" --locked
# The proto crate shells out to `buf build` at compile time.
COPY --from=buf /usr/local/bin/buf /usr/local/bin/buf

# cargo-about for the third-party notices, in a stage of its own so that installing it is
# cached apart from the toolchain and the build.
FROM toolchain AS about
ARG CARGO_ABOUT_VERSION
# The binary is behind the `cli` feature (without it, nothing is installed and the copy below fails).
RUN cargo install cargo-about --version "${CARGO_ABOUT_VERSION}" --locked --features cli

# The build is split into layers that change at different rates, so that a
# layer cache (CI keeps one in the registry) skips what did not change:
#
#   1. third-party dependencies   change with Cargo.lock
#   2. the generated API crates   change with proto/ (and are the slowest)
#   3. everything else            changes with every commit
#
# cargo-chef writes the recipe for layer 1: the manifests with every crate of
# ours reduced to an empty stub.
FROM toolchain AS planner
COPY backend ./
RUN cargo chef prepare --recipe-path /recipe.json \
 # The real manifests too: the recipe gives our crates a placeholder version,
 # which layers 2 and 3 must not inherit. Copied on, they keep layer 2 cached
 # as long as they are unchanged.
 && find . -path ./target -prune -o \( -name Cargo.toml -o -name Cargo.lock \) -print \
    | tar -cf - -T - | (mkdir /manifests && tar -xf - -C /manifests)

# Layers 1 and 2 are a stage of their own (`api`), so that CI can keep exactly these in its
# cache: layer 3 is new with every commit, and writing its several gigabytes to the cache
# took longer than it could ever save.
FROM toolchain AS api
# `release` for the published images, `ci` for the ones CI tests against
# (see backend/Cargo.toml).
ARG PROFILE=release
# Parallel Rust jobs. The generated API is one crate per package: its largest compile
# takes under 2 GiB, so its layer needs no tighter cap on the 16 GiB CI runner.
ARG CARGO_BUILD_JOBS=default
COPY --from=planner /recipe.json /recipe.json
RUN cargo chef cook --profile "$PROFILE" --locked -p tokuly-server --recipe-path /recipe.json

COPY --from=planner /manifests/ ./
COPY buf.yaml buf.lock /src/
COPY proto /src/proto
COPY backend/crates/proto ./crates/proto
# Newer than the stub that cargo-chef compiled in its place.
RUN find crates/proto /src/proto /src/buf.yaml /src/buf.lock -exec touch {} + \
 && cargo build --profile "$PROFILE" --locked --jobs "$CARGO_BUILD_JOBS" -p tokuly-server

FROM api AS build
ARG PROFILE=release
COPY backend ./
# What our crates compile in from outside backend/ (tools/ci/backend-image-files.py checks it).
COPY packages/i18n/src/locales /src/packages/i18n/src/locales
COPY packages/core/src/engagement/kinds.json /src/packages/core/src/engagement/
# Cargo decides by modification time what to rebuild. The API crate's inputs
# are the ones layer 2 was built from (or it would not have been reused), so
# they are dated back before that build; every other crate of ours is still a
# stub in the target directory and is dated forward, so it is rebuilt.
RUN find crates/proto /src/proto /src/buf.yaml /src/buf.lock -exec touch -d @0 {} + \
 && find . -path ./target -prune -o -path ./crates/proto -prune -o -type f -exec touch {} + \
 && cargo build --profile "$PROFILE" --locked -p tokuly-server \
 && install -m 0755 "target/$PROFILE/tokuly" /usr/local/bin/tokuly

# Every Rust crate in the binary, its licence and where its source is: the crates are all
# here already.
COPY --from=about /usr/local/cargo/bin/cargo-about /usr/local/cargo/bin/
COPY tools/ci/third-party-notices.sh /src/tools/ci/
COPY tools/lib/sha256.sh /src/tools/lib/
RUN /src/tools/ci/third-party-notices.sh /THIRD-PARTY-NOTICES.html

# ffmpeg/ffprobe for the media pipeline: the BtbN build (libx264, SVT-AV1, Opus, zimg… linked in,
# glibc the only library it needs from the system), because it can load what a GPU's driver brings:
# NVENC and CUDA through the libraries the NVIDIA Container Toolkit mounts, Quick Sync and VAAPI
# through the drivers installed below. A fully static (musl) build cannot load any of them.
# Pinned to a month-end build (those are kept; daily ones are not) and checked against its SHA-256.
# This build of FFmpeg is GPL-3.0-or-later (--enable-gpl --enable-version3,
# with x264 and x265). The server only runs it as a separate program, so
# Tokuly's own code stays MIT; whoever passes the image on passes on a GPL
# binary and its terms with it (README, "ライセンス").
FROM debian:trixie-slim AS ffmpeg
ARG FFMPEG_BUILD=autobuild-2026-11-30-12-45
ARG FFMPEG_VERSION=n9.1-7-gb19b76de55
ARG FFMPEG_BRANCH=9.1
ARG FFMPEG_SHA256_AMD64=1baa4ab43583a6c9882e7c7e61ed3bf16f8f09254c9a4265d616c30fe1fdf173
ARG FFMPEG_SHA256_ARM64=4d1269102e02fc809d6564c8c914b955e8210c7cda4a0ae6abaa8601a6388c0f
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl xz-utils \
 && rm -rf /var/lib/apt/lists/* \
 && case "$(dpkg --print-architecture)" in \
      amd64) build=linux64 sum="$FFMPEG_SHA256_AMD64" ;; \
      arm64) build=linuxarm64 sum="$FFMPEG_SHA256_ARM64" ;; \
      *) echo "no ffmpeg build for $(dpkg --print-architecture)" >&2; exit 1 ;; \
    esac \
 && curl -fsSL --retry 3 -o /tmp/ffmpeg.tar.xz \
      "https://github.com/BtbN/FFmpeg-Builds/releases/download/${FFMPEG_BUILD}/ffmpeg-${FFMPEG_VERSION}-${build}-gpl-${FFMPEG_BRANCH}.tar.xz" \
 && echo "$sum  /tmp/ffmpeg.tar.xz" | sha256sum -c - \
 && mkdir /ffmpeg \
 && tar -xJf /tmp/ffmpeg.tar.xz -C /ffmpeg --strip-components=1 \
 && /ffmpeg/bin/ffmpeg -hide_banner -version

# ONNX Runtime for the models (backend/crates/media/src/{cutout,screening/model}.rs), the build with the CUDA
# provider, and the CUDA and cuDNN libraries it loads: NVIDIA ships them as Python wheels, which
# are the one place to get matching versions of all three. Only the shared libraries are kept.
# Without a GPU handed to the container they stay unused (docs/operate/hardware.md, "GPU").
FROM python:3.13-slim-trixie AS onnxruntime
ARG ONNXRUNTIME_VERSION=1.32.0
RUN pip install --no-cache-dir --target /wheels "onnxruntime-gpu[cuda,cudnn]==${ONNXRUNTIME_VERSION}" \
 && mkdir /onnxruntime \
 && cd /wheels/onnxruntime/capi \
 && cp -L "libonnxruntime.so.${ONNXRUNTIME_VERSION}" libonnxruntime_providers_shared.so \
      libonnxruntime_providers_cuda.so /wheels/nvidia/*/lib/*.so* /onnxruntime/ \
 && ln -s "libonnxruntime.so.${ONNXRUNTIME_VERSION}" /onnxruntime/libonnxruntime.so

FROM debian:trixie-slim AS runtime
LABEL org.opencontainers.image.source="https://github.com/fa0311/better-tokuly" \
      org.opencontainers.image.title="Tokuly backend" \
      org.opencontainers.image.description="The Tokuly server: API, realtime gateway, workers and migrations in one binary."
# The VA drivers are what ffmpeg's VAAPI and Quick Sync encoders talk to on an Intel or AMD GPU
# (compose.vaapi.yaml hands the device in); Intel's exist for amd64 only. Unused without a GPU.
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates tini mesa-va-drivers \
 && if [ "$(dpkg --print-architecture)" = amd64 ]; then \
      apt-get install -y --no-install-recommends intel-media-va-driver libmfx-gen1.2; \
    fi \
 && rm -rf /var/lib/apt/lists/* \
 # One path to the drivers on every architecture, for ffmpeg's own libva (LIBVA_DRIVERS_PATH below).
 && ln -s "/usr/lib/$(uname -m)-linux-gnu/dri" /usr/local/lib/dri \
 && useradd --system --uid 10001 --home-dir /var/lib/tokuly --create-home tokuly \
 # Where the media server's recordings (api, worker, media), the transcodes' scratch space (media) and the
 # models' weights (models) are mounted. Owned by our user so that a fresh volume mounted
 # here is too.
 && install -d -o tokuly -g tokuly /recordings /scratch /var/lib/tokuly/models
COPY --from=ffmpeg /ffmpeg/bin/ffmpeg /ffmpeg/bin/ffprobe /usr/local/bin/
COPY --from=ffmpeg /ffmpeg/LICENSE.txt /usr/share/doc/tokuly/FFMPEG-LICENSE.txt
COPY --from=onnxruntime /onnxruntime /usr/local/lib/onnxruntime
RUN echo /usr/local/lib/onnxruntime > /etc/ld.so.conf.d/onnxruntime.conf && ldconfig
COPY --from=build /usr/local/bin/tokuly /usr/local/bin/tokuly
COPY --from=build /THIRD-PARTY-NOTICES.html /usr/share/doc/tokuly/
COPY LICENSE docs/operate/third-party.md /usr/share/doc/tokuly/
USER tokuly
WORKDIR /var/lib/tokuly
ENV TOKULY_LOG_FORMAT=json \
    LIBVA_DRIVERS_PATH=/usr/local/lib/dri \
    TOKULY_MEDIA_CUTOUT_ONNXRUNTIME=/usr/local/lib/onnxruntime/libonnxruntime.so \
    TOKULY_MEDIA_SCREENING_ONNXRUNTIME=/usr/local/lib/onnxruntime/libonnxruntime.so \
    TOKULY_NEWS_RANKER_ONNXRUNTIME=/usr/local/lib/onnxruntime/libonnxruntime.so
ENTRYPOINT ["tini", "--", "tokuly"]
CMD ["api"]
