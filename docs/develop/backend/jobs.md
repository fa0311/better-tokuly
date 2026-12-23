# Jobs and timers

Work that a request, an event or the clock causes and nobody waits for (`tokuly_core::jobs`). A job is a row in
PostgreSQL, written in the transaction that causes it: both are there or neither.

## A kind of job

```rust
/// Sends one delivery.
pub struct Deliver;

impl Kind for Deliver {
    type Payload = DeliverJob;                                      // serde; only grows
    const KIND: JobKind = JobKind::worker("dev.webhook.deliver");   // the name, and the role that does it
    fn key(job: &DeliverJob) -> Option<String> { Some(job.delivery_id.to_string()) }
}

// While the domain is constructed, in every process:
core.jobs.serve(Deliver, ServeOptions { concurrency: 16, time_limit }, handler);

// In the transaction that causes it:
jobs::enqueue(&mut tx, Deliver, &DeliverJob { delivery_id }, EnqueueOptions { run_at }).await?;
```

- **Transaction.** `enqueue` takes nothing but an open transaction. Work that follows a commit and is lost when the
  process dies there is the fault this replaces.
- **Role.** `JobKind::worker`, `::media` (runs FFmpeg or decodes media, and may run out of memory without stopping
  events) or `::models` (loads an ML model). Every process knows every kind; the server starts those of its roles after
  the consumers (`Core::start_jobs`), `tokuly all` all of them. Which kinds a role does is written nowhere else. A new
  role is a variant of `Process`, listed in `JOB_ROLES`, with a constructor on `JobKind`, a command of the binary and a
  Compose service.
- **Key.** Jobs with the same key are one: queueing it again replaces the one that waits (payload and time) and follows
  the one that runs. Give one wherever a second job would do the same work. The handler goes by what is on file, not by
  what was true when the job was queued.
- **At least once, in no order.** A job runs again when its process dies in the middle, and two jobs run in either
  order. What needs an order is an [event with a key](cross-domain.md#keys-and-order), or checks the state it finds.
- **Retries** are the kind's `RETRIES` (12 tries over about half an hour unless it says otherwise). An error no retry
  cures (`AppError::is_permanent`) ends the job at once; "not found" is often a race and gets six tries. A panic and a
  run over its `time_limit` are failures like any other. Trying *somebody else's* endpoint again hours later is not a
  retry of the job but its next job, with a `run_at`: the attempt was made, and giving up is not a dead letter.
- **Given up on**, the job stays in the table and is a [dead letter](cross-domain.md#dead-letters).

A job starts within milliseconds of the commit (the worker is notified), one with a `run_at`, and a retry, up to 5
seconds after its time. A worker that is told to stop gives running jobs 5 seconds and then hands them back, which costs
no try. The jobs of a process that died are taken over after two to three minutes, and that costs one: the job waits
for its next try as if it had failed, and is given up on after its last.

## Timers

```rust
core.jobs.every(Housekeeping, Schedule::HourlyAt(37), move || { … });   // a Kind whose Payload is Tick
```

One run per time of the clock (UTC) whatever the number of processes, never two at once, retried like a job; a time
that passed while no worker ran is made up for once. The next time replaces a run that still waits for a retry, so a
timer gets only the tries that fit into half its period (a kind of every 10 minutes 8, not 12): one that always fails
is given up on, and seen, each time. Kinds of the same period get different minutes. There are no
interval loops for periodic domain work. What stays a loop is a process looking after itself (heartbeats, caches,
metrics). The clock's resolution is a minute; work that is due sooner is a job with a `run_at`, not a faster timer.

## Is it done?

Every process that does jobs announces which kinds it takes, and checks once a minute that each declared kind, and each
kind with jobs waiting, is taken by someone (`tokuly_core::job_coverage`). A kind nobody takes is an error in the log
that names it and the role to start, and `tokuly.jobs.unserved`. The media role is healthy while it takes its jobs
(`/healthz`, on `TOKULY_WORKER_HEALTH_LISTEN`). The console's backlog shows the kinds as consumers of `JOBS`
(`job-dev-webhook-deliver`); `tokuly.jobs.runs` counts the runs by outcome.

## The queue

The table and the taking of jobs are the crate [`graphile_worker`](https://docs.rs/graphile_worker) (MIT). Domains never
name it: only `core::jobs` and `core::db` do, and a migration may call `graphile_worker.add_job` (named arguments, the
key as `<kind>:<key>`). Should it stop being maintained, we keep its schema, which is plain tables and SQL functions,
and fork it or write the taking of jobs ourselves behind `core::jobs`.

- **Schema `graphile_worker`.** `_private_jobs` holds what waits, runs or was given up on; a job that is done is deleted
  with its completion, so nothing piles up. `_private_tasks` are the kinds, `_private_workers` the heartbeats,
  `_private_known_crontabs` when each timer last ran, `_private_job_retirements` the jobs a newer one replaced.
  `core.prune_failed_jobs` deletes what was given up on after `TOKULY_DEAD_LETTER_RETENTION_DAYS`. The tables have
  row-level security without policies: only the role that owns them (the one that migrated) sees rows.
- **Who migrates it.** The crate, not our files: `tokuly migrate` (and `tokuly all`) runs its migrations before ours.
  A worker that starts on a database that lacks some applies them too, which happens only if `migrate` was left out.
  They are recorded in `graphile_worker.migrations`.
- **Upgrading the crate.** It is pinned to one version (`=`), and an upgrade is a pull request of its own that reads the
  new files of `graphile_worker_migrations`. A worker keeps working on a newer schema unless one of them is marked
  *breaking*: then those of the release before stop taking jobs the moment the database is migrated, and the release
  notes say that all roles are updated together. Check the statements of `core/src/jobs/failed.rs` and `queued.rs`,
  which read its tables directly, and `add_job`'s arguments.
- **Connections.** Each kind has a worker of its own on the process's pool, and one connection per process listens for
  new jobs (`LISTEN`). That needs a session: Tokuly connects straight to PostgreSQL, and a pooler in transaction mode
  would cut the notifications, leaving the look every 5 seconds.
- **Cost.** Commits that notify take turns in PostgreSQL, whatever the number of writers, and queuing one job takes 1 to 2
  ms: a few hundred transactions a second can queue a job, on the whole server. Many jobs in one transaction share its
  notification (well over 1,000 a second), so a fan-out queues its jobs together, or is one job that queues the next
  batch. Every kind reads one index in the order of time: 200,000 jobs of one kind that are due cost the others about
  0.2 s at every look, so a flood is split, not queued at once.
- **Logs.** The crate logs the payload of a job that fails; that target is switched off whatever `RUST_LOG` says
  (`core/src/telemetry.rs`), and `core::jobs` logs the failure without it.

## Kinds that are still on JetStream

Most kinds are queued on the NATS stream `JOBS` after the commit (`core.jobs.enqueue`, `core.jobs.handle`) and move one
by one ([#2073](https://github.com/fa0311/better-tokuly/issues/2073)). No new kind starts there. A kind that moves sets
`WAS_ON_THE_BUS` for one release: its worker carries over what is, or still arrives, on the stream.
