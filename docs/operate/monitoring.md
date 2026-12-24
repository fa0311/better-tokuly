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
- **Web and apps.** An uncaught error or a failed render in the web or the app is reported to this server and to
  nobody else (`tokuly_client_errors_total` by platform, kind, release and route pattern). The stack is in the
  server's log, one line `client error` each with a `fingerprint` that is the same for the same failure: with the
  `observability` profile `{service_name="tokuly"} |= "client error"` in Loki, otherwise
  `docker compose logs api | grep 'client error'`. The web's stack names the built files (no source maps are
  published). No account, address or written text is in a report; `[admin] client_error_reports = false` takes none,
  and each person can turn theirs off under Settings, Privacy.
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
| `DiskSpaceLow`, `DiskSpaceCritical` | a filesystem of the host has less than 15% free; less than 5% | warning; critical |
| `DiskFullWithinAWeek` | a filesystem under half free runs out within 7 days at the last day's growth | warning |
| `HostMemoryLow` | less than 5% of the host's memory is available for 10 minutes | warning |
| `CertificateExpiresSoon`, `CertificateExpiresVerySoon` | the HTTPS certificate ends within 14 days (Caddy renews a month ahead); within 3 | warning; critical |
| `BackupFailed` | the last backup failed | critical |
| `BackupTooOld`, `NoBackup` | the last successful backup is older than 36 hours; none was recorded in 3 days | warning |
| `NotificationsFailing` | Alertmanager could not deliver notifications | warning |

Every disk the host has mounted is watched, so media on another disk or a NAS is covered without a setting. The
certificate is checked when `TOKULY_PUBLIC_URL` is `https`. Every backup writes how it ended to
`metrics/backup.prom` (`TOKULY_METRICS_DIR` moves the directory), which node-exporter reads.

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
