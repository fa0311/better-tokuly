//! The `tokuly` binary.
//!
//! One image, several roles — pick one per container:
//!
//! - `tokuly api`       Connect RPC API (Connect, gRPC and gRPC-Web on one port)
//! - `tokuly realtime`  realtime gateway (WebTransport + WebSocket)
//! - `tokuly worker`    background work: outbox relay, event consumers, timers, jobs
//! - `tokuly media`     the jobs that run ffmpeg or decode media: transcodes, live clips and
//!   archives, cover frames, images and voice messages
//! - `tokuly models`    runs the models (the cut-out, the news ranker) for the others and screens
//!   uploads
//! - `tokuly migrate`   database migrations and one-time infrastructure setup
//! - `tokuly all`       everything in one process (development)
//!
//! `tokuly healthcheck <url>` is the container health probe for these roles.
//! `tokuly promote-admin`, `tokuly dead-letters`, `tokuly rekey`,
//! `tokuly forget-replaced-keys`, `tokuly sessions` and `tokuly screening` are the operator's tools.
//!
//! `tokuly demo` is not a role of the server but a client of it: the demo
//! simulator (`tokuly-demo`), which needs the API's address and nothing of
//! the infrastructure.
//!
//! Settings come from the command line, the `TOKULY_*` environment, the
//! `tokuly.toml` named by `TOKULY_CONFIG` and the staff console, in that
//! order (see `settings.rs`); `tokuly config example` prints every one.
// Apple's linker says so of the debug binary's size (`__eh_frame section too large`): looking up a
// frame while a panic unwinds is slower, nothing else. rust-lang/rust#159105 is to quiet it for everyone.
#![cfg_attr(all(target_os = "macos", debug_assertions), allow(linker_messages))]

use std::{ffi::OsString, time::Duration};

use clap::{Parser, Subcommand};
use tokuly_core::{
    Core,
    config::Config,
    settings::{Process, Settings},
    telemetry,
};

#[cfg(test)]
mod anonymous_cases;
#[cfg(test)]
mod answered_again;
mod api_version;
mod app;
mod bot_lookups;
#[cfg(test)]
mod bot_notes;
#[cfg(test)]
mod bot_reads;
mod bridges;
#[cfg(test)]
mod cards_across_a_block;
#[cfg(test)]
mod cards_in_texts;
#[cfg(test)]
mod copied_addresses;
#[cfg(test)]
mod dated;
#[cfg(test)]
mod event_keys;
#[cfg(test)]
mod every_age;
#[cfg(test)]
mod for_adults;
#[cfg(test)]
mod found_now;
mod health;
mod healthcheck;
#[cfg(test)]
mod one_tokuly;
#[cfg(test)]
mod person_reach;
#[cfg(test)]
mod reported_files;
mod settings;
#[cfg(test)]
mod short_from_a_live;
#[cfg(test)]
mod staff_changes;
#[cfg(test)]
mod stories_of_things;
#[cfg(test)]
mod taken_down_apart;
#[cfg(test)]
mod testing;
#[cfg(test)]
mod together;

#[derive(Parser)]
#[command(name = "tokuly", version, about = "Tokuly backend")]
struct Cli {
    #[command(flatten)]
    core: Config,
    #[command(flatten)]
    api: settings::ApiConfig,
    #[command(flatten)]
    worker: settings::WorkerConfig,
    #[command(flatten)]
    models: settings::ModelsConfig,
    #[command(flatten)]
    domains: app::DomainConfigs,
    #[command(subcommand)]
    command: Command,
}

#[derive(Subcommand)]
enum Command {
    /// Serve the Connect RPC API.
    Api,
    /// Run the realtime gateway.
    Realtime,
    /// Run background workers: the outbox relay, the event consumers, timers and the light jobs.
    Worker,
    /// Do the media jobs (transcodes, live clips and archives, cover frames, images, voice
    /// messages) and nothing else.
    Media,
    /// Run the models (the cut-out, the news ranker), answer the other processes that ask them, and
    /// screen uploads.
    Models,
    /// Apply database migrations and prepare buckets, streams and indexes.
    Migrate,
    /// Run the API, the realtime gateway, the workers, the media jobs and the models in one process (development).
    All,
    /// Give an existing account the `admin` role (the operator's way back in,
    /// e.g. after the bootstrap admin lost access). Prints whether it changed.
    PromoteAdmin {
        /// Handle or e-mail address of the account.
        account: String,
    },
    /// Events and jobs their handlers gave up on (kept for
    /// TOKULY_DEAD_LETTER_RETENTION_DAYS): `list` shows them, `redrive` sends them round again once the cause is fixed.
    DeadLetters {
        #[command(subcommand)]
        action: DeadLettersAction,
    },
    /// Seal again under TOKULY_SECRET what is still sealed under
    /// TOKULY_SECRET_PREVIOUS (docs/operate/configuration.md, replacing the secret).
    /// Prints what it did per column; safe to run again, and while the servers run.
    Rekey {
        /// For a secret that leaked: also make every two-step recovery code
        /// stop working (with the secret, a copy of the database opens them).
        #[arg(long)]
        forget_recovery_codes: bool,
    },
    /// Delete the federation keys that were replaced and are kept until every
    /// server was told of the new one: for keys that are known to have leaked
    /// (docs/operate/configuration.md, a leaked federation key). Prints how many.
    ForgetReplacedKeys {
        /// Handle of the account; every account's without it.
        account: Option<String>,
    },
    /// Everyone's sign-ins: `revoke-all` signs every account out on every
    /// device and revokes every API and OAuth token (docs/operate/configuration.md,
    /// a leaked secret).
    Sessions {
        #[command(subcommand)]
        action: SessionsAction,
    },
    /// Who may not sign up or in here, by address or mail domain: for the
    /// operator whom one of these blocks locked out of the console.
    AccessBlocks {
        #[command(subcommand)]
        action: AccessBlocksAction,
    },
    /// The screening of uploads (docs/operate/moderation.md): the list of known-bad
    /// hashes, and screening what was stored before.
    Screening {
        #[command(subcommand)]
        action: ScreeningAction,
    },
    /// Encode stored videos again from their originals, after a release that changed how videos are
    /// encoded (docs/operate/hardware.md). Prints how many; `tokuly media` does it, behind every upload.
    Reprocess {
        #[command(subcommand)]
        action: ReprocessAction,
    },
    /// Write what readers let the news recommender train on (their consent,
    /// adults only, the clicks since they said yes) to a new directory, as
    /// `articles.json` and `interactions.json` in the IDEA dataset shape that
    /// `tools/news-recommender` reads. Prints how much went in.
    NewsTrainingExport {
        /// The directory to create; refused when it exists.
        #[arg(long)]
        out: std::path::PathBuf,
        /// How many days of clicks to take.
        #[arg(long, default_value_t = tokuly_feed::news::training::DEFAULT_EXPORT_DAYS)]
        days: u32,
    },
    /// Settings files: `example` prints every setting with its default (the
    /// source of `tokuly.example.toml`); `show` prints what the command line,
    /// the environment and `tokuly.toml` set (console values not included).
    Config {
        #[command(subcommand)]
        action: ConfigAction,
    },
    /// Exit with 0 if a health endpoint of this container answers 200 (container health checks).
    Healthcheck {
        /// For example `http://127.0.0.1:8081/readyz`.
        url: String,
    },
    /// Run the demo simulator against a running API: bots that walk around
    /// a region of the map, chat and post (off until its operators are set).
    Demo(Box<tokuly_demo::DemoConfig>),
}

#[derive(Subcommand, Clone)]
enum DeadLettersAction {
    /// Print the buried messages, oldest first: where each failed and why.
    List {
        /// Only what failed in consumers whose name starts with this
        /// (`notify`; `job-media` for the jobs of media).
        consumer: Option<String>,
    },
    /// Publish the buried events again, have the jobs tried again, and remove
    /// both from the list. A redriven event reaches only the consumer it failed
    /// in. Jobs a release before v0.3.0-rc.11 gave up on (a number for an ID)
    /// cannot be done any more and stay until they expire.
    Redrive {
        /// Only what failed in consumers whose name starts with this.
        consumer: Option<String>,
    },
}

#[derive(Subcommand, Clone, Copy)]
enum SessionsAction {
    /// Revoke every session, API token and OAuth token there is: everyone
    /// signs in again, every running server refuses the old tokens at once.
    /// Safe while the servers run; who signs in meanwhile stays signed in.
    /// Works while Valkey is down, and then says to run it again.
    RevokeAll,
}

#[derive(Subcommand, Clone)]
enum AccessBlocksAction {
    /// The blocks in force, newest first: ID, what it blocks, what it stops, until when, why.
    List,
    /// End a block now.
    Lift { id: uuid::Uuid },
}

async fn access_blocks(core: &Core, admin: &tokuly_admin::Admin, action: AccessBlocksAction) -> anyhow::Result<()> {
    use tokuly_identity::access_blocks;
    let failed = |e: tokuly_core::AppError| anyhow::anyhow!("access-blocks: {}", e.message);
    match action {
        AccessBlocksAction::List => {
            let mut page = tokuly_core::page::Page { limit: 100, cursor: None };
            loop {
                let mut blocks = access_blocks::list(&core.db, false, &page).await.map_err(failed)?;
                let next = page.finish(&mut blocks, |block| block.id).next_cursor;
                for block in &blocks {
                    println!(
                        "{}  {}  {}  {}  {}",
                        block.id,
                        block.target().map_err(failed)?,
                        if block.covers_sign_in { "sign-up and sign-in" } else { "sign-up" },
                        match block.expires_at {
                            Some(until) => format!("until {}", until.format("%Y-%m-%dT%H:%M:%SZ")),
                            None => "until lifted".to_owned(),
                        },
                        if block.from_suspension { "(made with a suspension)" } else { &block.reason },
                    );
                }
                if next.is_empty() {
                    break;
                }
                page.cursor = Some(next);
            }
        }
        AccessBlocksAction::Lift { id } => {
            println!("{} is not blocked any more", admin.lift_block_from_server(id).await.map_err(failed)?)
        }
    }
    Ok(())
}

#[derive(Subcommand, Clone)]
enum ScreeningAction {
    /// Replace the list of known-bad hashes with a file's: one PDQ hash a line (64 hexadecimal
    /// digits), `#` starts a comment. `-` reads standard input. In force at once.
    Load { file: std::path::PathBuf },
    /// Forget the list.
    Clear,
    /// Whether uploads are screened, when the list was loaded and how many hashes it has.
    Status,
    /// Queue the screening of what is stored and was never screened, newest first, in batches
    /// beside new uploads.
    Backfill {
        /// Look at no more than this many uploads.
        #[arg(long)]
        limit: Option<i64>,
        /// Also what was screened before: after another list was loaded.
        #[arg(long)]
        again: bool,
    },
}

async fn screening(core: &Core, media: &tokuly_media::Media, action: ScreeningAction) -> anyhow::Result<()> {
    use tokuly_media::screening::hashes;
    let failed = |e: tokuly_core::AppError| anyhow::anyhow!("screening: {}", e.message);
    match action {
        ScreeningAction::Load { file } => {
            let list = if file.as_os_str() == "-" {
                std::io::read_to_string(std::io::stdin())?
            } else {
                std::fs::read_to_string(&file)?
            };
            let list = hashes::parse(&list).map_err(failed)?;
            anyhow::ensure!(!list.is_empty(), "screening: no hash in it; `tokuly screening clear` forgets the list");
            hashes::replace(core, &list).await.map_err(failed)?;
            println!("{} hashes loaded", list.len());
        }
        ScreeningAction::Clear => {
            hashes::replace(core, &[]).await.map_err(failed)?;
            println!("no hashes are known");
        }
        ScreeningAction::Status => {
            println!("screening: {}", if media.screening_on() { "on" } else { "off" });
            match hashes::info(core).await.map_err(failed)? {
                Some(info) => {
                    println!("known hashes: {}, loaded {}", info.hashes, info.loaded_at.format("%Y-%m-%dT%H:%M:%SZ"))
                }
                None => println!("known hashes: none"),
            }
        }
        ScreeningAction::Backfill { limit, again } => {
            media.queue_backfill(limit, again).await.map_err(failed)?;
            println!("queued; the log of `tokuly models` says how far it is");
        }
    }
    Ok(())
}

#[derive(Subcommand, Clone, Copy)]
enum ReprocessAction {
    /// Ask for the videos an older release encoded, newest first. Safe to run again.
    Start {
        /// Only those uploaded before this day (UTC), for example 2026-12-01.
        #[arg(long)]
        before: Option<chrono::NaiveDate>,
        /// Only those whose best rendition has a short side above this many pixels: 1080 for 1440p and 4K.
        #[arg(long)]
        above: Option<u32>,
    },
    /// How many are done, wait and run.
    Status,
    /// Take back what is not done. What is done stays, and `start` goes on with the rest.
    Stop,
}

async fn reprocess(core: &Core, action: ReprocessAction) -> anyhow::Result<()> {
    use tokuly_media::remake;
    let failed = |e: tokuly_core::AppError| anyhow::anyhow!("reprocess: {}", e.message);
    match action {
        ReprocessAction::Start { before, above } => {
            let before = before.map(|day| day.and_time(chrono::NaiveTime::MIN).and_utc());
            let added = remake::start(core, &remake::Selection { before, above }).await.map_err(failed)?;
            println!("videos added: {added}; `tokuly reprocess status` says how far it is");
        }
        ReprocessAction::Status => {
            let status = remake::status(core).await.map_err(failed)?;
            println!("waiting: {}", status.waiting);
            println!("running: {}", status.running);
            println!("of an older release and not asked for, or failed: {}", status.older);
            println!("new uploads waiting for their AV1 renditions: {}", status.av1);
        }
        ReprocessAction::Stop => {
            println!("videos taken back: {}", remake::stop(core).await.map_err(failed)?);
        }
    }
    Ok(())
}

/// Signs everyone out ([`SessionsAction::RevokeAll`]).
async fn revoke_all(core: &Core, domains: &app::Domains) -> anyhow::Result<()> {
    let failed = |e: tokuly_core::AppError| anyhow::anyhow!("sessions revoke-all: {e}");
    // The database's clock, not this machine's: one behind would let the latest sessions through.
    let cut_off = core.sessions_cut_off().await.map_err(failed)?;
    let done = domains.identity.sign_everyone_out(cut_off).await.map_err(failed)?;
    println!("sessions: {} revoked (their accounts sign in again)", done.sessions);
    let tokens = domains.dev.revoke_every_token(cut_off).await.map_err(failed)?;
    println!(
        "API tokens: {} revoked; OAuth tokens: {} revoked (applications ask again); the webhooks made with them are deleted",
        tokens.api_tokens, tokens.oauth_tokens
    );
    if !done.valkey_told {
        let minutes = tokuly_core::auth::ACCESS_TOKEN_TTL.as_secs() / 60;
        anyhow::ensure!(
            !core.cache.answers().await,
            "sessions revoke-all: everything is revoked in the database, but Valkey refuses the change (is it out of \
             memory? see its log): servers may accept old tokens for up to {minutes} minutes. Run this again once it \
             takes writes"
        );
        eprintln!(
            "Valkey does not answer. Everything is revoked in the database, and servers that do not reach Valkey \
             either go by that. If it comes back with its old data, old tokens may be accepted for up to {minutes} \
             minutes: run this again as soon as it answers."
        );
    }
    Ok(())
}

/// The most dead letters one command lists.
const DEAD_LETTERS_LISTED: usize = 10_000;

/// How long one command sends dead letters again.
const REDRIVE_WITHIN: std::time::Duration = std::time::Duration::from_secs(3600);

async fn dead_letters(core: &Core, action: DeadLettersAction) -> anyhow::Result<()> {
    match action {
        DeadLettersAction::List { consumer } => {
            let found = core
                .dead_letters(consumer.as_deref(), DEAD_LETTERS_LISTED)
                .await
                .map_err(|e| anyhow::anyhow!("{e}"))?;
            for item in &found {
                let letter = &item.letter;
                println!(
                    "{}\t{}\t{}\t{}\tafter {} deliveries: {}",
                    item.id,
                    letter.died_at.format("%Y-%m-%dT%H:%M:%SZ"),
                    letter.consumer,
                    letter.subject,
                    letter.deliveries,
                    letter.error.replace(['\n', '\t'], " "),
                );
            }
            eprintln!("{} dead letter(s)", found.len());
        }
        DeadLettersAction::Redrive { consumer } => {
            let done = core
                .redrive_dead_letters(consumer.as_deref(), REDRIVE_WITHIN)
                .await
                .map_err(|e| anyhow::anyhow!("{e}"))?;
            println!("{} sent round again, {} could not be sent and stay buried", done.sent, done.failed);
            anyhow::ensure!(done.failed == 0, "some dead letters could not be sent; the log says why");
            anyhow::ensure!(done.left == 0, "{} were not tried; run it again to go on", done.left);
        }
    }
    Ok(())
}

#[derive(Subcommand, Clone, Copy)]
enum ConfigAction {
    /// Print `tokuly.example.toml`: every setting, commented out at its default.
    Example,
    /// Check `tokuly.toml` and print the settings it, the environment and the command line set.
    Show,
}

/// What the first word of the command line asks for, read before the
/// settings are (some commands need none of them).
fn early_command(argv: &[OsString]) -> Option<Command> {
    let lenient = <Cli as clap::CommandFactory>::command().mut_args(|a| a.required(false)).ignore_errors(true);
    let matches = lenient.try_get_matches_from(argv).ok()?;
    match matches.subcommand() {
        Some(("healthcheck", sub)) => sub.get_one::<String>("url").map(|url| Command::Healthcheck { url: url.clone() }),
        Some(("config", sub)) => match sub.subcommand_name() {
            Some("example") => Some(Command::Config { action: ConfigAction::Example }),
            Some("show") => Some(Command::Config { action: ConfigAction::Show }),
            _ => None,
        },
        _ => None,
    }
}

/// The simulator's own command line, when the first word is `demo`. It is
/// parsed by itself, strictly: none of the server's settings (the secret,
/// the database) exist where the simulator runs.
#[derive(Parser)]
#[command(name = "tokuly demo", about = "Tokuly demo simulator")]
struct DemoCli {
    #[command(flatten)]
    config: tokuly_demo::DemoConfig,
}

/// Runs the simulator until Ctrl-C or SIGTERM.
async fn demo(config: tokuly_demo::DemoConfig) -> anyhow::Result<()> {
    if config.operators().is_empty() {
        // Not an error: the profile may be on before the demo is configured.
        eprintln!(
            "tokuly demo: off. Set TOKULY_DEV_DEMO_OPERATORS and TOKULY_DEV_DEMO_PASSWORD (tools/demo-env.sh writes them to .env), restart the server and start the demo again."
        );
        return Ok(());
    }
    tracing_subscriber::fmt()
        .with_env_filter(tracing_subscriber::EnvFilter::try_from_default_env().unwrap_or_else(|_| "info".into()))
        .init();
    tokuly_demo::run(config, shutdown_signal()).await.map(drop)
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    let argv: Vec<OsString> = std::env::args_os().collect();
    if argv.get(1).is_some_and(|word| word == "demo") {
        return demo(DemoCli::parse_from(std::iter::once(&OsString::from("tokuly demo")).chain(&argv[2..])).config)
            .await;
    }
    match early_command(&argv) {
        // The probe talks to a server that is already running: it needs none of the infrastructure.
        Some(Command::Healthcheck { url }) => return healthcheck::run(&url).await,
        Some(Command::Config { action: ConfigAction::Example }) => {
            print!("{}", tokuly_core::settings::file::example(&settings::registry()?));
            return Ok(());
        }
        Some(Command::Config { action: ConfigAction::Show }) => {
            let resolved = settings::Resolved::read(&argv)?;
            for warning in resolved.layers.empty_env_warnings(&resolved.registry) {
                eprintln!("tokuly: {warning}");
            }
            for warning in &resolved.layers.renamed {
                eprintln!("tokuly: {warning}");
            }
            // Every value parsed as a start would (without the console and
            // without demanding the secret): a value clap refuses stops here too.
            settings::check_values(&argv, &resolved.state());
            print!("{}", resolved.show());
            return Ok(());
        }
        _ => {}
    }
    let mut resolved = settings::Resolved::read(&argv)?;
    resolved.read_console().await?;
    let state = resolved.state();
    let cli = settings::parse(&argv, &state);
    let service = match &cli.command {
        Command::Api => "tokuly-api",
        Command::Realtime => "tokuly-realtime",
        Command::Worker => "tokuly-worker",
        Command::Media => "tokuly-media",
        Command::Models => "tokuly-models",
        Command::Migrate => "tokuly-migrate",
        Command::All => "tokuly-all",
        Command::PromoteAdmin { .. }
        | Command::DeadLetters { .. }
        | Command::Rekey { .. }
        | Command::ForgetReplacedKeys { .. }
        | Command::Sessions { .. }
        | Command::AccessBlocks { .. }
        | Command::Screening { .. }
        | Command::Reprocess { .. }
        | Command::NewsTrainingExport { .. } => "tokuly-admin",
        Command::Healthcheck { .. } | Command::Config { .. } | Command::Demo(_) => unreachable!("handled above"),
    };
    let _telemetry = telemetry::init(&cli.core, service);
    if let Some(file) = &resolved.file {
        tracing::info!(file = %file.display(), "settings file read");
    }
    for warning in state.layers.empty_env_warnings(&state.registry) {
        tracing::warn!("settings: {warning}");
    }
    for warning in &state.layers.renamed {
        tracing::warn!("settings: {warning}");
    }
    for (section, reason) in &state.rejected_sections {
        tracing::warn!(
            section,
            reason,
            "settings: the console values of this section are set aside; fix them in サーバー設定"
        );
    }
    if matches!(cli.command, Command::Api | Command::Worker | Command::All)
        && cli.core.mail_is_caught_on_a_public_address()
    {
        tracing::warn!(
            public_url = cli.core.public_url(),
            "mail: TOKULY_SMTP_URL is not a real mail server, so confirmation and reset mails reach nobody; set it before people sign up"
        );
    }
    // A mistake saved in the console must never stop the server: when it
    // does not start with the console values (and does without them), it
    // runs without them until the next re-read applies them again.
    let mut first = Some((state, cli));
    let started = settings::start_with_fallback(!resolved.console.is_empty(), |with_console| {
        let (state, cli) = match (with_console, first.take()) {
            (true, Some(prepared)) => prepared,
            (true, None) => {
                let state = resolved.state();
                let cli = settings::parse(&argv, &state);
                (state, cli)
            }
            (false, _) => {
                let state = resolved.state_without_console("the server did not start with them");
                let cli = settings::parse(&argv, &state);
                (state, cli)
            }
        };
        async move {
            // Signing everyone out is for emergencies: it does not wait for Valkey.
            let without_valkey = matches!(cli.command, Command::Sessions { action: SessionsAction::RevokeAll });
            let (core, domains) = start(cli.core.clone(), cli.domains.clone(), state, without_valkey).await?;
            Ok((core, domains, cli))
        }
    })
    .await?;
    let (core, domains, cli) = match started {
        settings::Started::WithConsole(started) => started,
        settings::Started::WithoutConsole(started, e) => {
            tracing::error!(error = %e, "the server does not start with the console settings; running without them (fix them in サーバー設定)");
            started
        }
    };
    spawn_shutdown_listener(core.clone());

    let jobs = core.jobs.clone();
    match cli.command {
        Command::Migrate => app::migrate(&core, &domains).await?,
        Command::PromoteAdmin { account } => {
            let granted =
                domains.admin.ensure_admin(&account).await.map_err(|e| anyhow::anyhow!("promote-admin: {e}"))?;
            if granted {
                println!("{account} is an admin now (from its next request on)");
            } else {
                anyhow::bail!("{account}: no such account, or it already is an admin");
            }
        }
        Command::DeadLetters { action } => dead_letters(&core, action).await?,
        Command::Rekey { forget_recovery_codes } => {
            if forget_recovery_codes {
                let accounts = domains.identity.forget_recovery_codes().await?;
                println!(
                    "recovery codes: {accounts} accounts lost theirs, each told by mail once a worker runs (turning two-step sign-in off and on gives new ones)"
                );
            }
            rekey(&core).await?
        }
        Command::ForgetReplacedKeys { account } => {
            let forgotten = domains
                .federation
                .forget_replaced_keys(account.as_deref())
                .await
                .map_err(|e| anyhow::anyhow!("forget-replaced-keys: {e}"))?;
            println!("replaced federation keys: {forgotten} deleted");
        }
        Command::Sessions { action: SessionsAction::RevokeAll } => revoke_all(&core, &domains).await?,
        Command::AccessBlocks { action } => access_blocks(&core, &domains.admin, action).await?,
        Command::Screening { action } => screening(&core, &domains.media, action).await?,
        Command::Reprocess { action } => reprocess(&core, action).await?,
        Command::NewsTrainingExport { out, days } => {
            let set = domains.feed.export_news_training(&out, days).await?;
            println!(
                "{}: {} readers, {} interactions, {} articles",
                out.display(),
                set.readers,
                set.interactions.len(),
                set.articles.len()
            );
        }
        Command::Api => {
            tokio::spawn(tokuly_core::model_calls::watch(core.clone()));
            app::serve_api(core, domains, cli.api).await?
        }
        Command::Realtime => domains.gateway.run().await?,
        Command::Worker => {
            app::spawn_roles(&core, &domains, &[Process::Worker]);
            {
                let health = health::worker_router(core.clone());
                app::serve_health(core, cli.worker, health).await?
            };
        }
        Command::Media => {
            app::spawn_roles(&core, &domains, &[Process::Media]);
            app::serve_health(core.clone(), cli.worker, health::jobs_router(core)).await?;
        }
        Command::Models => {
            app::spawn_roles(&core, &domains, &[Process::Models]);
            app::serve_models(core, cli.models).await?;
        }
        Command::All => {
            app::migrate(&core, &domains).await?;
            app::spawn_roles(&core, &domains, app::BACKGROUND_ROLES);
            let gateway = domains.gateway.clone();
            let shutdown = core.shutdown.clone();
            tokio::spawn(async move {
                if let Err(e) = gateway.run().await {
                    tracing::error!(error = %e, "realtime gateway stopped");
                    shutdown.cancel();
                }
            });
            app::serve_api(core, domains, cli.api).await?;
        }
        Command::Healthcheck { .. } | Command::Config { .. } | Command::Demo(_) => unreachable!("handled above"),
    }
    jobs.stopped(JOBS_STOP_WITHIN).await;
    Ok(())
}

/// How long a process that was told to stop waits for its job workers, which
/// give running jobs 5 s: less than the 10 s a container has before it is killed.
const JOBS_STOP_WITHIN: Duration = Duration::from_secs(8);

/// Every column a domain seals with the server secret.
const SEALED: &[&[tokuly_core::rekey::Sealed]] = &[
    tokuly_core::rekey::SEALED,
    tokuly_identity::SEALED,
    tokuly_geo::SEALED,
    tokuly_chat::SEALED,
    tokuly_live::SEALED,
    tokuly_wallet::SEALED,
    tokuly_dev::SEALED,
    tokuly_federation::SEALED,
];

async fn rekey(core: &Core) -> anyhow::Result<()> {
    let (mut unopened, mut kept) = (0, 0);
    for column in SEALED.iter().copied().flatten() {
        let done = tokuly_core::rekey::rekey(&core.db, &core.keys, column).await?;
        println!(
            "{}.{}: {} sealed again, {} open with neither secret, {} kept under the previous one",
            column.table, column.column, done.resealed, done.unopened, done.kept
        );
        unopened += done.unopened;
        kept += done.kept;
    }
    if unopened > 0 {
        println!("values that open with neither secret were sealed under another one; they stay unreadable");
    }
    if kept > 0 {
        println!(
            "{kept} values still need TOKULY_SECRET_PREVIOUS (their credential could not be read, or its new keyed \
             hash is taken): do not remove it yet; run `tokuly rekey` again later, or wait until they have expired"
        );
    } else {
        println!(
            "done: TOKULY_SECRET_PREVIOUS can go once the tokens made before the change no longer matter (docs/operate/configuration.md)"
        );
    }
    Ok(())
}

/// Connects to the infrastructure (`without_valkey`: even while that one is
/// unreachable) and builds every domain.
async fn start(
    cfg: Config,
    domains: app::DomainConfigs,
    state: tokuly_core::settings::State,
    without_valkey: bool,
) -> anyhow::Result<(Core, app::Domains)> {
    let settings = Settings::new(state);
    let core = if without_valkey {
        Core::connect_valkey_later(cfg, settings).await?
    } else {
        Core::connect_with(cfg, settings).await?
    };
    match app::Domains::new(core.clone(), domains) {
        Ok(domains) => Ok((core, domains)),
        Err(e) => {
            // Stops what connecting started (the system listeners).
            core.shutdown.cancel();
            Err(e)
        }
    }
}

/// Cancels `core.shutdown` on Ctrl-C or SIGTERM so servers and workers stop cleanly.
fn spawn_shutdown_listener(core: Core) {
    tokio::spawn(async move {
        shutdown_signal().await;
        tracing::info!("shutdown requested");
        core.shutdown.cancel();
    });
}

/// Completes on Ctrl-C or SIGTERM.
async fn shutdown_signal() {
    let ctrl_c = tokio::signal::ctrl_c();
    #[cfg(unix)]
    {
        let mut term =
            tokio::signal::unix::signal(tokio::signal::unix::SignalKind::terminate()).expect("install SIGTERM handler");
        tokio::select! {
            _ = ctrl_c => {}
            _ = term.recv() => {}
        }
    }
    #[cfg(not(unix))]
    let _ = ctrl_c.await;
}

#[cfg(test)]
mod tests {
    use clap::CommandFactory as _;

    use super::Cli;

    /// Domain configs are flattened into one command line; this catches two
    /// domains using the same argument name before the binary ever starts.
    #[test]
    fn command_line_is_consistent() {
        Cli::command().debug_assert();
    }

    /// An address in the settings has one spelling of its host inside the
    /// server, whichever the operator wrote (`tokuly_core::host`).
    #[test]
    fn every_address_setting_takes_a_name_in_any_alphabet() {
        let registry = crate::settings::registry().unwrap();
        let command = Cli::command();
        let is_address = |id: &str| ["url", "endpoint", "origins"].iter().any(|end| id.ends_with(end));
        let mut seen = 0;
        for def in registry.defs().iter().filter(|def| is_address(&def.id)) {
            let flag = command.get_arguments().find(|arg| arg.get_id() == def.id.as_str()).unwrap();
            let flag = format!("--{}", flag.get_long().unwrap());
            let mut argv = vec!["tokuly", "--secret", "0123456789abcdef0123456789abcdef"];
            argv.extend([flag.as_str(), "https://とくりー.ゆき.com./a", "api"]);
            let matches = Cli::command().try_get_matches_from(argv).unwrap();
            let read = matches.get_one::<String>(&def.id).unwrap();
            assert_eq!(read, "https://xn--y8j6b9ett.xn--w8j2f.com/a", "{}: `value_parser = host::setting`", def.env);
            seen += 1;
        }
        assert!(seen > 30, "{seen}");
    }

    /// Without a file or console values, the layered parse reads exactly
    /// what clap alone read before (an environment-only deployment).
    #[test]
    fn without_file_or_console_nothing_changes() {
        let argv: Vec<std::ffi::OsString> =
            ["tokuly", "--secret", "0123456789abcdef0123456789abcdef", "--max-video-hours", "4", "api"]
                .iter()
                .map(Into::into)
                .collect();
        let plain = Cli::command().try_get_matches_from(&argv).unwrap();
        let resolved = crate::settings::Resolved {
            registry: std::sync::Arc::new(crate::settings::registry().unwrap()),
            layers: Default::default(),
            file: None,
            console: Default::default(),
        };
        let layered = tokuly_core::settings::apply(Cli::command(), &resolved.registry, &resolved.layers, false)
            .try_get_matches_from(&argv)
            .unwrap();
        for def in resolved.registry.defs() {
            let raw = |m: &clap::ArgMatches| m.get_raw(&def.id).map(|v| v.map(|s| s.to_owned()).collect::<Vec<_>>());
            assert_eq!(raw(&plain), raw(&layered), "{}", def.env);
            assert_eq!(plain.value_source(&def.id), layered.value_source(&def.id), "{}", def.env);
        }
    }
}
