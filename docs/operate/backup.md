# Backup, restore and update

For a single-host Docker Compose stack. Backups are snapshots in a [restic](https://restic.net) repository:
encrypted, deduplicated, and taken while the server serves. The `backup` profile, on in a new `.env`, takes one every
night; an older `.env` gets it by adding `backup` to `COMPOSE_PROFILES` and running `tools/init-env.sh`.

```sh
tools/backup.sh                # a backup now, before an update
tools/backup.sh snapshots      # the restore points
tools/restore.sh [<point>]     # on a new machine: restore the newest (or that) point and start the stack
tools/restore-database.sh "2026-12-24 21:15 +09:00"   # the database at any minute, when that is on (below)
```

**Keep a copy of `TOKULY_BACKUP_PASSWORD` outside the server.** It encrypts the repository, and the `.env` that holds
it is inside the backup: without the password a backup cannot be read, by anyone.

## What a backup holds

| What | How | If lost |
|---|---|---|
| PostgreSQL | `pg_dump`, one consistent moment | unrecoverable |
| Files (the media store) | the files as they are, before and after the dump | unrecoverable |
| `.env`, `config/` | copied | unrecoverable; sealed data needs the same `TOKULY_SECRET` |
| NATS, Valkey | the volumes as they are | queued events; rate limits, and sign-ins under way |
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

## The database at any minute

A nightly backup brings back last night. With `TOKULY_PITR=on` the database can also be put back to any minute since:
before a mistaken deletion, or to the last minute before its disk was lost. Off by default. PostgreSQL then hands every
piece of its log (WAL) to [pgBackRest](https://pgbackrest.org), at the latest a minute after something was written, and
each run of the `backup` profile adds a base backup: a full one every `TOKULY_PITR_KEEP_DAYS` days, what changed in
between. It is a second repository beside restic's, encrypted with the same `TOKULY_BACKUP_PASSWORD`. The nightly
snapshots go on as before: they hold the files and the settings, which this does not.

```sh
# in .env, then:
docker compose up -d           # restarts the database, which now archives
tools/backup.sh                # the first base backup: from its end on, any minute can be restored
tools/backup.sh pitr info      # from when on
tools/backup.sh pitr drill     # the proof, below
```

| Setting | Default | |
|---|---|---|
| `TOKULY_PITR` | `off` | `on` archives the log and makes the base backups; needs the `backup` profile |
| `TOKULY_PITR_KEEP_DAYS` | 7 | how many days back can be restored, at least |
| `TOKULY_PITR_DIR` | a Docker volume | a directory of the host: another disk, a NAS mount. It is given to the database's user |
| `TOKULY_PITR_S3_ENDPOINT`, `_BUCKET`, `_ACCESS_KEY`, `_SECRET_KEY` | none | a bucket instead, of any S3-compatible store reached by HTTPS (`s3.example.com`, without `https://`) |
| `TOKULY_PITR_S3_REGION`, `_PATH` | `us-east-1`, `/tokuly-pitr` | the bucket's region, and where in it |

The stack's own media store does not serve as the bucket: it is on the machine this protects, and speaks no HTTPS
inside the stack.

**Restore.** The time is given with its zone (UTC without one):

```sh
tools/restore-database.sh "2026-12-24 21:15 +09:00"             # says whether that can be restored
tools/restore-database.sh "2026-12-24 21:15 +09:00" --replace   # does it
```

It stops everything but the database, has what was just written archived, puts the database's files back, replays the
log up to that time, and starts the stack. What it leaves behind is not lost: its last line is the command that undoes
it. A time after the last write ends in an error of PostgreSQL ("recovery ended before configured recovery target was
reached"); `latest` is the word for the last moment.

- **Only the database goes back.** Files stay as they are now: one deleted since that minute is named by the database
  and missing, and is in the nightly snapshots (`tools/backup.sh restic restore …`). Queues, sessions in Valkey and
  analytics stay too; a device that signed in or renewed its session after that minute signs in again. The search index
  is rebuilt.
- **On a new machine** `tools/restore.sh` comes first (the settings, the files, last night's database), then
  `tools/restore-database.sh latest --replace --cluster <name>` with the name `tools/backup.sh pitr info` gives the lost
  database. When `TOKULY_PITR_DIR` is a directory, it must be there.
- **A database loaded by `tools/restore.sh` is a new one** with a history of its own in the repository, which begins at
  the next backup: run `tools/backup.sh` after it. The old history stays until
  `tools/backup.sh pitr forget <name>`.

**The drill.** `tools/backup.sh pitr drill` makes a small database of its own beside the running one, with a password
and a repository of its own (another path of the bucket, when one is set), and removes both at the end. It takes a base
backup, writes rows, notes the time, adds, changes and deletes rows, kills the database and deletes its files, restores
to the noted time and compares every row; then it undoes the restore and compares again. It ends with `The drill passed`
after some ten seconds. Run it after turning this on, and now and then.

**What it costs.** A piece of the log is 16 MB and is stored compressed, only when something was written. Measured with
`pgbench` (PostgreSQL 18, a database of 320 MB, whose rows compress better than what people write; expect several times
these sizes):

| | Stored |
|---|---|
| A minute with a few writes | 5 kB, so 7 MB a day |
| 640 MB of log (180,000 transactions) | 60 MB |
| A full base backup of 320 MB | 17 MB, in 2 seconds |
| The next one, after those transactions changed most of the pages | 24 MB, in 2 seconds |

Kept are up to two full base backups and the log since the older one: up to twice `TOKULY_PITR_KEEP_DAYS` days. A
bucket gets up to 1,440 uploads a day for the log. `tools/backup.sh pitr info` shows the real sizes.

**When the repository cannot be reached** the log waits on the database's disk, up to 4 GB, and `DatabaseLogNotArchived`
fires after 10 minutes ([`monitoring.md`](monitoring.md#alerts)). Past 4 GB PostgreSQL lets go of it, so that a broken
NAS does not stop the server: times from then on cannot be restored until the next base backup.

## Update

The compose file and the images must be the same version.

On a release, the step after the backup is the new kit instead of `git pull`: take `compose.yaml`, the other
`compose.*.yaml` files `COMPOSE_FILE` names, `infra/` and `tools/` from it, and set `TOKULY_VERSION` in `.env`. The page
that came with 0.3.0-rc.11 does not name `tools/`: coming from there, take it anew too.

```sh
tools/backup.sh
git pull                 # compose file, infra/ and tools/ (on a release: from its kit, as above)
tools/init-env.sh        # adds secrets the new version needs; changes nothing else
docker compose pull      # new images
docker compose up -d     # swap them; tokuly migrate runs first
docker compose ps        # api, realtime, worker, media and models are healthy
```

- All services are swapped together. The API serves the web, the apps and Tokuly Studio only at its own
  [API version](../develop/proto.md#the-apis-version), so two releases side by side behind one address (a rolling update)
  are not supported when the first number of that version differs: open pages load anew, and an older app asks to be
  updated. `proto/VERSION` of a release says its version, and so does the header `tokuly-api-version` of every answer.
- `docker compose up -d` alone keeps the images you have; `pull` is what updates them.
- A setting that `.env` still has and the new version no longer knows does no harm: it is ignored. Each service names it
  once in its log as it starts (`docker compose logs | grep "no longer a setting"`), and the line can be deleted.
- `media` must be among the services: without it uploads stay in processing. FFmpeg's memory limit is `MEDIA_MEM_LIMIT`
  (`WORKER_MEM_LIMIT` is that of events and light jobs); a value raised for transcodes belongs there.
- `models` must be among them too: without it new public pictures and videos wait for their [screening](moderation.md)
  and are not shown, 「背景を消す」 cuts by colour and news is ranked without its model. The models'
  memory limit is `MODELS_MEM_LIMIT`, not `API_MEM_LIMIT`.
- When building from the checkout, use `docker compose up -d --build` instead of `pull`.
- A database that has had a migration applied cannot go back to an older image (the old `tokuly migrate` refuses
  migrations it does not know). Roll back by restoring the point taken before the update: put `compose.yaml`, the other
  `compose.*.yaml` files, `infra/` and `tools/` of the old version back (its kit, or `git checkout` of its commit), then
  `tools/restore.sh <point> --replace`. The old `.env`, and the old `TOKULY_VERSION` in it, come out of the backup; what
  was written since that point is gone.

## Restore

`tools/restore.sh [<point>]` restores `.env` and `config/`, writes the files, queues and sessions back, loads the
database, starts the stack and loads the analytics. Search is rebuilt by the worker after start, so results are
incomplete for a while.

Restore with the version that made the backup: its `compose.yaml`, `infra/` and `tools/`; `TOKULY_VERSION` comes with the
backup's `.env`. A newer version catches up through `tokuly migrate` at start: use the newer version's files, give the
script `TOKULY_VERSION=<newer>` in its environment, and set the same in `.env` when it is done. The restored `.env`
still names the old version, and the next `docker compose up -d` would start the old images on the new database.

On a new machine there is no `.env` to read the repository from. Unpack the kit of the same version, then:

```sh
TOKULY_BACKUP_PASSWORD=… TOKULY_BACKUP_DIR=/mnt/nas/tokuly/backups tools/restore.sh
```

(`TOKULY_BACKUP_REPOSITORY` and its credentials instead of the directory for a bucket.) A media store that
[`.env` keeps in a directory](hardware.md) is restored into that directory, which must exist.

A browser or an app that renewed its session after the backup was taken, as an open one does every quarter of an hour, has to sign in
again. With the session goes what it kept of [secret talks](../domains/chat.md): the talks go on, and what was said in them before
can no longer be read on that device, since the server never had the keys.

The script stops when the stack already has data, or when `.env` or `config/` differ from the backup's.
`--replace` discards the current data and keeps the old files as `.env.before-restore` and
`config.before-restore/`.

The Stack workflow proves the round trip on every run (`tools/ci/backup-roundtrip.sh`: create data, back up while
serving, delete, restore, check), and the restore to a minute between two notes with it.
