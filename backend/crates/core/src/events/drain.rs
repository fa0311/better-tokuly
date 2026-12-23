//! The move to partitions: what was published before them is handled by the
//! consumer that was reading it.
use std::{future::Future, time::Duration};

use async_nats::jetstream::{
    consumer::{Consumer, pull},
    context::ConsumerInfoErrorKind,
};
use futures::{StreamExt as _, future::join_all};
use tokio_util::sync::CancellationToken;

use super::{ConsumeOptions, Event, consumer::handle_message};
use crate::{
    bus::{Bus, STREAM_EVENTS},
    error::{AppError, AppResult},
};

/// How many old events are handled at a time.
const AT_A_TIME: usize = 8;

fn unavailable(e: impl std::fmt::Display) -> AppError {
    AppError::unavailable("BUS_UNAVAILABLE", format!("the old event consumer cannot be read: {e}"))
}

/// Whether `durable` still has the one JetStream consumer it had before
/// partitions.
pub(super) async fn exists(bus: &Bus, durable: &str) -> AppResult<bool> {
    let stream = bus.js.get_stream(bus.stream_name(STREAM_EVENTS)).await.map_err(unavailable)?;
    match stream.consumer_info(durable).await {
        Ok(_) => Ok(true),
        Err(e) if e.kind() == ConsumerInfoErrorKind::NotFound => Ok(false),
        Err(e) => Err(unavailable(e)),
    }
}

/// Handles what was published on `evt.<topic>` before events had partitions,
/// under the durable consumer that was reading it, and deletes that consumer
/// once nothing is left. An old event and a new one of the same key can cross
/// meanwhile.
///
/// For one release: written on 2026-12-23, to be removed in the release after
/// the one that ships it, together with this module, its two uses in
/// `consume`, and its line in `docs/agents/release.md`.
pub(super) async fn drain_unpartitioned<F, Fut>(
    bus: Bus,
    durable: String,
    options: ConsumeOptions,
    cancel: CancellationToken,
    handler: F,
) where
    F: Fn(Event) -> Fut,
    Fut: Future<Output = AppResult<()>>,
{
    loop {
        let wait = tokio::select! {
            _ = cancel.cancelled() => return,
            drained = drain_some(&bus, &durable, &options, &handler) => match drained {
                Ok(Drained::Gone) => return,
                Ok(Drained::Some) => continue,
                Ok(Drained::Waiting) => Duration::from_secs(2),
                Err(e) => {
                    tracing::warn!(durable, error = %e, "old events not drained; retrying");
                    Duration::from_secs(5)
                }
            },
        };
        tokio::select! {
            _ = cancel.cancelled() => return,
            _ = tokio::time::sleep(wait) => {}
        }
    }
}

enum Drained {
    /// The old consumer is no more.
    Gone,
    /// Events were handled; there may be more.
    Some,
    /// Nothing to be had now, but some are being retried or handled by
    /// another process, or one of the release before is still reading.
    Waiting,
}

async fn drain_some<F, Fut>(bus: &Bus, durable: &str, options: &ConsumeOptions, handler: &F) -> AppResult<Drained>
where
    F: Fn(Event) -> Fut,
    Fut: Future<Output = AppResult<()>>,
{
    if !exists(bus, durable).await? {
        return Ok(Drained::Gone);
    }
    let stream = bus.js.get_stream(bus.stream_name(STREAM_EVENTS)).await.map_err(unavailable)?;
    let old: Consumer<pull::Config> = stream.get_consumer(durable).await.map_err(unavailable)?;
    let batch = old.fetch().max_messages(AT_A_TIME).messages().await.map_err(unavailable)?;
    let messages: Vec<_> = batch.collect().await;
    let messages: Vec<_> = messages.into_iter().filter_map(Result::ok).collect();
    if !messages.is_empty() {
        join_all(messages.into_iter().map(|message| handle_message(bus, message, durable, options, handler))).await;
        return Ok(Drained::Some);
    }
    let left = stream.consumer_info(durable).await.map_err(unavailable)?;
    if left.num_pending > 0 || left.num_ack_pending > 0 || left.num_waiting > 0 {
        return Ok(Drained::Waiting);
    }
    stream.delete_consumer(durable).await.map_err(unavailable)?;
    tracing::info!(durable, "old events drained; their consumer is deleted");
    Ok(Drained::Gone)
}
