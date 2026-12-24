//! Objects of the storage that are read through this process while somebody
//! else sets the pace: how many are open at once, for whom, and until when.
//!
//! The storage serves only so many reads at a time (RustFS refuses the ones
//! beyond with `SlowDown`), and a reader that stops reading keeps its own open.
//! So a process opens a bounded number, no address gets more than its share,
//! and a reader that takes nothing for a while is given up: with a byte range
//! it goes on where it was. Whoever finds no room waits a little, because an app that
//! opens a chat asks for all its pictures together.
use std::{
    collections::HashMap,
    sync::{Arc, Mutex, Weak},
    time::Duration,
};

use axum::body::Body;
use futures::StreamExt as _;
use tokio::{
    io::AsyncRead,
    sync::{OwnedSemaphorePermit, Semaphore, mpsc},
    time::timeout,
};
use tokio_util::io::ReaderStream;

/// Objects open at once in one API process, below what the storage serves at a
/// time: the rest of the server reads from it too.
const OPEN: usize = 40;
/// Of these, for one address (per /64).
const OPEN_PER_CLIENT: usize = 12;
/// How long a request waits for room.
const WAIT: Duration = Duration::from_secs(10);
/// A reader that takes nothing for this long is given up.
const STALLED: Duration = Duration::from_secs(30);
/// How much is read ahead of the reader, twice.
const CHUNK: usize = 64 * 1024;

pub(crate) struct Paced {
    open: Arc<Semaphore>,
    /// One entry per client with something open or waiting.
    clients: Mutex<HashMap<String, Weak<Semaphore>>>,
    wait: Duration,
    stalled: Duration,
}

/// Room for one object; given back when it is dropped.
pub(crate) struct Room {
    _client: Option<OwnedSemaphorePermit>,
    _open: OwnedSemaphorePermit,
    stalled: Duration,
}

impl Default for Paced {
    fn default() -> Self {
        Self::new(WAIT, STALLED)
    }
}

impl Paced {
    fn new(wait: Duration, stalled: Duration) -> Self {
        Self { open: Arc::new(Semaphore::new(OPEN)), clients: Mutex::default(), wait, stalled }
    }

    /// Room for one more object read by `client`; `None` when there was none in time.
    pub(crate) async fn room(&self, client: Option<String>) -> Option<Room> {
        let share = client.map(|client| self.share(client));
        let room = async {
            // Its own share first: who waits for that keeps nobody else waiting.
            let client = match share {
                Some(share) => Some(share.acquire_owned().await.ok()?),
                None => None,
            };
            let open = self.open.clone().acquire_owned().await.ok()?;
            Some(Room { _client: client, _open: open, stalled: self.stalled })
        };
        timeout(self.wait, room).await.ok().flatten()
    }

    fn share(&self, client: String) -> Arc<Semaphore> {
        let mut clients = self.clients.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        if let Some(share) = clients.get(&client).and_then(Weak::upgrade) {
            return share;
        }
        clients.retain(|_, share| share.strong_count() > 0);
        let share = Arc::new(Semaphore::new(OPEN_PER_CLIENT));
        clients.insert(client, Arc::downgrade(&share));
        share
    }
}

impl Room {
    /// `object` as a body that keeps this room until it is read, its reader
    /// has gone, or has taken nothing for too long. It is then cut short, which
    /// the reader notices by its length.
    pub(crate) fn body(self, object: impl AsyncRead + Send + Unpin + 'static) -> Body {
        let (send, mut receive) = mpsc::channel(1);
        // A task of its own: nobody polls the body of a reader that has stopped.
        tokio::spawn(async move {
            let mut chunks = ReaderStream::with_capacity(object, CHUNK);
            while let Some(chunk) = chunks.next().await {
                if !matches!(timeout(self.stalled, send.send(chunk)).await, Ok(Ok(()))) {
                    break;
                }
            }
            drop(self);
        });
        Body::from_stream(futures::stream::poll_fn(move |cx| receive.poll_recv(cx)))
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn paced() -> Paced {
        Paced::new(Duration::from_millis(50), Duration::from_millis(50))
    }

    async fn rooms(paced: &Paced, client: &str, count: usize) -> Vec<Room> {
        let mut rooms = Vec::new();
        for _ in 0..count {
            rooms.push(paced.room(Some(client.into())).await.expect("there is room"));
        }
        rooms
    }

    #[tokio::test]
    async fn a_client_has_its_share_and_all_together_a_limit() {
        let paced = paced();
        let first = rooms(&paced, "a", OPEN_PER_CLIENT).await;
        assert!(paced.room(Some("a".into())).await.is_none(), "its share is used up");
        let mut others = Vec::new();
        for client in 0..(OPEN - OPEN_PER_CLIENT) {
            others.extend(rooms(&paced, &format!("b{client}"), 1).await);
        }
        assert!(paced.room(Some("c".into())).await.is_none(), "the process has no more");
        assert!(paced.room(None).await.is_none());
        drop((first, others));
        let _again = rooms(&paced, "a", OPEN_PER_CLIENT).await;
        assert_eq!(paced.clients.lock().unwrap().len(), 1, "nobody else is left counted");
    }

    #[tokio::test]
    async fn who_finds_no_room_waits_for_it() {
        let paced = Paced::new(Duration::from_secs(20), STALLED);
        let mut held = rooms(&paced, "a", OPEN_PER_CLIENT).await;
        let waiting = paced.room(Some("a".into()));
        tokio::pin!(waiting);
        assert!(timeout(Duration::from_millis(30), &mut waiting).await.is_err());
        held.pop();
        assert!(waiting.await.is_some());
    }

    #[tokio::test]
    async fn an_object_is_read_whole_and_a_reader_that_stopped_is_given_up() {
        let paced = paced();
        let object = vec![7u8; 5 * CHUNK + 1];
        let body = paced.room(None).await.unwrap().body(std::io::Cursor::new(object.clone()));
        assert_eq!(axum::body::to_bytes(body, usize::MAX).await.unwrap(), object);

        let stopped = paced.room(None).await.unwrap().body(std::io::Cursor::new(object.clone()));
        let all = timeout(Duration::from_secs(20), paced.open.acquire_many(OPEN as u32)).await;
        assert!(all.is_ok(), "its room is free while the body is still there");
        let rest = axum::body::to_bytes(stopped, usize::MAX).await.unwrap();
        assert!(rest.len() < object.len(), "cut short");
    }
}
