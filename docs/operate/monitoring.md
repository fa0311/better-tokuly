# Monitoring

The `monitoring` Compose profile runs Prometheus, the alerts with an Alertmanager that sends them to the operator,
and a Grafana with Tokuly's dashboards. A new `.env` has it on; an existing one gets these lines:

```sh
# .env (comma-separate other profiles)
COMPOSE_PROFILES=monitoring
TOKULY_OTLP_METRICS_ENDPOINT=http://prometheus:9090/api/v1/otlp/v1/metrics
TOKULY_STORAGE_METRICS_ENDPOINT=http://prometheus:9090/api/v1/otlp/v1/metrics
TOKULY_ADMIN_ALERTMANAGER_URL=http://alertmanager:9093
```

After `docker compose up -d`, open http://localhost:3002: the dashboards are there without a login. To run without
monitoring, take the profile and the three addresses out.

| Dashboard | Shows |
|---|---|
| Tokuly | the alerts that fire, requests, errors and latency per RPC, realtime connections, event lag and dead letters, jobs, federation delivery, errors of the web and the apps by release and by route |
| Infrastructure | the host (CPU, memory, traffic per service), its disks and what the media store holds by kind with its growth per day, the containers (memory against each limit, restarts, kills at the limit), the GPU, and the essentials of PostgreSQL, Valkey, NATS, ClickHouse, storage and LiveKit |
| Postgres / Valkey / NATS | the exporter projects' own dashboards ([sources and licences](../../infra/grafana/dashboards/Infrastructure/NOTICE.md)) |

- **Collection.** PostgreSQL, Valkey and NATS have exporters beside them; Prometheus scrapes ClickHouse and LiveKit
  directly. The backend and the storage service push OTLP to Prometheus (its OTLP receiver; no collector in between).
  The host's CPU, memory and disks come from node-exporter, the containers' memory, CPU, traffic and restarts from
  cAdvisor, and the blackbox exporter asks each service's health address and reads the HTTPS certificate.
- **GPU.** With [`compose.gpu.yaml`](../../compose.gpu.yaml) the profile also runs
  [nvidia_gpu_exporter](https://github.com/utkuozdemir/nvidia_gpu_exporter), which reads `nvidia-smi`: utilisation,
  memory, encoder and decoder load, temperature and power, beside what Tokuly's models hold and load
  ([`hardware.md`](hardware.md#gpu)).
- **Media storage.** The worker lists the object store every hour (`[admin] storage_usage_interval_minutes`; 0
  turns it off) and reports bytes and objects per kind of key (`tokuly_storage_bytes`, `tokuly_storage_objects`:
  `originals`, `video`, `img`, …). The staff console's dashboard shows the same numbers with each kind's growth per
  day. Live recordings in progress and backups are files on the host: their disks are in the Disks row, the last
  backup's size beside the media kinds.
- **Web and apps.** An uncaught error, an unhandled promise or a failed render in the web or the app, and a crash of
  the Android app below JavaScript, is reported to this server (`tokuly_client_errors_total` by platform, kind, release
  and route pattern). The stack is in the server's log, one line `client error` each with a `fingerprint` that is the
  same for the same failure: with the `observability` profile `{service_name="tokuly"} |= "client error"` in Loki,
  otherwise `docker compose logs api | grep 'client error'`. It names the built files; with an
  [error tracker](#an-error-tracker-of-your-own) it names the source. No account, address or written text is in a
  report ([what is](../domains/admin.md#behaviour)); `[admin] client_error_reports = false` takes none, and each person
  can turn theirs off under Settings, Privacy. An app that fails at every start is reported too: its first act is to send
  what the start before left. Not so a crash of Android code before JavaScript runs, at every start: that stays on the phone.
- **Log levels.** A job that failed, or whose process stopped while it did it, and that will be done again is a `WARN`
  line; one that is given up on is an `ERROR` line and a [dead letter](../develop/backend/cross-domain.md#dead-letters).
  An update leaves some twenty such `WARN` lines of the worker: the database is restarted with it, so what the old
  worker was doing is taken over by the new one.
- **Lines to expect.** Nothing is to be done about these:
  - `blackbox-exporter` (`Probe failed`), `postgres-exporter` (`error scraping dsn`) and `worker` (`the media server cannot
    be reached`) in the first minute after `up -d`: they ask services that are still starting. When it lasts, the
    [alerts](#alerts) say so.
  - `grafana`, eight `WARN` lines `Skipping migration: Already executed` at every start with a new container: its
    database is made anew, and these steps are for older ones.
  - `mediamtx`, `ERR [API] connection not found`: Tokuly disconnects whoever sends to a stream that is over, and the
    encoder had left by itself a moment before.
  - `mediamtx`, `WAR [WebRTC] … skipping track 2 (MPEG-4 Audio)`: WebRTC does not carry the AAC sound encoders send over
    RTMP and SRT. A viewer gets the stream with its sound over HLS.
  - `mediamtx`, `WAR [RTMP] … skipping track 2 (Opus)`: `media` reads the picture of a stream sent from a browser to make
    its lower qualities. Their sound is the stream's own.
  - `mediamtx`, `WAR … [recorder] sample of track 2 received too late, discarding`, once or twice as a stream begins: the
    recording starts with the first picture, and a moment of sound came before it. Many of them:
    [a recording whose picture is ahead of the sound](hardware.md#live-streams).
  - `mediamtx`, `WAR [HLS] … part duration changed from … to …`: a browser does not send its pictures at an even pace, and
    MediaMTX fits the pieces of its low-latency playlist to them. It names iOS because Apple's own player wants them even;
    the web plays through hls.js wherever the browser can run it.
  - On the very first start: `migrate` and `search`, a `404` for each search index, and `postgres`, `relation … does not
    exist`, which are made right after; `tiles`, `404` once or twice while it looks for the newest build of the map.
    `postgres`, `enabling "trust" authentication for local connections`: local is inside its own container; over the
    network it asks for the password.
  - `mailpit`, `listening … without --ui-auth-file`: its page is published on `127.0.0.1` only.
  - `node-exporter`, `Failed to open directory, disabling udev device properties` and a metric it calls deprecated: a disk's
    model name is missing from the metrics, nothing else.
  - `edge`, `HTTP/2 skipped because it requires TLS` and the same of HTTP/3: port 80 speaks HTTP/1.1.
  - `edge`, `server is listening only on the HTTP port, so no automatic HTTPS will be applied to this server`: no domain is
    set, so the site is plain HTTP. That is right for `http://localhost` and behind a proxy that brings the
    certificate; for HTTPS of its own, set [the address](install.md#2-the-address).
  - `edge`, `aborting with incomplete response` with `"error":"reading: context canceled"`: somebody closed the page or
    opened another while an answer was still coming. Caddy has no setting for this line. With another `error`, the
    service named in `upstream` broke off: read its log.
  - `models`, `pthread_setaffinity_np failed`: on a machine that gives Docker fewer cores than it has, the models' library
    cannot tie its threads to the others. They run all the same.

  Three lines do ask for something. `the development payment provider is enabled in production`: everybody gets coins
  for free until `dev_provider` is `false` in `config/tokuly.toml`. `valkey`, `Memory overcommit must be enabled`: a
  setting of the machine, made once with
  `echo vm.overcommit_memory=1 | sudo tee /etc/sysctl.d/99-valkey.conf && sudo sysctl --system`.
  `livekit`, `UDP receive buffer is too small for a production set-up`: with many people in calls at once, sound and
  picture can be lost on the way in. Also a setting of the machine, in the size the line suggests:
  `echo net.core.rmem_max=5000000 | sudo tee /etc/sysctl.d/99-livekit.conf && sudo sysctl --system`, then
  `docker compose restart livekit`, which ends the calls that are going on.
- **Exposure.** Grafana and Alertmanager listen on `127.0.0.1` only. Grafana is read-only: dashboards come from the
  files in [`infra/grafana`](../../infra/grafana), edits in the UI are not kept. Prometheus and the exporters publish
  no ports. cAdvisor runs privileged and node-exporter sees the host's filesystem read-only: both need it to measure
  the machine.
- **Elsewhere.** To send metrics to another backend (Grafana Cloud, Datadog, an OTel Collector), change the OTLP
  endpoints.
- **Memory.** The profile adds about 2.2 GB of limits (1.6 GB with `compose.small.yaml`, 64 MB more with the GPU
  exporter) outside the budget in [`hardware.md`](hardware.md#memory); in use it stays under 1 GB.

The `observability` profile is a different thing: a Grafana with traces, logs and metrics (Loki, Tempo, Prometheus) at
http://localhost:3001. It needs `TOKULY_OTLP_ENDPOINT=http://observability:4317`.

## An error tracker of your own

The reports can also go to an error tracker that takes Sentry's protocol, such as a
[GlitchTip](https://glitchtip.com) you host, which groups them and shows where in the source each one happened. The
browsers and phones keep talking to your Tokuly server only, and the server hands the cleaned report on. With
`TOKULY_ADMIN_ERROR_TRACKER_DSN` unset nothing is sent anywhere.

1. Make an organisation and a project (platform: JavaScript) in the tracker and put the project's DSN into `.env`:
   `TOKULY_ADMIN_ERROR_TRACKER_DSN=https://<key>@errors.example.com/1`. Then `docker compose up -d`.
2. Make a token there that may write releases (`project:releases`, `project:write`) and put it into `.env` with the
   three names below.
3. After every update run `tools/upload-source-maps.sh`. It takes the web's source maps out of the `web` image, which
   does not serve them, and the app's from the release (`tokuly-<version>-app-source-maps.tar.gz`), and gives both to
   your tracker. People with an older app: `tools/upload-source-maps.sh app <version>`. An app you built yourself:
   `apps/mobile/scripts/source-maps.sh` packs its maps, and `upload-source-maps.sh app <file>` takes the archive.

GlitchTip needs up to a minute to unpack an upload; an error that arrives before then keeps the names of the built
files. A crash of the Android app below JavaScript needs no upload: it names class and function, and of native code
the signal only (`SIGSEGV`). A tracker that does not answer costs only its copy: the log and the metric have every report. Name the tracker
in your [privacy policy](configuration.md#terms-privacy-policy-and-community-rules) when somebody else runs it.

## Alerts

The rules are in [`infra/prometheus/rules/alerts.yml`](../../infra/prometheus/rules/alerts.yml). `critical` means
people are affected now, `warning` that they will be unless someone acts.

| Alert | Fires when | Severity |
|---|---|---|
| `ServiceDown` | the health address of api, realtime, worker, media, models, web, edge, storage, search or mediamtx fails for 2 minutes | critical |
| `PostgresDown`, `ValkeyDown` | the exporter cannot connect for 1 minute | critical |
| `MetricsTargetDown` | Prometheus cannot read a service or exporter for 5 minutes | warning |
| `ContainerRestarting` | a container started 3 times in 15 minutes | warning |
| `ContainerOutOfMemory` | a container was killed at its `mem_limit` | warning |
| `ContainerNearMemoryLimit` | a container is above 92% of its limit for 15 minutes | warning |
| `ApiErrorRate` | more than 5% of the API's requests answer 5xx for 10 minutes | critical |
| `ApiSlow` | the API's 95th percentile is above 2 seconds for 15 minutes | warning |
| `ClientErrorsRising` | the web, or one of the apps, reports more than 30 errors in 15 minutes and more than five times what the day before had, for 5 minutes: often a new release | warning |
| `OutboxStuck` | the oldest event not yet published is older than 5 minutes | critical |
| `EventBlocked` | an event more than 10 minutes old keeps failing in a consumer because something it needs does not answer (or its handler hangs), and the later events of its partition wait for it | warning |
| `QueueBacklog` | a consumer has more than 500 messages waiting and has not caught up for 30 minutes | warning |
| `DeadLetters` | messages were given up on (until they are sent round again or removed) | warning |
| `JobsUnserved` | no process does a kind of job for 5 minutes: a container of the backend is missing (the worker's log names it) | critical |
| `ScreeningStalled` | an upload has waited more than 10 minutes for its [screening](moderation.md), for 5 minutes: `models` is missing or cannot load its model; public uploads are not shown until it is back | critical |
| `ModelsUnserved` | a model has had no process that serves it for 5 minutes: the `models` container is missing or cannot be reached (the API's log names the model) | warning |
| `JobsFailing` | a job failed for good 3 times in an hour | warning |
| `TranscodesFailing` | more than half of the video transcodes of 30 minutes failed (at least 3) | warning |
| `PostgresConnectionsNearLimit` | more than 80% of `max_connections` are used for 5 minutes | warning |
| `ValkeyNearMaxMemory`, `ValkeyAtMaxMemory` | Valkey is above 85% of `maxmemory` for 10 minutes; above 97%, where writes are refused | warning; critical |
| `LimitsNotCounted` | more than 20 calls in 5 minutes could not be counted against their [rate limits](#limits-that-cannot-count), for 2 minutes | warning |
| `DiskSpaceLow`, `DiskSpaceCritical` | a filesystem of the host has less than 15% free; less than 5% | warning; critical |
| `DiskFullWithinAWeek` | a filesystem under half free runs out within 7 days at the last day's growth | warning |
| `HostMemoryLow` | less than 5% of the host's memory is available for 10 minutes | warning |
| `CertificateExpiresSoon`, `CertificateExpiresVerySoon` | the HTTPS certificate ends within 14 days (Caddy renews a month ahead); within 3 | warning; critical |
| `BackupFailed` | the last backup failed | critical |
| `BackupTooOld`, `NoBackup` | the last successful backup is older than 36 hours; none was recorded in 3 days | warning |
| `DatabaseLogNotArchived` | with [`TOKULY_PITR`](backup.md#the-database-at-any-minute) on, PostgreSQL's log has not reached the repository for 10 minutes | critical |
| `NotificationsFailing` | Alertmanager could not deliver notifications | warning |

Every disk the host has mounted is watched, so media on another disk or a NAS is covered without a setting. The
certificate is checked when `TOKULY_PUBLIC_URL` is `https`. Every backup writes how it ended to
`metrics/backup.prom` (`TOKULY_METRICS_DIR` moves the directory), which node-exporter reads.

### Limits that cannot count

Rate limits are counted in Valkey. While it does not answer, a limit in front of an account, money or somebody else's
server refuses ("try again in a moment"): nobody can sign in, sign up, reset a password or pay, and
webhooks wait: about half an hour (a delivery that failed for longer is a failed job, started again from the console).
Every other limit lets the call through, so the rest of Tokuly stays usable without its limits.
`tokuly_limits_uncounted_total` counts both, by `limit` and `outcome` (`refused`, `let_through`), and the log of the
service names each limit once a minute (`a rate limit could not count`).

When it rises:

1. `ValkeyDown` fires too: start Valkey again (`docker compose up -d valkey`; its log says why it stopped).
2. `ValkeyAtMaxMemory` fires too: Valkey refuses to count. Raise its memory as that alert says.
3. Neither fires: Valkey is slow or the backend cannot reach it. Look at its CPU and slow commands on the Valkey
   dashboard, and at the network between the two.

Every call asks Valkey anew, so limits count again as soon as it answers; the only thing left to do is to send dead
letters of a longer outage again.

### Where they go

Alertmanager sends each alert when it starts, again every 12 hours while it lasts, and when it ends, to every
address set in `.env`:

| Variable (`.env`) | Sends to |
|---|---|
| `TOKULY_ALERT_DISCORD_WEBHOOK_URL` | a Discord channel's webhook |
| `TOKULY_ALERT_SLACK_WEBHOOK_URL` | a Slack incoming webhook |
| `TOKULY_ALERT_WEBHOOK_URL` | any address that takes Alertmanager's JSON; for ntfy, `https://<server>/<topic>?template=alertmanager` |
| `TOKULY_ALERT_EMAIL_TO` | e-mail addresses (comma-separated), through `TOKULY_SMTP_URL`; `TOKULY_ALERT_EMAIL_FROM` sets the sender |

After changing them, `docker compose up -d`, then `tools/alert-test.sh` sends a sample alert. With none set, alerts
are still listed: on the Tokuly dashboard, on Alertmanager's page (http://localhost:9093) and on the staff console's
dashboard, which asks Alertmanager (`TOKULY_ADMIN_ALERTMANAGER_URL`).

### Silencing and changing

- Silence an alert for a while (planned work, a known problem) on Alertmanager's page, or
  `docker compose exec alertmanager amtool silence add alertname=DeadLetters --duration=2d --comment="known" --alertmanager.url=http://localhost:9093`.
- Change a threshold in `infra/prometheus/rules/alerts.yml`, or add rules in another `.yml` file beside it, and
  `docker compose restart prometheus`. `docker compose run --rm --no-deps --entrypoint promtool prometheus test rules /etc/prometheus/tests/alerts_test.yml`
  runs the rules' tests.

## Settings

| Variable (`.env`) | Default | Meaning |
|---|---|---|
| `TOKULY_MONITORING_PORT` | `3002` | Grafana's port, bound to `127.0.0.1` |
| `TOKULY_ALERTMANAGER_PORT` | `9093` | Alertmanager's port, bound to `127.0.0.1` |
| `TOKULY_ALERT_REPEAT_INTERVAL` | `12h` | how often a lasting alert is sent again |
| `TOKULY_METRICS_RETENTION` | `15d` | how long Prometheus keeps metrics |
| `TOKULY_METRICS_DIR` | `./metrics` | where a backup records its outcome |
| `TOKULY_OTLP_METRICS_ENDPOINT` | none | where the backend sends metrics (OTLP/HTTP, full URL); unset, they go with the traces to `TOKULY_OTLP_ENDPOINT` |
| `TOKULY_STORAGE_METRICS_ENDPOINT` | none | where the storage service sends metrics (OTLP/HTTP) |
| `TOKULY_ADMIN_ALERTMANAGER_URL` | none | where the backend asks for the alerts the staff console shows |
| `TOKULY_ADMIN_ERROR_TRACKER_DSN` | none | the error tracker the reports of the web and the apps are handed on to |
| `SENTRY_URL`, `SENTRY_ORG`, `SENTRY_PROJECT`, `SENTRY_AUTH_TOKEN` | none | that tracker's address, organisation, project and token, for `tools/upload-source-maps.sh` only |
