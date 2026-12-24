//! Stand-ins the tests of sessions share: the database that says what a
//! session may do, and a way to Valkey that can be cut.
use std::{
    collections::HashMap,
    sync::{
        Arc,
        atomic::{AtomicBool, AtomicUsize, Ordering},
    },
};

use parking_lot::Mutex;
use tokuly_core::{
    auth::Tokens,
    cache::Cache,
    error::{AppError, AppResult},
    keys::Keys,
    session_state::{AccountRecord, SessionRecord, SessionSource},
    time::Time,
};
use uuid::Uuid;

pub const SECRET: &str = "0123456789abcdef0123456789abcdef";

pub fn valkey_url() -> String {
    std::env::var("TOKULY_VALKEY_URL").unwrap_or_else(|_| "redis://localhost:6379".to_owned())
}

/// The database of one deployment.
#[derive(Default)]
pub struct Database {
    pub sessions: Mutex<HashMap<Uuid, SessionRecord>>,
    pub accounts: Mutex<HashMap<Uuid, AccountRecord>>,
    pub cut_off: Mutex<Option<Time>>,
    pub down: AtomicBool,
    /// Questions asked so far.
    pub asked: AtomicUsize,
}

impl Database {
    /// A new account with one session, and that session's access token.
    pub fn sign_up(&self, tokens: &Tokens) -> SignedIn {
        let user = Uuid::now_v7();
        self.accounts.lock().insert(user, AccountRecord { user_id: user, ..Default::default() });
        self.sign_in(tokens, user)
    }

    pub fn sign_in(&self, tokens: &Tokens, user: Uuid) -> SignedIn {
        let session = Uuid::now_v7();
        self.sessions.lock().insert(session, SessionRecord { user_id: user, revoked: false, used_rotation: 0 });
        SignedIn { user, session, token: tokens.issue(user, session, 0).unwrap().0 }
    }

    pub fn revoke(&self, session: Uuid) {
        self.sessions.lock().get_mut(&session).unwrap().revoked = true;
    }

    pub fn change(&self, user: Uuid, change: impl FnOnce(&mut AccountRecord)) {
        change(self.accounts.lock().get_mut(&user).unwrap());
    }

    fn ask<T>(&self, answer: impl FnOnce() -> T) -> AppResult<T> {
        self.asked.fetch_add(1, Ordering::SeqCst);
        if self.down.load(Ordering::SeqCst) {
            return Err(AppError::internal(anyhow::anyhow!("the database is down")));
        }
        Ok(answer())
    }
}

pub struct SignedIn {
    pub user: Uuid,
    pub session: Uuid,
    pub token: String,
}

#[async_trait::async_trait]
impl SessionSource for Database {
    async fn session(&self, session_id: Uuid) -> AppResult<Option<SessionRecord>> {
        self.ask(|| self.sessions.lock().get(&session_id).cloned())
    }

    async fn account(&self, user_id: Uuid) -> AppResult<Option<AccountRecord>> {
        self.ask(|| self.accounts.lock().get(&user_id).cloned())
    }

    async fn cut_off(&self) -> AppResult<Option<Time>> {
        self.ask(|| *self.cut_off.lock())
    }

    async fn rotation_used(&self, session_id: Uuid, rotation: i32) -> AppResult<()> {
        self.ask(|| self.sessions.lock().get_mut(&session_id).unwrap().used_rotation = rotation)
    }
}

/// A process of the deployment whose database is `database`: the same
/// secret and Valkey as the others, nothing else shared.
pub fn process(database: &Arc<Database>, cache: Cache, namespace: &str) -> Tokens {
    let tokens = Tokens::new(&Keys::new(SECRET)).unwrap().with_cache(cache).in_namespace(namespace);
    tokens.register_source(database.clone());
    tokens
}

/// The tests' Valkey behind a connection that can be cut and mended: what it
/// holds outlives the cut, as when a server loses its network.
pub struct Line {
    pub url: String,
    cut: tokio::sync::watch::Sender<bool>,
}

impl Line {
    pub async fn open() -> Self {
        let target = valkey_url();
        let target = target.split("://").last().unwrap().split('/').next().unwrap();
        // Any credentials stay with the client: it sends them through.
        let (credentials, address) =
            target.rsplit_once('@').map_or((String::new(), target), |(who, at)| (format!("{who}@"), at));
        let address = if address.contains(':') { address.to_owned() } else { format!("{address}:6379") };
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let url = format!("redis://{credentials}{}", listener.local_addr().unwrap());
        let (cut, watch) = tokio::sync::watch::channel(false);
        tokio::spawn(async move {
            while let Ok((mut client, _)) = listener.accept().await {
                let (mut watch, address) = (watch.clone(), address.clone());
                if *watch.borrow() {
                    continue;
                }
                tokio::spawn(async move {
                    let mut server = tokio::net::TcpStream::connect(address).await.unwrap();
                    tokio::select! {
                        _ = tokio::io::copy_bidirectional(&mut client, &mut server) => {}
                        _ = watch.wait_for(|cut| *cut) => {}
                    }
                });
            }
        });
        Self { url, cut }
    }

    pub fn cut(&self) {
        self.cut.send_replace(true);
    }

    pub fn mend(&self) {
        self.cut.send_replace(false);
    }
}
