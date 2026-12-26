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
- **Hours of work** (a transcode, an archive) are claimed on the row they are about, with a time that the run renews
  (`media_assets.heartbeat_at`, `live_streams.archive_changed_at`), so that two runs never write one result. Everything
  a run writes asks for its own claim (the asset's attempt, the time the archive last wrote): one that stood still until
  its claim lapsed and wakes up beside its successor stops, and changes nothing. A process
  that is told to stop hands its job back within seconds, and a transcode's claim with it; an archive's claim lapses
  later. A run that finds the thing claimed queues itself for the moment the claim lapses. Such a kind needs a `time_limit` of its own; the usual one is 15 minutes.
- **Urgent** (`const URGENT: bool = true`): somebody waits for it right now, so when its process dies another has it
  within ten seconds. For that, a process that stood still for six seconds is taken for dead too: running twice, even
  twice at once, has to be harmless and cheap. Urgent are `notify.push_urgent` (a call that rings, was missed or answered
  elsewhere, and an SOS), `chat.ringing` (phones ring until it is done) and `notify.push` (a message, a friend who
  arrived: news of the moment, and a second push takes the place of the first). Not urgent: what shows its progress on a
  screen but works for minutes (imports, exports), pages of an audience, and timers of a minute or slower.
- **Given up on**, the job stays in the table and is a [dead letter](cross-domain.md#dead-letters).

A job starts up to 50 ms after the commit, or after its `run_at`: each process looks that often for kinds with
work, and at once when it is asked to (`core.jobs.look_now()`, after the commit, for an urgent job this process does
itself). A worker that is told to stop gives running jobs 5 seconds and then hands them back, which costs no try.

**A process that died**, was paused or is cut off from the database is noticed by its silence (`core/src/jobs/alive.rs`):
its workers' rows are renewed every 2 seconds for urgent kinds and every 20 for the others, and whoever finds one
silent for 6 seconds, or 2 minutes, lets go of its jobs: 4 to 8 seconds after the process died, or 2 to 2½ minutes. That costs a try. An
urgent job is due at once, another waits as if it had failed, and each is given up on after its last try. A job that is
taken over **gets a new ID**: the library settles a job by its ID and does not ask who holds it, and this way a process
that only slept finds nothing to settle. A process that was silent itself (the database stood still or was started
again, or the process has just started) takes nothing over until it has been heard for five seconds, so that the others
are heard first: the only process there was, killed and started at once, has its urgent jobs back about 6 seconds after it started.

## An audience

Telling thousands of people, or servers, is not one job and not thousands. The transaction that causes it queues **one**
job that names what to tell of; each run tells one page of about 100, so no transaction is long, no crash repeats much
and other work gets its turn between pages.

- **How far it got is a column of the domain** (`announce_cursor`), not the payload. The run claims the page by moving
  the cursor from what it read (`UPDATE … WHERE announce_cursor IS NOT DISTINCT FROM $read`), and in that transaction
  writes the notifications and queues the next page under the same key. Of two runs at once one gets the page; a run
  after the end, or an event that comes again, finds the end.
- **Whom to tell is read for every page**, and so is what it is about: whoever left, was blocked or suspended, and
  whatever was deleted or shown to fewer since the last page, is out of the next.
- **Queuing the next page retires the run that queues it** (same key), so a process that dies after that commit does not
  have its page done again.
- **Rows that fare differently** (deliveries, each with its own answer and pause) are stored with a `batch` instead: a
  run takes those that are due and queues the batch's next job for the first that will be.

## Timers

```rust
core.jobs.every(Housekeeping, Schedule::HourlyAt(37), move || { … });   // a Kind whose Payload is Tick
```

One run per time of the clock (UTC) whatever the number of processes, never two at once, retried like a job; a time
that passed while no worker ran is made up for once. The next time replaces a run that still waits for a retry, so a
timer gets only the tries that fit into half its period (a kind of every 10 minutes 8, not 12): one that always fails
is given up on, and seen, each time. Kinds of the same period get different minutes
(`EveryMinutes(5, 2)` is at 2, 7, 12 past the hour), so that the heavy ones do not start together. An interval that is a setting
becomes a schedule with `Schedule::about(seconds, minute)`: that often, or a little more often where the clock cannot be
divided by it (45 seconds is every 30, 50 minutes every 30, 5 hours every 4), and at least daily.

**Faster than a minute** there are two ways:

- What knows when it is due (a call that nobody answers: `chat.ringing`) is a job with a `run_at`, queued in the
  transaction that starts it.
- What has to be looked at (another server, who fell silent) is `Schedule::EverySeconds(n)`. That is one job a minute,
  whose run does the work at each multiple of `n` seconds of that minute, not a row for each time. It is urgent by itself:
  when its process dies, another goes on within ten seconds, and one that is told to stop hands it over at once. A time
  that fails is logged and the next one comes all the same; a minute in which every time failed is given up on, and seen,
  until the next minute's run takes its place.

**A run over many things** (accounts, rooms, files that are due) gives each its turn, whether or not another's fails:
`jobs::Turns` logs each failure with what it was about and returns the first at the end, so that the run fails and is
counted. What fails is still due next time, so the list of what is due has no limit, or is read on by pages from behind
the last ID; a run that takes the oldest hundred each time does nothing for the others once a hundred fail. Each thing is claimed,
changed and told of in a transaction of its own, not a batch in one, which would fail as a whole with one of them; a
batch is for a single statement over a set, with nothing done for each row. The steps of
a run that have nothing to do with each other are turns too. A run stops at a failure only where what follows builds on
it, and says so.

In a test, `TestApp::tick("<kind>")` does a timer's work there and then. A job queued for the kind would wait behind the
run of the minute, which sleeps between its times.

There are no interval loops for periodic domain work. What stays a loop is a process looking after itself: heartbeats,
caches, metrics (a gauge keeps what its process measured last, so each one measures), its own disk
(`Media::keep_scratch_tidy`), and writing out what it holds in memory (the location history of `geo`). No other process
could do these for it.

## Mail

A mail about something that is stored is queued with it: `mail::queue(&mut tx, &core.keys, user_id, &letter)`
(`tokuly_core::mail`, the job `core.mail`). It is tried for an hour and a half while the mail server is away, and then
is a dead letter. `core.mail.send` is only for what is repeated already: a job, or the handler of an event. A mail
that must not go out any more when its time comes (a link that is void) is a kind of its own, which looks first
(`identity.link_mail`).

The payload of a job is read by whoever sees the dead letters or a copy of the database. An address, a token or a
person's words in it are sealed (`tokuly_core::keys::Sealed`); the ID of the account stays readable, since what is left
of a job goes with the account by it. What a mail server answers is stored without the address.

## Is it done?

Every process that does jobs announces which kinds it takes, and checks once a minute that each declared kind, and each
kind with jobs waiting, is taken by someone (`tokuly_core::job_coverage`). A kind nobody takes is an error in the log
that names it and the role to start, and `tokuly.jobs.unserved`. The media role is healthy while it takes its jobs
(`/healthz`, on `TOKULY_WORKER_HEALTH_LISTEN`). The console's backlog and the metrics of consumers show the
queue as `JOBS`, beside the streams, and each kind as a consumer of it (`job-dev-webhook-deliver`);
`tokuly.jobs.runs` counts the runs by outcome.

## The queue

The table and the taking of jobs are the crate [`graphile_worker`](https://docs.rs/graphile_worker) (MIT). Domains never
name it: only `core::jobs` and `core::db` do, and a migration queues with `enqueue_jobs(kind, payloads, keys, due, tries)`
(`0003_core_enqueue_jobs.sql`; the key as `<kind>:<key>`). Should it stop being maintained, we keep its schema, which is plain tables and SQL functions,
and fork it or write the taking of jobs ourselves behind `core::jobs`.

- **Schema `graphile_worker`.** `_private_jobs` holds what waits, runs or was given up on; a job that is done is deleted
  with its completion, so nothing piles up. `_private_tasks` are the kinds, `_private_workers` the heartbeats (ours; the library's own recovery is off),
  `_private_known_crontabs` when each timer last ran, `_private_job_retirements` the jobs a newer one replaced.
  `core.prune_failed_jobs` deletes what was given up on after `TOKULY_DEAD_LETTER_RETENTION_DAYS`. The tables have
  row-level security without policies: only the role that owns them (the one that migrated) sees rows.
- **Who migrates it.** The crate, not our files: `tokuly migrate` (and `tokuly all`) runs its migrations before ours.
  A worker that starts on a database that lacks some applies them too, which happens only if `migrate` was left out.
  They are recorded in `graphile_worker.migrations`. The comment of `enqueue_jobs` names the one it was written for;
  when the two differ, `migrate` fails and nothing starts (`core::db::check_enqueue_jobs`).
- **Upgrading the crate.** It is pinned to one version (`=`), and an upgrade is a pull request of its own that reads the
  new files of `graphile_worker_migrations`. A worker keeps working on a newer schema unless one of them is marked
  *breaking*: then those of the release before stop taking jobs the moment the database is migrated, and the release
  notes say that all roles are updated together. Check what reads or writes its tables directly: `core/src/jobs/alive.rs`, `failed.rs`, `queued.rs`
  and `wake.rs`, the function `enqueue_jobs` against its `add_jobs` (a migration replaces it and its comment, also when
  only the number changed; `a_job_is_queued_as_the_library_would` compares the rows of both), and the index `jobs_by_kind`. `wake.rs` also
  rewrites one condition of its statement that takes a job; if the text changed, nothing breaks but floods cost the
  other kinds time again, and `a_worker_asks_for_the_jobs_of_its_kind_alone` fails.
- **No `NOTIFY`.** A commit that notifies holds one lock of the whole server until its WAL is on disk, so such commits
  are flushed one at a time, whatever the number of writers (`PreCommit_Notify` in PostgreSQL's `async.c`). The crate's
  `add_job` always notifies; `enqueue_jobs` does the same work without it. (The crate queues the timers itself, with
  the notification: one per timer and time of the clock, a few a minute.) Instead each process asks every 50 ms which
  of its kinds have a due job, one statement of an index probe per kind (about 0.5 ms, most of it planning), and wakes their workers. Nothing
  here needs a session of its own, so a pooler in transaction mode would do. A `NOTIFY` in a transaction of its own
  after the commit would hold nobody up, but was no faster than asking the own process to look: p50 7 to 13 ms and p95 35 to
  39 ms against 6 to 12 and 26 to 38, where waiting for the next look has 23 to 30 and 65 to 77 (load 33 to 39).
- **Cost.** A commit that queues a job costs about what any insert does and shares its flush with others: eight writers
  queued 500 to 1,600 a second on a busy development machine where they had 170 to 520 with `NOTIFY`, and 12,000 to
  39,000 jobs a second in transactions of 100.
- **Floods.** A worker takes its kind's jobs from the index `jobs_by_kind`, so 200,000 due jobs of one kind cost the
  others nothing measurable (under 0.5 ms a look; 91 ms before). The look and the taking of a job are planned each
  time: a plan PostgreSQL kept from when nothing was due took 20 to 120 ms once the flood was there, until the next
  `ANALYZE`. They still share the database and the process: an
  audience is pages, not a job each.
- **Logs.** The crate logs the payload of a job that fails; that target is switched off whatever `RUST_LOG` says
  (`core/src/telemetry.rs`), and `core::jobs` logs the failure without it.
