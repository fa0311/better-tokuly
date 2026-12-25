# Releasing

The lead cuts a release whenever it can be released: `main` has changes users would notice since the last tag,
and a complete run of every workflow is green on the commit (for a pre-release the server's part is enough, see
below). A release is a tag; `.github/workflows/release.yml` does the rest.

## The release gate

CI runs nightly and before a release, not per push ([`testing.md`](../develop/testing.md#ci)), so the release
is where everything is checked: no release goes out without a complete green run on the commit it is cut from.
Pin the candidate as the branch `rc/<version>` (`git push origin <commit>:refs/heads/rc/<version>`): the push
starts CI, Audit, Stack, iOS, End to end and iOS end to end on it. A workflow that is missing or red there is
run again by hand (`gh workflow run <file> --ref rc/<version>`) until every one is green. The SDK workflows are
not part of the gate: they run only when the SDKs are brought up to date.

## The server first

A release is the server, which carries the web; the apps follow, never lead: a server refuses an app built for a newer
[API version](../develop/proto.md#the-apis-version) than its own. A release with another MAJOR than the last one says so in
its notes: apps of the one before stop at a screen that asks for the update, so the new apps are out with the images,
not days later. Mixed versions of servers and clients need no other word in the notes. The
owner deploys the server by hand and waits for its images, so the time until the images are in the registry is
what counts.

- The tag waits for the server only: the backend's jobs of CI and the image build of Stack on the candidate.
  A red that belongs to the apps (the Android build, Maestro, the app's strings) does not hold the tag; fix it
  after. End to end and the dry run are started early and read when they finish.
- Get ahead before the owner asks: pin the candidate (`rc/<version>`, which starts the gate's runs). A full
  Stack run is about 40 minutes without the cache and about 12 with it.
- The tag does not build: it takes the images Stack published for the candidate's sources (`sha-<commit>`,
  found by `tools/ci/image-source.sh`), runs the checks only a release has on them, and publishes those very
  images under the version: about 32 minutes in all, nearly all of it the Compose stack check of amd64 (v0.3.0-rc.9 and rc.10). So Stack is green on the candidate before the tag; when
  no such images are found, the tag builds and checks them itself and takes as long as Stack does. A change
  to how a release takes its images is tried first with Stack's manual run (`rehearse-release`), which
  publishes under `rehearsal` instead of a version.
- Give the owner one clock time for the images, tell them when they are there, and with it what changes for
  the deploy: new settings, migrations, Compose defaults, work done at the first start.
- The images and the Compose files belong together: a deploy takes both from the release. The backend is five
  services of one image, `api`, `realtime`, `worker`, `media` and `models`; `docker compose up -d` starts them all. With a
  `compose.yaml` that has no `media` service nothing transcodes: uploaded videos, images and voice messages, live
  clips and archives stay in processing until `media` runs (the worker's log and the alert `JobsUnserved` say so),
  and are then worked off; a live clip that waited half an hour has failed and is cut again by hand.
- `models` starts before the API or together with it, never after: the API loads no model itself. With a
  `compose.yaml` that has no `models` service 「背景を消す」 cuts by colour, news is ranked by its plain rules (the API's
  log and the alert `ModelsUnserved` say so), and new public pictures and videos stay in processing, since nothing
  screens them (`JobsUnserved`, `ScreeningStalled`), until `models` runs; nothing is lost. A server that shall not
  screen sets `TOKULY_MEDIA_SCREENING_DEVICE=off` before the deploy.
- Tell the owner the deploy step by step: [`backup.md`](../operate/backup.md#update), with every variable of `.env`
  that changed its meaning. For a server from before `media`: `WORKER_MEM_LIMIT` was the transcodes' limit and is now
  the limit of events and light jobs, so a value set for transcodes moves to `MEDIA_MEM_LIMIT`.
  For a server from before `models`: an `API_MEM_LIMIT` raised for the cut-out goes back to its default and the value
  moves to `MODELS_MEM_LIMIT`, the GPU of `compose.gpu.yaml` is reserved for `models` instead of `api`, and a
  directory of the news ranker mounted into `api` is mounted into `models`. The weights stay in their volume.
- A release that raises the ladder's version (`VERSION` in `backend/crates/media/src/process/ladder.rs`) changes how
  videos are encoded: the notes say so, and that older videos keep their renditions until the owner runs
  `docker compose exec worker tokuly reprocess start` (`--above 1080` for the large ones alone). Give the cost with it: per thousand
  one-minute videos about 10 hours for 1080p and 45 for 4K on a server with a card, and room for the new renditions beside
  the old ones for a day (140 and 740 GB). It needs no quiet hours, since uploads go first
  ([`hardware.md`](../operate/hardware.md#encoding-older-videos-again)). The first release with it counts every video before it as older.
- The first release with migration 2412 reads every OAuth token and code sealed before it once, right after the migrations
  (`OAuthStore::read_earlier_records`, seconds), to learn which consent each is from. The step goes, and `scopes` becomes
  `NOT NULL`, once a stable release has it.
- The first release with partitioned events (one entity's events in order): its worker also works off what the
  release before had published (`drain_unpartitioned` in `backend/crates/core/src/events/drain.rs`), so all roles of
  the server are updated together. Nothing is lost or handled twice while both run: a row both relays publish has one
  ID, which the stream takes once; the old consumers read only the old subjects and the new ones only the new; the
  numbering at the commit is the table's trigger (`0004_core_outbox_commit_order.sql`), so it holds for the old
  processes' events too. An old and a new event of one entity can cross until the drain is done. Going back leaves the
  events on the new subjects that were not handled yet unread.
  The release after it removes `events/drain.rs` with its two uses in `events/consumer.rs` (`create_all` then starts
  every partition at `ConsumeOptions::start`), its test (`old_events_are_drained_by_the_consumer_they_were_waiting_for`),
  and this line. `events::parse_subject` and `redrive_subject` stop knowing subjects without a partition only once
  the longest dead-letter retention has passed. The consumers' guards stay
  ([which and why](../develop/backend/cross-domain.md#guards)).
- The same release numbers events per partition and drops the `NOTIFY` of the outbox (`0006_core_outbox_partitions.sql`).
  Old processes go on writing events, and the trigger numbers theirs too. But a worker of the release before is no longer
  told of new events and looks every 2 seconds, so while it is the one that runs, and again after going back to it, events
  and the notifications they end in come up to 2 seconds late. The migration waits for open transactions that have
  written events and holds up new ones for that long. This line goes with the one above.
- The first release with jobs in PostgreSQL: its worker carries over what the release before queued on the bus
  (`carry_over_from_bus` in `backend/crates/core/src/jobs/drain.rs`), and a trigger turns the webhook retries its
  instances still schedule into jobs (`2407_dev_webhook_jobs.sql`). The release after it removes that module,
  `WAS_ON_THE_BUS`, the durable consumers `job-<kind>` of those kinds, the trigger and the column
  `next_attempt_at` (a new migration), and this line. The same for deliveries to other servers
  (`2609_federation_delivery_batches.sql`: its trigger and function, `next_attempt_at` with its index, the alias
  `delivery_id` of `DeliverJob`; `batch` becomes `NOT NULL`), and for the pushes the release before had sent
  (`devices_done` in `backend/crates/notify/src/delivery.rs` stops reading Valkey). The live domain stops consuming
  `live.stream.ended` (`on_stream_ended`), from which the release before started its archives.
  Nothing uses the queue on the bus then, and it goes too: `backend/crates/core/src/jobs/bus_queue.rs` with
  `JobOptions`, the stream `JOBS` (made in `bus.rs`, read in `job_coverage.rs`, `backlog.rs` and `admin/src/stats.rs`),
  the serde default of `Backfill::run` (`media/src/screening/job.rs`), and the tests that put jobs on the bus. Jobs the
  releases before gave up on lie in the stream `DEAD` and can be sent round again only while the bridge is there: before
  that update, `tokuly dead-letters list job-`, and `redrive job-` for what is still wanted.
- The first release that queues its mails: verification, reset, security and moderation mails are sent by `worker`, no
  longer by `api`. The notes say that `TOKULY_SMTP_URL` and `TOKULY_MAIL_FROM` have to be set for `worker` too, and that
  it has to reach the mail server (`compose.yaml` gives all roles the same settings), that no such mail goes out while
  no `worker` runs (`JobsUnserved` says so), and that mails given up on are dead letters of `job-core-mail`,
  `job-identity-link_mail` and `job-identity-password_reset`, which can be sent round again. While old and new processes
  run beside each other each mail is still sent once: an old API sends its own, a new one's wait for a new worker.
- The first release with an error tracker's setting: its notes name `TOKULY_ADMIN_ERROR_TRACKER_DSN` (nothing is sent
  without it) and the alert `ClientErrorsRising`, and say that crashes below JavaScript are reported from this version of
  the Android app on.
- `release.yml` makes the GitHub Release once the images are out, with the apps that were built. An app whose
  job failed is run again and its file added: `gh release upload <tag> <file>`, then `SHA256SUMS` again.

## Before the tag

- Tag a commit of `main` only. The tag run gets the Android signing key (the environment `release` admits
  `v*` tags only), and `v*` tags cannot be moved or deleted.
- End to end runs nightly and on the candidate branch; read its result there before the tag.
- A dry run of the apps: `gh workflow run release.yml --ref <branch>` builds and signs the apps with a key made
  for the run and keeps them as workflow artifacts; no images, no tag, no Release.

## Freezing migrations

A stable tag (`vX.Y.Z`) freezes every migration it ships. Before tagging, from the repository root:

```sh
cd backend/migrations && sha384sum [0-9]*.sql > frozen.sha384
```

and commit. `release.yml` refuses a stable tag whose `frozen.sha384` does not list exactly its migrations, or
whose schema does not upgrade from the stable release before it. A pre-release (`vX.Y.Z-beta.1`) skips both.
After a stable release, schema changes follow
[`docs/develop/backend/database.md`](../develop/backend/database.md#after-a-release).

## The tag

```sh
git tag -a vX.Y.Z -m "<summary>" <commit> && git push origin vX.Y.Z
```

The tag is annotated, and its message is a short English summary of what changed for users: it opens the
release notes, above GitHub's generated list of changes. `release.yml` refuses a lightweight tag.

A stable release that fixes a vulnerability begins its message with `Security:`. Servers read that mark once a day and
notify their admins (`backend/crates/admin/src/releases.rs`), so it is never used for anything else and never left out.

## What a release carries

The server images in the GitHub Container Registry, the self-host kit, and the apps people install: the
Android APK with its source maps and Tokuly Studio for Linux, Windows and macOS; and the
[SDK for mini apps](../develop/miniapps.md#installing-the-sdk) (`tokuly-miniapp-<its version>.tgz`), packed by the job
`miniapp-sdk` with nothing for a person to do. The server comes first: the images are published
and the Release is made even when an app's build fails; run that job again and add its file with
`gh release upload` (and `SHA256SUMS` again). The repository variable `APP_SERVER_URL`, when
set, is the server the apps offer at first launch (https only).

The last job, `source-maps`, gives the maps of the web and the app to the project's own
[error tracker](../operate/monitoring.md#an-error-tracker-of-your-own): the secret `SENTRY_AUTH_TOKEN` and the variables
`SENTRY_URL`, `SENTRY_ORG` and `SENTRY_PROJECT` of the environment `release`. Without the token it does nothing.

## The Android release key

Every released APK is signed with one key, and must stay so: a phone installs an update only over the same
key, and a lost key means every user reinstalls.

- Encrypted copies are in [`secrets/`](../../secrets/README.md); on a build machine the key lives outside the
  repository (on Linux: [`environments/linux.md`](environments/linux.md)).
- On GitHub: the secrets `ANDROID_KEYSTORE_BASE64` and `ANDROID_KEYSTORE_PASSWORD` of the environment `release`.
  `release.yml` pins the key's certificate (`RELEASE_CERT_SHA256`) and fails a release APK signed otherwise;
  dry runs sign with a throw-away key.
