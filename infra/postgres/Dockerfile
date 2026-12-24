# syntax=docker/dockerfile:1
#
# PostgreSQL with PostGIS, for amd64 and arm64: the official PostgreSQL image
# plus the PostGIS packages from the PostgreSQL apt repository it already
# uses. (The upstream postgis image is published for amd64 only, which leaves
# Apple Silicon and ARM servers running the database under emulation.)
#
# The same image runs the backups (the `backup` and `restore` services of compose.yaml):
# they need this PostgreSQL's pg_dump and pg_restore, beside restic, which keeps the
# snapshots, and supercronic, which starts the runs on schedule. pgBackRest, off by default,
# keeps the database's log for a restore to any minute (tokuly-pgbackrest).
# Build context: this directory.

ARG POSTGRES_VERSION=18.7
ARG RESTIC_VERSION=0.20.0

FROM restic/restic:${RESTIC_VERSION} AS restic

FROM postgres:${POSTGRES_VERSION}-trixie
LABEL org.opencontainers.image.source="https://github.com/fa0311/better-tokuly" \
      org.opencontainers.image.title="Tokuly postgres" \
      org.opencontainers.image.description="PostgreSQL with PostGIS for Tokuly, built for amd64 and arm64."
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      "postgresql-${PG_MAJOR}-postgis-3" "postgresql-${PG_MAJOR}-postgis-3-scripts" \
      pgbackrest \
      # The backup script reads ClickHouse over HTTP and restic's JSON.
      ca-certificates curl jq \
 && rm -rf /var/lib/apt/lists/*
COPY --from=restic /usr/bin/restic /usr/local/bin/restic
ARG SUPERCRONIC_VERSION=0.2.52
ARG TARGETARCH
RUN case "$TARGETARCH" in \
      amd64) sum=e618162b8c48b42027460defcfebf68349011c99c65e263a9965623a035be48f ;; \
      arm64) sum=24b5a952bd025cb4d49f900b9c68e3d7c525e155296b08457cb9bc6514be2a1d ;; \
      *) echo "no supercronic checksum for $TARGETARCH" >&2; exit 1 ;; \
    esac \
 && curl -fsSL -o /usr/local/bin/supercronic \
      "https://github.com/aptible/supercronic/releases/download/v${SUPERCRONIC_VERSION}/supercronic-linux-${TARGETARCH}" \
 && echo "$sum  /usr/local/bin/supercronic" | sha256sum -c - \
 && chmod +x /usr/local/bin/supercronic
COPY --chmod=755 tokuly-backup tokuly-pgbackrest /usr/local/bin/
