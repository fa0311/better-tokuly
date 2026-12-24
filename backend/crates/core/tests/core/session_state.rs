//! What a session may do follows every change on the next request of every
//! process: two [`Tokens`] on one Valkey (`TOKULY_VALKEY_URL`, as exported by
//! `tools/dev/infra.sh env`) and one database.
use std::{
    sync::{
        Arc,
        atomic::{AtomicUsize, Ordering},
    },
    time::Duration,
};

use chrono::Utc;
use tokuly_core::{
    auth::{AuthContext, AuthState, Tokens},
    cache::{Cache, Json, Loaded, ReadThrough},
    session_state::{AccountRecord, SessionRecord, SessionSource},
    time::Time,
};
use uuid::Uuid;

use crate::support::{Database, Line, process, valkey_url};

struct Deployment {
    database: Arc<Database>,
    /// The process that makes the changes, and the one that serves requests.
    writer: Tokens,
    reader: Tokens,
    namespace: String,
}

async fn deployment() -> Deployment {
    on(&valkey_url()).await
}

/// A deployment whose reader reaches Valkey at `reader_url`.
async fn on(reader_url: &str) -> Deployment {
    let (database, namespace) = (Arc::new(Database::default()), Uuid::now_v7().simple().to_string());
    let writer = process(&database, Cache::connect(&valkey_url()).await.unwrap(), &namespace);
    let reader = process(&database, Cache::connect(reader_url).await.unwrap(), &namespace);
    Deployment { database, writer, reader, namespace }
}

async fn admitted(tokens: &Tokens, token: &str) -> AuthContext {
    match tokens.authenticate(token).await {
        AuthState::Authenticated(ctx) => ctx,
        state => panic!("{state:?}"),
    }
}

async fn refused(tokens: &Tokens, token: &str) -> &'static str {
    match tokens.authenticate(token).await {
        AuthState::Invalid(reason) => reason,
        state => panic!("{state:?}"),
    }
}

#[tokio::test]
async fn a_revoked_session_is_refused_from_the_next_request_on() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let phone = database.sign_up(&writer);
    let laptop = database.sign_in(&writer, phone.user);
    admitted(&reader, &phone.token).await;
    assert!(!reader.session_revoked(phone.session).await.unwrap());

    database.revoke(phone.session);
    writer.forget_sessions(&[phone.session]).await;
    assert_eq!(refused(&reader, &phone.token).await, "SESSION_REVOKED");
    assert!(reader.session_revoked(phone.session).await.unwrap());
    admitted(&reader, &laptop.token).await;
}

#[tokio::test]
async fn every_change_of_the_account_holds_from_the_next_request_on_and_so_does_its_undoing() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let alice = database.sign_up(&writer);
    let change = async |change: fn(&mut AccountRecord)| {
        database.change(alice.user, change);
        writer.forget_accounts(&[alice.user]).await;
        admitted(&reader, &alice.token).await
    };
    assert!(admitted(&reader, &alice.token).await.roles.is_empty());

    assert_eq!(change(|account| account.roles = vec!["moderator".to_owned()]).await.roles, ["moderator"]);
    // Corrected to a birthdate under the minimum age, and back (#2062).
    let young = change(|account| account.young_until = Some(Utc::now() + chrono::Duration::days(300))).await;
    assert!(young.too_young && young.roles.is_empty(), "no powers while it is held");
    let back = change(|account| account.young_until = None).await;
    assert!(!back.too_young && back.is_staff());
    let held = change(|account| account.unverified = true).await;
    assert!(held.unverified && !held.is_staff());
    assert!(!change(|account| account.unverified = false).await.unverified);
    assert!(change(|account| account.roles.clear()).await.roles.is_empty());
}

#[tokio::test]
async fn an_account_grows_old_enough_without_a_change() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let alice = database.sign_up(&writer);
    database.change(alice.user, |account| account.young_until = Some(Utc::now() + chrono::Duration::milliseconds(400)));
    assert!(admitted(&reader, &alice.token).await.too_young);
    tokio::time::sleep(Duration::from_millis(450)).await;
    assert!(!admitted(&reader, &alice.token).await.too_young, "by the same record");
}

#[tokio::test]
async fn the_cut_off_refuses_every_session_made_by_then_and_no_later_one() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let old = database.sign_up(&writer);
    // An ID that carries no instant is its own record's to revoke.
    let undated = Uuid::new_v4();
    database.sessions.lock().insert(undated, SessionRecord { user_id: old.user, revoked: false, used_rotation: 0 });
    admitted(&reader, &old.token).await;

    tokio::time::sleep(Duration::from_millis(2)).await;
    *database.cut_off.lock() = Some(Utc::now());
    writer.forget_cut_off().await.unwrap();
    tokio::time::sleep(Duration::from_millis(2)).await;
    assert_eq!(refused(&reader, &old.token).await, "SESSION_REVOKED");
    assert_eq!(refused(&reader, &writer.issue(old.user, old.session, 0).unwrap().0).await, "SESSION_REVOKED");
    let new = database.sign_in(&writer, old.user);
    admitted(&reader, &new.token).await;
    admitted(&reader, &writer.issue(old.user, undated, 0).unwrap().0).await;
}

#[tokio::test]
async fn a_token_goes_only_with_a_session_of_its_own_account_that_exists() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let (alice, bob) = (database.sign_up(&writer), database.sign_up(&writer));
    assert_eq!(refused(&reader, &writer.issue(alice.user, bob.session, 0).unwrap().0).await, "TOKEN_INVALID");
    assert_eq!(refused(&reader, &writer.issue(alice.user, Uuid::now_v7(), 0).unwrap().0).await, "SESSION_REVOKED");
    database.accounts.lock().remove(&alice.user);
    writer.forget_accounts(&[alice.user]).await;
    assert_eq!(refused(&reader, &alice.token).await, "SESSION_REVOKED", "the account is gone");
}

#[tokio::test]
async fn the_database_is_asked_once_per_change() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let alice = database.sign_up(&writer);
    let asked = || database.asked.load(Ordering::SeqCst);
    for _ in 0..5 {
        admitted(&reader, &alice.token).await;
        admitted(&writer, &alice.token).await;
    }
    assert_eq!(asked(), 3, "the session, the account and the cut-off");
    writer.forget_accounts(&[alice.user]).await;
    for _ in 0..5 {
        admitted(&reader, &alice.token).await;
    }
    assert_eq!(asked(), 4);
}

/// The first request with a token of a rotation says that its answer arrived,
/// once, whichever process it reaches; one with an older token says nothing.
#[tokio::test]
async fn the_first_use_of_a_rotation_is_told_once() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let alice = database.sign_up(&writer);
    let used = || database.sessions.lock()[&alice.session].used_rotation;
    admitted(&reader, &alice.token).await;
    let next = writer.issue(alice.user, alice.session, 1).unwrap().0;
    admitted(&reader, &alice.token).await;
    assert_eq!(used(), 0);

    admitted(&reader, &next).await;
    assert_eq!(used(), 1);
    admitted(&writer, &next).await;
    let asked = database.asked.load(Ordering::SeqCst);
    for tokens in [&reader, &writer] {
        admitted(tokens, &next).await;
        admitted(tokens, &alice.token).await;
    }
    assert_eq!((used(), database.asked.load(Ordering::SeqCst)), (1, asked));
}

/// A database that is slow to hand over what it read about a session.
struct Slow {
    database: Arc<Database>,
    read: tokio::sync::Notify,
    hand_over: tokio::sync::Notify,
}

#[async_trait::async_trait]
impl SessionSource for Slow {
    async fn session(&self, session_id: Uuid) -> tokuly_core::error::AppResult<Option<SessionRecord>> {
        let found = self.database.session(session_id).await;
        self.read.notify_one();
        self.hand_over.notified().await;
        found
    }

    async fn account(&self, user_id: Uuid) -> tokuly_core::error::AppResult<Option<AccountRecord>> {
        self.database.account(user_id).await
    }

    async fn cut_off(&self) -> tokuly_core::error::AppResult<Option<Time>> {
        self.database.cut_off().await
    }

    async fn rotation_used(&self, session_id: Uuid, rotation: i32) -> tokuly_core::error::AppResult<()> {
        self.database.rotation_used(session_id, rotation).await
    }
}

#[tokio::test]
async fn a_request_that_read_before_the_revocation_does_not_put_the_session_back() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let alice = database.sign_up(&writer);
    let slow = Arc::new(Slow { database: database.clone(), read: Default::default(), hand_over: Default::default() });
    reader.register_source(slow.clone());
    let revocation = async {
        slow.read.notified().await;
        database.revoke(alice.session);
        writer.forget_sessions(&[alice.session]).await;
        slow.hand_over.notify_one();
    };
    let (raced, ()) = tokio::join!(admitted(&reader, &alice.token), revocation);
    assert_eq!(raced.session_id, alice.session, "it began before the revocation");
    reader.register_source(database.clone());
    assert_eq!(refused(&reader, &alice.token).await, "SESSION_REVOKED");
    assert_eq!(refused(&writer, &alice.token).await, "SESSION_REVOKED");
}

#[tokio::test]
async fn without_valkey_the_database_decides_and_changes_still_hold() {
    let line = Line::open().await;
    let Deployment { database, reader, .. } = on(&line.url).await;
    let (alice, bob) = (database.sign_up(&reader), database.sign_up(&reader));
    admitted(&reader, &alice.token).await;
    admitted(&reader, &bob.token).await;

    line.cut();
    admitted(&reader, &alice.token).await;
    database.revoke(alice.session);
    reader.forget_sessions(&[alice.session]).await;
    database.change(bob.user, |account| account.roles = vec!["staff".to_owned()]);
    reader.forget_accounts(&[bob.user]).await;
    assert_eq!(refused(&reader, &alice.token).await, "SESSION_REVOKED");
    assert!(admitted(&reader, &bob.token).await.is_staff());
    assert!(reader.forget_cut_off().await.is_err(), "the operator hears that running servers may not know");

    // Neither answers: nobody can be told apart from a revoked session.
    database.down.store(true, Ordering::SeqCst);
    let started = std::time::Instant::now();
    assert_eq!(refused(&reader, &bob.token).await, "SESSION_UNVERIFIABLE");
    assert!(reader.session_revoked(bob.session).await.is_err());
    assert!(started.elapsed() < Duration::from_secs(3), "nobody waits long: {:?}", started.elapsed());
    database.down.store(false, Ordering::SeqCst);

    // Valkey is back with the records from before the changes, which it
    // never heard of: it is told as soon as it answers.
    line.mend();
    tokio::time::timeout(Duration::from_secs(40), async {
        while !matches!(reader.authenticate(&alice.token).await, AuthState::Invalid("SESSION_REVOKED"))
            || !admitted(&reader, &bob.token).await.is_staff()
        {
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
    })
    .await
    .expect("the old records are gone");
}

#[tokio::test]
async fn a_kept_value_that_cannot_be_read_is_loaded_again() {
    let Deployment { database, writer, reader, namespace } = deployment().await;
    let alice = database.sign_up(&writer);
    admitted(&reader, &alice.token).await;
    let cache = Cache::connect(&valkey_url()).await.unwrap();
    let key = format!("auth:account:{}:{namespace}", alice.user.simple());
    assert!(cache.exists(&key).await.unwrap());
    cache.set_string(&key, "not a record", Some(Duration::from_secs(60))).await.unwrap();
    admitted(&reader, &alice.token).await;
}

/// Bytes that lack what decides are no clean slate, and a record of another
/// account is no answer about this one.
#[tokio::test]
async fn a_record_that_is_incomplete_or_another_accounts_lets_nobody_in() {
    let Deployment { database, writer, reader, namespace } = deployment().await;
    let (alice, bob) = (database.sign_up(&writer), database.sign_up(&writer));
    let cache = Cache::connect(&valkey_url()).await.unwrap();
    let key = |kind: &str, id: Uuid| format!("auth:{kind}:{}:{namespace}", id.simple());
    let put = async |key: &str, value: &serde_json::Value| cache.set_json(key, value, Some(KEPT)).await.unwrap();
    database.change(alice.user, |account| account.unverified = true);

    let account = key("account", alice.user);
    let clean = serde_json::json!({ "user_id": alice.user, "roles": [], "young_until": null, "unverified": false });
    put(&account, &clean).await;
    assert!(!admitted(&reader, &alice.token).await.unverified, "a record is what counts while it is there");
    let mut newer = clean.clone();
    newer["held_for_another_reason"] = true.into();
    for unreadable in [serde_json::json!({}), serde_json::json!({ "user_id": alice.user, "revoked": false }), newer] {
        put(&account, &unreadable).await;
        assert!(admitted(&reader, &alice.token).await.unverified, "{unreadable}");
    }

    put(
        &account,
        &serde_json::json!({ "user_id": bob.user, "roles": ["admin"], "young_until": null, "unverified": false }),
    )
    .await;
    assert_eq!(refused(&reader, &alice.token).await, "TOKEN_INVALID");
    writer.forget_accounts(&[alice.user]).await;
    put(
        &key("session", alice.session),
        &serde_json::json!({ "user_id": bob.user, "revoked": false, "used_rotation": 0 }),
    )
    .await;
    assert_eq!(refused(&reader, &alice.token).await, "TOKEN_INVALID");
}

const KEPT: Duration = Duration::from_secs(60);

/// A database that takes a moment, and counts how many ask it at once.
#[derive(Default)]
struct Busy {
    database: Arc<Database>,
    open: AtomicUsize,
    most: AtomicUsize,
}

impl Busy {
    async fn answer<T>(&self, answer: impl Future<Output = T>) -> T {
        self.most.fetch_max(self.open.fetch_add(1, Ordering::SeqCst) + 1, Ordering::SeqCst);
        tokio::time::sleep(Duration::from_millis(5)).await;
        let answer = answer.await;
        self.open.fetch_sub(1, Ordering::SeqCst);
        answer
    }
}

#[async_trait::async_trait]
impl SessionSource for Busy {
    async fn session(&self, session_id: Uuid) -> tokuly_core::error::AppResult<Option<SessionRecord>> {
        self.answer(self.database.session(session_id)).await
    }

    async fn account(&self, user_id: Uuid) -> tokuly_core::error::AppResult<Option<AccountRecord>> {
        self.answer(self.database.account(user_id)).await
    }

    async fn cut_off(&self) -> tokuly_core::error::AppResult<Option<Time>> {
        self.answer(self.database.cut_off()).await
    }

    async fn rotation_used(&self, session_id: Uuid, rotation: i32) -> tokuly_core::error::AppResult<()> {
        self.answer(self.database.rotation_used(session_id, rotation)).await
    }
}

#[tokio::test]
async fn an_outage_of_valkey_does_not_send_every_request_to_the_database() {
    let line = Line::open().await;
    let Deployment { database, writer, reader, .. } = on(&line.url).await;
    let busy = Arc::new(Busy { database: database.clone(), ..Default::default() });
    reader.register_source(busy.clone());
    let popular = database.sign_up(&writer);
    let others: Vec<_> = (0..100).map(|_| database.sign_up(&writer)).collect();
    line.cut();

    // One account, many requests at once: what they ask is asked once or twice.
    futures::future::join_all((0..200).map(|_| admitted(&reader, &popular.token))).await;
    let asked = database.asked.swap(0, Ordering::SeqCst);
    assert!(asked <= 30, "200 requests asked {asked} times");
    // Many accounts: only so many questions are open at a time.
    futures::future::join_all(others.iter().map(|other| admitted(&reader, &other.token))).await;
    assert!(busy.most.load(Ordering::SeqCst) <= 8, "{} at once", busy.most.load(Ordering::SeqCst));
}

/// The moderator who made the change closes the page: the handler is dropped
/// while it waits for Valkey.
#[tokio::test]
async fn an_invalidation_goes_on_without_its_caller() {
    let Deployment { database, writer, reader, .. } = deployment().await;
    let alice = database.sign_up(&writer);
    admitted(&reader, &alice.token).await;
    database.revoke(alice.session);
    // Polled once, then dropped.
    let sessions = [alice.session];
    assert!(futures::FutureExt::now_or_never(writer.forget_sessions(&sessions)).is_none());
    tokio::time::timeout(Duration::from_secs(5), async {
        while matches!(reader.authenticate(&alice.token).await, AuthState::Authenticated(_)) {
            tokio::time::sleep(Duration::from_millis(5)).await;
        }
    })
    .await
    .expect("the record is forgotten all the same");
}

#[tokio::test]
async fn a_value_is_kept_as_long_as_its_loader_says() {
    let cache = Cache::connect(&valkey_url()).await.unwrap();
    let values = ReadThrough::new(cache.clone(), "test", Duration::from_secs(5));
    let load = async |key: &str, value: u32, keep: Option<Duration>| {
        let Json(value) = values
            .get_or_load(key, || async { Ok::<_, std::convert::Infallible>(Loaded { value: Json(value), keep }) })
            .await
            .unwrap();
        value
    };
    let (kept, unkept) = (format!("test:{}", Uuid::now_v7()), format!("test:{}", Uuid::now_v7()));
    assert_eq!((load(&kept, 1, Some(Duration::from_secs(60))).await, load(&kept, 2, None).await), (1, 1));
    assert_eq!((load(&unkept, 1, None).await, load(&unkept, 2, None).await), (1, 2));
}
