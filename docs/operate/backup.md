# Backup, restore and update

For a single-host Docker Compose stack. Backups are snapshots in a [restic](https://restic.net) repository:
encrypted, deduplicated, and taken while the server serves. The `backup` profile, on in a new `.env`, takes one every
night; an older `.env` gets it by adding `backup` to `COMPOSE_PROFILES` and running `tools/init-env.sh`.

```sh
tools/backup.sh                # a backup now, before an update
tools/backup.sh snapshots      # the restore points
tools/restore.sh [<point>]     # on a new machine: restore the newest (or that) point and start the stack
```

**Keep a copy of `TOKULY_BACKUP_PASSWORD` outside the server.** It encrypts the repository, and the `.env` that holds
it is inside the backup: without the password a backup cannot be read, by anyone.

## What a backup holds

| What | How | If lost |
|---|---|---|
| PostgreSQL | `pg_dump`, one consistent moment | unrecoverable |
| Files (the media store) | the files as they are, before and after the dump | unrecoverable |
| `.env`, `config/` | copied | unrecoverable; sealed data needs the same `TOKULY_SECRET` |
| NATS, Valkey | the volumes as they are | queued events and jobs; rate limits, and sign-ins under way |
| ClickHouse | each table, read through its HTTP interface; `TOKULY_BACKUP_ANALYTICS=false` skips it | analytics start empty |
| Caddy | the volume | HTTPS certificates are issued again |
| Meilisearch | not backed up | rebuilt from the database after a restore |

Map tiles and assets download again at start, and live recordings hold only work in progress.

- Nothing stops. The database is dumped from one snapshot of its own. The files are copied before the dump and again
  after it, and a restore writes both copies: a file the database names existed before the dump or still exists
  after it, so the restored database does not name a file the backup lacks. The one exception is a file uploaded
  and deleted again within the moments around the dump.
- NATS and Valkey are copied while they run, as a power cut would leave them: both recover from that at start, and
  what they lose is what the table says.
- Only what changed since the last run is read and stored. A file deleted on the server leaves the repository when
  the last snapshot that holds it expires.
- Each run ends with the retention and a check of the repository's structure, and records how it went for the
  monitoring profile, which alerts on a failed or missing backup ([`monitoring.md`](monitoring.md)).
  `tools/backup.sh restic check --read-data` reads every stored byte back; run it now and then.

## Where backups go

`.env` decides ([`.env.example`](../../.env.example), "Backups"). A repository on the disk it protects is lost
with it: put it on another disk, a NAS or another machine.

| Setting | Default | |
|---|---|---|
| `TOKULY_BACKUP_DIR` | `./backups` | a directory of the host: another disk, a NAS mount |
| `TOKULY_BACKUP_REPOSITORY` | the directory above | anywhere restic writes to instead: `s3:https://host/bucket/path` with `TOKULY_BACKUP_S3_ACCESS_KEY` and `TOKULY_BACKUP_S3_SECRET_KEY`, `sftp:…`, `rest:…`; other kinds take restic's own variables from `.env` |
| `TOKULY_BACKUP_SCHEDULE` | `0 4 * * *` | when, in cron syntax and UTC |
| `TOKULY_BACKUP_KEEP_DAILY`, `_WEEKLY`, `_MONTHLY` | 7, 4, 6 | how many snapshots of each kind are kept |

## Time and space

Measured with 10 GB of video-like files (5,000 files that do not compress) on a 16-thread machine with an SSD, the
repository on the same disk; the figures for 100 GB are those times ten.

| | 10 GB measured | 100 GB of media |
|---|---|---|
| First backup | 2 minutes (85 MB/s) | about 20 minutes |
| A nightly run with nothing new | 1 second | under a minute |
| A nightly run after 100 MB of uploads | 2 seconds | under a minute, plus the new files at the first backup's speed |
| Restore of the files | 70 seconds | about 12 minutes |
| Repository size | 9.9 GB | the media once, plus what was added or deleted within the retention |

A NAS or a bucket is as fast as its network. The database adds its dump's time (`pg_dump` reads every table each
night; restic stores only the parts that changed).

## Update

The compose file and the images must be the same version.

```sh
tools/backup.sh
git pull                 # compose file and scripts (use the release kit's compose.yaml for a release)
tools/init-env.sh        # adds secrets the new version needs; changes nothing else
docker compose pull      # new images
docker compose up -d     # swap them; tokuly migrate runs first
docker compose ps        # api, realtime, worker, media and models are healthy
```

- `docker compose up -d` alone keeps the images you have; `pull` is what updates them.
- On a release, take `compose.yaml`, the other `compose.*.yaml` files `COMPOSE_FILE` names and `infra/` from that
  release's kit, and set `TOKULY_VERSION` in `.env`.
- `media` must be among the services: without it uploads stay in processing. FFmpeg's memory limit is `MEDIA_MEM_LIMIT`
  (`WORKER_MEM_LIMIT` is that of events and light jobs); a value raised for transcodes belongs there.
- `models` must be among them too: without it new public pictures and videos wait for their [screening](moderation.md)
  and are not shown, 「背景を消す」 cuts by colour and news is ranked without its model. The models'
  memory limit is `MODELS_MEM_LIMIT`, not `API_MEM_LIMIT`.
- With the `monitoring` profile, `docker compose restart prometheus` makes it read changed rules and targets.
- When building from the checkout, use `docker compose up -d --build` instead of `pull`.
- A database that has had a migration applied cannot go back to an older image (the old `tokuly migrate` refuses
  migrations it does not know). Roll back by restoring the point taken before the update, with the old
  `TOKULY_VERSION`.

## Restore

`tools/restore.sh [<point>]` restores `.env` and `config/`, writes the files, queues and sessions back, loads the
database, starts the stack and loads the analytics. Search is rebuilt by the worker after start, so results are
incomplete for a while. Restore with the `TOKULY_VERSION` that made the backup; a newer one catches up through
`tokuly migrate` at start.

On a new machine there is no `.env` to read the repository from. Unpack the kit of the same version, then:

```sh
TOKULY_BACKUP_PASSWORD=… TOKULY_BACKUP_DIR=/mnt/nas/tokuly/backups tools/restore.sh
```

(`TOKULY_BACKUP_REPOSITORY` and its credentials instead of the directory for a bucket.) A media store that
[`.env` keeps in a directory](hardware.md) is restored into that directory, which must exist.

The script stops when the stack already has data, or when `.env` or `config/` differ from the backup's.
`--replace` discards the current data and keeps the old files as `.env.before-restore` and
`config.before-restore/`.

The Stack workflow proves the round trip on every run (`tools/ci/backup-roundtrip.sh`: create data, back up while
serving, delete, restore, check).
