//! Shared fixtures: the app with the real notes domain behind the bridge,
//! and a fake server of the fediverse on a loopback port.
#![allow(dead_code)]

use std::{
    collections::HashMap,
    net::{Ipv4Addr, SocketAddr},
    sync::{
        Arc, Mutex,
        atomic::{AtomicBool, AtomicU16, Ordering},
    },
    time::Duration,
};

use async_trait::async_trait;
use axum::{
    Router,
    body::{Body, Bytes},
    extract::{Path, State},
    http::{HeaderMap, Method, Request, StatusCode},
    response::IntoResponse,
    routing::{get, post},
};
use http_body_util::BodyExt as _;
use serde_json::{Value, json};
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::prelude::*;
use tokuly_federation::{
    Federation, FederationConfig, Opening, People, Polled, PublicMedia, PublicNote, PublicNotes, RemoteAuthor,
    RemotePost, RemoteTimeline, RemoteVote, Taken, TallyChange,
    clearing::Leaving,
    html::Inline,
    keys::SigningKey,
    signatures::{self, SignedRequest},
};
use tokuly_notes::{
    Notes, NotesConfig,
    remote::{LeavingCounts, RemoteCounts},
    remote_polls::RemoteVotes,
};
use tokuly_notify::{Notify, NotifyConfig};
use tokuly_social::{Social, SocialConfig};
use tokuly_testkit::{TestApp, TestUser};
use tower::ServiceExt as _;

pub const MIGRATIONS: &[&str] = &["0001", "0100", "0200", "0400", "0500", "0700", "1200", "1400", "1700", "2600"];
/// Where the test app says it lives (`TestApp` sets this public URL).
pub const HERE: &str = "http://localhost:8080";

/// The bridge the server gives this domain, for the tests.
pub struct NotesBridge(pub Notes);

fn public(note: tokuly_notes::listed::ListedNote) -> PublicNote {
    PublicNote {
        id: note.id,
        author_id: note.author_id,
        body: note.body,
        content_warning: note.content_warning,
        language: note.language,
        reply_to_id: note.reply_to_id,
        media: note.media.iter().map(|(shown, details)| PublicMedia::of(shown, details)).collect(),
        poll: note.poll,
        has_more: note.has_more,
        created_at: note.created_at,
        edited_at: note.edited_at,
        version: note.version,
    }
}

#[async_trait]
impl PublicNotes for NotesBridge {
    async fn note(&self, note_id: Uuid) -> AppResult<Option<PublicNote>> {
        Ok(self.0.listed_note(note_id).await?.map(public))
    }

    async fn hidden_by_suspension(&self, note_id: Uuid) -> AppResult<Option<Uuid>> {
        self.0.hidden_by_suspension(note_id).await
    }

    async fn notes_by(&self, author_id: Uuid, before: Option<Uuid>, limit: i64) -> AppResult<Vec<PublicNote>> {
        Ok(self.0.listed_notes_by(author_id, before, limit).await?.into_iter().map(public).collect())
    }

    async fn count_by(&self, author_id: Uuid) -> AppResult<i64> {
        self.0.listed_note_count(author_id).await
    }

    async fn vote(&self, note_id: Uuid, actor_uri: &str, choice: &str) -> AppResult<bool> {
        self.0.vote_from_elsewhere(note_id, actor_uri, choice).await
    }
}

/// The other bridge the server gives this domain: posts from other servers.
struct TimelineBridge {
    core: Core,
}

fn author(author: &RemoteAuthor) -> tokuly_notes::remote::RemoteAuthor {
    tokuly_notes::remote::RemoteAuthor {
        actor_uri: author.actor_uri.clone(),
        address: author.address.clone(),
        display_name: author.display_name.clone(),
        profile_url: author.profile_url.clone(),
        avatar_url: author.avatar_url.clone(),
        emojis: author
            .emojis
            .iter()
            .map(|emoji| tokuly_notes::remote::RemoteEmoji { name: emoji.name.clone(), url: emoji.url.clone() })
            .collect(),
        suspended: author.suspended,
    }
}

fn remote_poll(poll: &Polled) -> tokuly_notes::remote_polls::Polled {
    use tokuly_notes::{
        remote::RemoteEmoji,
        remote_polls::{Polled as Kept, RemoteChoice, RemotePoll},
    };
    match poll {
        Polled::Nothing => Kept::Nothing,
        Polled::Elsewhere => Kept::Elsewhere,
        Polled::Poll(poll) => Kept::Poll(RemotePoll {
            choices: poll
                .choices
                .iter()
                .map(|choice| RemoteChoice {
                    name: choice.name.clone(),
                    text: choice.text.clone(),
                    votes: choice.votes,
                })
                .collect(),
            multiple: poll.multiple,
            voters: poll.voters,
            ends_at: poll.ends_at,
            closed: poll.closed,
            emojis: poll
                .emojis
                .iter()
                .map(|emoji| RemoteEmoji { name: emoji.name.clone(), url: emoji.url.clone() })
                .collect(),
        }),
    }
}

fn remote_post(post: &RemotePost) -> tokuly_notes::remote::RemotePost {
    use tokuly_notes::remote::RemoteInline;
    tokuly_notes::remote::RemotePost {
        author_uri: post.author_uri.clone(),
        uri: post.uri.clone(),
        url: post.url.clone(),
        paragraphs: post
            .paragraphs
            .iter()
            .map(|paragraph| {
                paragraph
                    .iter()
                    .map(|piece| match piece {
                        Inline::Text(text) => RemoteInline::Text(text.clone()),
                        Inline::Link { url, label } => RemoteInline::Link { url: url.clone(), label: label.clone() },
                        Inline::Emoji { name, url } => RemoteInline::Emoji { name: name.clone(), url: url.clone() },
                    })
                    .collect()
            })
            .collect(),
        text: post.text.clone(),
        content_warning: post.content_warning.clone(),
        language: post.language.clone(),
        has_media: post.has_media,
        images: post
            .images
            .iter()
            .map(|image| tokuly_notes::remote::RemoteImage {
                url: image.url.clone(),
                alt: image.alt.clone(),
                width: image.width,
                height: image.height,
            })
            .collect(),
        media: post
            .media
            .iter()
            .map(|item| tokuly_notes::remote::RemoteMedia {
                kind: match item.kind {
                    tokuly_federation::RemoteMediaKind::Video => tokuly_notes::remote::RemoteMediaKind::Video,
                    tokuly_federation::RemoteMediaKind::Audio => tokuly_notes::remote::RemoteMediaKind::Audio,
                },
                url: item.url.clone(),
                alt: item.alt.clone(),
                width: item.width,
                height: item.height,
            })
            .collect(),
        poll: remote_poll(&post.poll),
        published_at: post.published_at,
        edited_at: post.edited_at,
        said: tokuly_notes::remote::Said { updated: post.said.updated, sent: post.said.sent },
    }
}

#[async_trait]
impl RemoteTimeline for TimelineBridge {
    async fn add_reader(&self, tx: &mut PgConnection, user_id: Uuid, remote: &RemoteAuthor) -> AppResult<()> {
        tokuly_notes::remote::add_reader(tx, user_id, &author(remote)).await
    }

    async fn remove_reader(&self, tx: &mut PgConnection, user_id: Uuid, actor_uri: Option<&str>) -> AppResult<()> {
        tokuly_notes::remote::remove_reader(tx, user_id, actor_uri).await
    }

    async fn author_changed(&self, tx: &mut PgConnection, changed: &RemoteAuthor) -> AppResult<()> {
        tokuly_notes::remote::author_changed(tx, &author(changed)).await
    }

    async fn store(&self, tx: &mut Transaction<'_, Postgres>, post: &RemotePost, edit: bool) -> AppResult<Taken> {
        Ok(match tokuly_notes::remote::store(tx, &remote_post(post), edit).await? {
            tokuly_notes::remote::Taken::Nothing => Taken::Nothing,
            tokuly_notes::remote::Taken::Poll => Taken::Poll,
            tokuly_notes::remote::Taken::Post => Taken::Post,
        })
    }

    async fn vote_stands(&self, id: Uuid) -> AppResult<bool> {
        tokuly_notes::remote_polls::vote_stands(&self.core, id).await
    }

    async fn vote_failed(&self, tx: &mut PgConnection, id: Uuid) -> AppResult<()> {
        tokuly_notes::remote_polls::vote_failed(tx, id).await
    }

    async fn delete(&self, tx: &mut PgConnection, actor_uri: &str, uri: &str) -> AppResult<()> {
        tokuly_notes::remote::delete(tx, actor_uri, uri).await.map(|_| ())
    }

    async fn forget_authors(&self, tx: &mut PgConnection, actor_uris: &[String]) -> AppResult<()> {
        tokuly_notes::remote::forget_authors(tx, actor_uris).await
    }

    async fn close_server(&self, tx: &mut PgConnection, server: &str, names: &[String]) -> AppResult<()> {
        tokuly_notes::remote::close_server(tx, server, names).await
    }

    async fn open_server(&self, tx: &mut PgConnection, server: &str) -> AppResult<()> {
        tokuly_notes::remote::open_server(tx, server).await
    }

    async fn forget_voter(&self, tx: &mut PgConnection, actor_uri: &str) -> AppResult<()> {
        tokuly_notes::remote::forget_voter(tx, actor_uri).await
    }

    async fn set_counts(
        &self,
        tx: &mut PgConnection,
        note_id: Uuid,
        likes: i64,
        boosts: i64,
        replies: i64,
    ) -> AppResult<()> {
        tokuly_notes::remote::set_counts(tx, note_id, likes, boosts, replies).await
    }

    async fn mutes(&self, user_id: Uuid, text: &str) -> AppResult<bool> {
        tokuly_notes::remote::mutes_words(&self.core, user_id, text).await
    }

    async fn post_origin(&self, note_id: Uuid) -> AppResult<Option<(String, String)>> {
        tokuly_notes::remote::origin(&self.core, note_id).await
    }
}

/// What of a note's numbers is of a server being cleared away: federation knows who did what.
struct CountsLeaving {
    federation: Federation,
}

#[async_trait]
impl LeavingCounts for CountsLeaving {
    async fn leaving(&self, conn: &mut PgConnection, note_ids: &[Uuid]) -> AppResult<HashMap<Uuid, RemoteCounts>> {
        let leaving = self.federation.leaving_counts(conn, note_ids).await?;
        let counts = |Leaving { likes, boosts, replies }| RemoteCounts { likes, boosts, replies };
        Ok(leaving.into_iter().map(|(note_id, leaving)| (note_id, counts(leaving))).collect())
    }
}

/// Votes in polls of other servers: the notes domain keeps them, federation says who may cast one and sends it.
struct VotesElsewhere {
    federation: Federation,
}

#[async_trait]
impl RemoteVotes for VotesElsewhere {
    async fn may_vote(&self, user_id: Uuid, actor_uri: &str) -> AppResult<()> {
        self.federation.may_vote_elsewhere(user_id, actor_uri).await
    }

    async fn send(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        vote: &tokuly_notes::remote_polls::RemoteVote,
    ) -> AppResult<()> {
        let vote = RemoteVote {
            id: vote.id,
            user_id: vote.user_id,
            actor_uri: vote.actor_uri.clone(),
            post_uri: vote.post_uri.clone(),
            names: vote.names.clone(),
        };
        self.federation.send_vote(tx, &vote).await
    }

    async fn tally_changed(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        change: &tokuly_notes::remote_polls::TallyChange,
    ) -> AppResult<()> {
        let change = TallyChange {
            note_id: change.note_id,
            voter: change.voter.clone(),
            public: change.public,
            ended: change.ended,
        };
        self.federation.tally_changed(tx, &change).await
    }
}

/// And the third: who here follows and blocked whom.
struct PeopleBridge(Social);

#[async_trait]
impl People for PeopleBridge {
    async fn followers(&self, user_id: Uuid, after: Option<Uuid>, limit: i64) -> AppResult<Vec<Uuid>> {
        self.0.followers_after(user_id, after, limit).await
    }

    async fn follow_instead(&self, follower: Uuid, new: Uuid) -> AppResult<bool> {
        self.0.follow_instead(follower, new).await
    }

    async fn unfollow(&self, follower: Uuid, old: Uuid) -> AppResult<()> {
        self.0.unfollow(follower, old).await
    }

    async fn blockers(&self, user_id: Uuid) -> AppResult<Vec<Uuid>> {
        self.0.blockers_of(user_id).await
    }

    async fn in_a_block(&self, one: Uuid, other: Uuid) -> AppResult<bool> {
        tokuly_social::graph::is_blocked_either(&self.0.core, one, other).await
    }

    async fn block(&self, blocker: Uuid, new: Uuid) -> AppResult<()> {
        self.0.block_moved(blocker, new).await
    }
}

pub struct Ctx {
    pub app: TestApp,
    pub fed: Federation,
    /// The notes domain itself; its API is [`Ctx::notes`].
    pub notes_domain: Notes,
    pub notify: Notify,
    pub routes: Router,
    /// Whose following timeline `timeline_len` counts.
    reader: Mutex<Option<TestUser>>,
}

/// The hourly pass goes over every account of the database the tests share, and waits for a row that one of them
/// holds. A test that counts who waits for its row, or what the pass has not taken away yet, keeps the pass out for
/// that time ([`no_pass`]).
static PASS: tokio::sync::RwLock<()> = tokio::sync::RwLock::const_new(());

/// The hourly pass, alone.
pub async fn hourly_pass(fed: &Federation) -> tokuly_core::error::AppResult<()> {
    let _alone = PASS.write().await;
    fed.purge().await
}

/// The part of the hourly pass that tells servers what they missed ([`Federation::tell_missed`]), alone and again until
/// nothing `user` has to say can be sent: the tests share its limit.
pub async fn tell_missed(ctx: &Ctx, user: &TestUser) {
    for _ in 0..50 {
        let _alone = PASS.write().await;
        ctx.fed.tell_missed().await.unwrap();
        if missed(ctx, user).await == 0 {
            return;
        }
    }
    panic!("something is still to be told");
}

/// At how many addresses something of `user` was missed.
pub async fn missed(ctx: &Ctx, user: &TestUser) -> i64 {
    sqlx::query_scalar("SELECT count(*) FROM federation_known_to WHERE user_id = $1 AND missed_since IS NOT NULL")
        .bind(user.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// No other hourly pass runs while this is held.
pub async fn only_pass() -> tokio::sync::RwLockWriteGuard<'static, ()> {
    PASS.write().await
}

/// No hourly pass runs while this is held.
pub async fn no_pass() -> tokio::sync::RwLockReadGuard<'static, ()> {
    PASS.read().await
}

/// Federation on, loopback allowed (the fake server lives there).
pub fn config() -> FederationConfig {
    FederationConfig { enabled: true, allow_loopback: true, ..Default::default() }
}

pub async fn start() -> Ctx {
    start_with(config()).await
}

pub async fn start_with(cfg: FederationConfig) -> Ctx {
    start_at(HERE, cfg).await
}

/// A server whose own address is `public_url`.
pub async fn start_at(public_url: &str, cfg: FederationConfig) -> Ctx {
    let (mut domain, mut notifications, mut notes_domain) = (None, None, None);
    let configure = |core: &mut tokuly_core::config::Config| core.public_url = public_url.to_owned();
    let app = TestApp::start_with(MIGRATIONS, configure, |core, identity, router| {
        let social = Social::new(core.clone(), identity.clone(), SocialConfig::default()).expect("social");
        let notes = Notes::new(core.clone(), identity.clone(), NotesConfig::default()).expect("notes");
        let fed = Federation::new(core.clone(), identity.clone(), cfg).expect("federation");
        fed.set_public_notes(Arc::new(NotesBridge(notes.clone())));
        fed.set_remote_timeline(Arc::new(TimelineBridge { core: core.clone() }));
        notes.set_leaving_counts(Arc::new(CountsLeaving { federation: fed.clone() }));
        notes.set_remote_votes(Arc::new(VotesElsewhere { federation: fed.clone() }));
        fed.set_people(Arc::new(PeopleBridge(social.clone())));
        let notify = Notify::new(core.clone(), identity.clone(), NotifyConfig::default()).expect("notify");
        let router = fed.register(notes.register(social.register(identity.register(notify.register(router)))));
        (domain, notifications, notes_domain) = (Some(fed), Some(notify), Some(notes));
        router
    })
    .await;
    let (fed, notify) = (domain.expect("register ran"), notifications.expect("register ran"));
    let routes = fed.http_routes();
    let notes_domain = notes_domain.expect("register ran");
    Ctx { app, fed, notes_domain, notify, routes, reader: Mutex::default() }
}

/// A transaction that has `tables` to itself, for a test that takes their triggers away or runs a migration again; roll
/// it back. It gets all of them at once or asks again: holding one while it waits for another would stop the other tests
/// of this database, or never end where one of them waits the other way round. So `tables` are all that it goes on to
/// touch, those it only reads too.
pub async fn alone_with(db: &sqlx::PgPool, tables: &str) -> sqlx::Transaction<'static, sqlx::Postgres> {
    loop {
        let mut tx = db.begin().await.unwrap();
        let lock = format!("LOCK TABLE {tables} IN ACCESS EXCLUSIVE MODE NOWAIT");
        match sqlx::query(sqlx::AssertSqlSafe(lock)).execute(&mut *tx).await {
            Ok(_) => return tx,
            Err(sqlx::Error::Database(e)) if e.code().as_deref() == Some("55P03") => tx.rollback().await.unwrap(),
            Err(e) => panic!("{e}"),
        }
        tokio::time::sleep(std::time::Duration::from_millis(5)).await;
    }
}

/// An HTTP answer of the federation endpoints.
pub struct Answer {
    pub status: StatusCode,
    pub headers: HeaderMap,
    pub body: Value,
}

impl Ctx {
    /// `user`'s notifications as (kind, body), newest first, once the
    /// notification domain has handled every event emitted so far (again:
    /// it takes each event once).
    pub async fn inbox(&self, user: &TestUser) -> Vec<(String, String)> {
        for event in self.app.events("").await {
            if tokuly_notify::consumer::TOPICS.contains(&event.topic.as_str()) {
                self.notify.handle_event(event).await.expect("notify handles it");
            }
        }
        let inbox: Value = self
            .app
            .call("tokuly.notify.v1.InboxService/ListNotifications", Some(user), &json!({}))
            .await
            .expect("inbox");
        inbox["notifications"]
            .as_array()
            .into_iter()
            .flatten()
            .map(|n| {
                (n["kind"].as_str().unwrap_or_default().to_owned(), n["body"].as_str().unwrap_or_default().to_owned())
            })
            .collect()
    }

    pub async fn rpc(&self, method: &str, user: Option<&TestUser>, request: Value) -> Result<Value, String> {
        self.app
            .call::<_, Value>(&format!("tokuly.federation.v1.FederationService/{method}"), user, &request)
            .await
            .map_err(|e| e.reason)
    }

    pub async fn admin(&self, method: &str, user: Option<&TestUser>, request: Value) -> Result<Value, String> {
        self.app
            .call::<_, Value>(&format!("tokuly.federation.v1.FederationAdminService/{method}"), user, &request)
            .await
            .map_err(|e| e.reason)
    }

    /// `user` mutes a word in their timelines (and notifications from elsewhere).
    pub async fn notes_mute(&self, user: &TestUser, word: &str) {
        let _: Value = self
            .app
            .call(
                "tokuly.notes.v1.NoteMuteService/UpdateMutedWords",
                Some(user),
                &json!({ "words": [{ "text": word }] }),
            )
            .await
            .unwrap();
    }

    pub async fn notes(&self, method: &str, user: &TestUser, request: Value) -> Value {
        self.app.call(&format!("tokuly.notes.v1.NoteService/{method}"), Some(user), &request).await.unwrap()
    }

    /// An adult who agreed to the note rules.
    pub async fn member(&self, name: &str) -> TestUser {
        let user = self.app.user(name).await;
        let rules = self.notes("GetNoteRules", &user, json!({})).await;
        self.notes("AgreeToNoteRules", &user, json!({ "version": rules["version"] })).await;
        user
    }

    /// A member who turned federation on.
    pub async fn federating(&self, name: &str) -> TestUser {
        let user = self.member(name).await;
        let settings = self.rpc("UpdateFederationSettings", Some(&user), json!({ "enabled": true })).await.unwrap();
        assert_eq!(settings["settings"]["enabled"], true);
        user
    }

    /// Posts a note with that audience; its ID.
    pub async fn post(&self, user: &TestUser, text: &str, visibility: &str) -> Uuid {
        let note = self.notes("CreateNote", user, json!({ "text": text, "visibility": visibility })).await;
        note["note"]["id"].as_str().unwrap().parse().unwrap()
    }

    pub async fn get(&self, path: &str) -> Answer {
        let request = Request::get(path).header("host", "localhost:8080").header("accept", "application/activity+json");
        self.send(request.body(Body::empty()).unwrap()).await
    }

    pub async fn send(&self, request: Request<Body>) -> Answer {
        let response = self.routes.clone().oneshot(request).await.unwrap();
        let status = response.status();
        let headers = response.headers().clone();
        let bytes = response.into_body().collect().await.unwrap().to_bytes();
        Answer { status, headers, body: serde_json::from_slice(&bytes).unwrap_or(Value::Null) }
    }

    /// What other servers know the account by (it federates or did).
    pub async fn actor_id(&self, user: &TestUser) -> Uuid {
        sqlx::query_scalar("SELECT actor_id FROM federation_accounts WHERE user_id = $1")
            .bind(user.id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    pub async fn actor_path(&self, user: &TestUser) -> String {
        format!("/ap/users/{}", self.actor_id(user).await)
    }

    pub async fn actor_url(&self, user: &TestUser) -> String {
        format!("{HERE}{}", self.actor_path(user).await)
    }

    /// The deliveries of `user` not settled yet, oldest first: (id, kind, inbox).
    pub async fn pending(&self, user: &TestUser) -> Vec<(Uuid, String, String)> {
        sqlx::query_as(
            "SELECT id, kind, inbox FROM federation_deliveries WHERE user_id = $1 AND status IN ('pending', 'retrying') ORDER BY created_at, id",
        )
        .bind(user.id)
        .fetch_all(&self.app.core.db)
        .await
        .unwrap()
    }

    /// The account is suspended, or no longer; nobody has heard of it yet.
    pub async fn set_banned(&self, user: &TestUser, banned: bool) {
        sqlx::query("UPDATE users SET banned_at = CASE WHEN $2 THEN now() END WHERE id = $1")
            .bind(user.id)
            .bind(banned)
            .execute(&self.app.core.db)
            .await
            .unwrap();
    }

    /// `identity.user.<what>` of `user` arrives (`banned`, `unbanned`, `deleted`).
    pub async fn account_event(&self, user: &TestUser, what: &str) {
        let event = tokuly_core::events::Event {
            id: Uuid::now_v7(),
            topic: format!("identity.user.{what}"),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: json!({ "user_id": user.id }),
        };
        self.fed.on_account_event(&event).await.unwrap();
    }

    /// The wait before the next attempts is over, and so is the pause after a new key was told.
    pub async fn time_passes(&self, user: &TestUser) {
        for sql in [
            "UPDATE federation_deliveries SET retry_at = NULL WHERE user_id = $1 AND status IN ('pending', 'retrying')",
            "UPDATE federation_key_handovers SET ready_at = now() WHERE user_id = $1 AND ready_at IS NOT NULL",
        ] {
            sqlx::query(sql).bind(user.id).execute(&self.app.core.db).await.unwrap();
        }
    }

    /// The hourly pass.
    pub async fn purge(&self) {
        hourly_pass(&self.fed).await.unwrap();
    }

    /// The other servers are done with everything they took.
    pub async fn all_is_worked_through(&self, user: &TestUser) {
        sqlx::query("UPDATE federation_deliveries SET sent_at = sent_at - interval '3 minutes' WHERE user_id = $1")
            .bind(user.id)
            .execute(&self.app.core.db)
            .await
            .unwrap();
    }

    /// Makes every pending delivery of `user`, each when the other servers are done with those before; the kinds.
    pub async fn deliver_all(&self, user: &TestUser) -> Vec<String> {
        let mut kinds = Vec::new();
        for (id, kind, _) in self.pending(user).await {
            self.all_is_worked_through(user).await;
            self.fed.deliver(id).await.unwrap();
            kinds.push(kind);
        }
        kinds
    }

    /// The job that clears a suspended server away runs to its end.
    pub async fn clear_away(&self, host: &str) {
        while self.fed.clear_server(host).await.unwrap() {}
    }

    /// The notes of `user`'s following timeline, newest first.
    pub async fn timeline(&self, user: &TestUser) -> Vec<Value> {
        let page = self.notes("GetFollowingTimeline", user, json!({})).await;
        page["entries"].as_array().cloned().unwrap_or_default().into_iter().map(|entry| entry["note"].clone()).collect()
    }

    /// Makes `timeline_len` count `user`'s following timeline.
    pub fn set_reader(&self, user: &TestUser) {
        *self.reader.lock().unwrap() = Some(user.clone());
    }

    /// How many notes the reader's following timeline holds (first 100).
    pub async fn timeline_len(&self) -> usize {
        let reader = self.reader.lock().unwrap().clone().expect("set_reader first");
        let page = self.notes("GetFollowingTimeline", &reader, json!({ "page": { "limit": 100 } })).await;
        page["entries"].as_array().map_or(0, Vec::len)
    }

    /// `user` follows `name` of `remote`, and its server accepts.
    pub async fn follow_accepted(&self, user: &TestUser, remote: &Remote, name: &str) {
        let account =
            self.rpc("FollowRemoteAccount", Some(user), json!({ "actorUrl": remote.actor(name) })).await.unwrap();
        assert_eq!(account["account"]["followState"], "REMOTE_FOLLOW_STATE_PENDING");
        self.deliver_all(user).await;
        let follow = remote.last_of("Follow");
        assert_eq!(self.send(remote.signed(name, "/ap/inbox", &remote.accept(name, &follow))).await.status, 202);
    }

    pub async fn follower_count(&self, user: &TestUser) -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM federation_followers WHERE user_id = $1")
            .bind(user.id)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }
}

/// What the fake server received.
#[derive(Debug, Clone)]
pub struct Received {
    pub path: String,
    pub headers: HeaderMap,
    pub body: Bytes,
}

impl Received {
    pub fn activity(&self) -> Value {
        serde_json::from_slice(&self.body).unwrap()
    }

    /// The ID of the key the request names.
    pub fn key_id(&self) -> String {
        let signature = self.headers["signature"].to_str().unwrap();
        signature.split("keyId=\"").nth(1).and_then(|rest| rest.split('"').next()).unwrap().to_owned()
    }

    /// Whether the request carries a valid signature by `public_key_pem`.
    pub fn signed_by(&self, public_key_pem: &str) -> bool {
        let origin = format!("http://{}", self.headers["host"].to_str().unwrap());
        SignedRequest::read(
            &Method::POST,
            &origin,
            &self.path,
            None,
            &self.headers,
            Some(&self.body),
            chrono::Utc::now(),
        )
        .is_ok_and(|signed| signed.verify(public_key_pem).is_some())
    }
}

struct RemoteState {
    base: String,
    keys: Mutex<HashMap<String, Arc<SigningKey>>>,
    /// Accounts whose documents show a key other than the one they sign with.
    impostors: Mutex<Vec<String>>,
    /// Accounts whose documents show these (`preferredUsername`, `name`).
    names: Mutex<HashMap<String, (Value, Value)>>,
    /// Accounts that are gone: their documents answer 410.
    gone: Mutex<Vec<String>>,
    /// The accounts others say they also are (`alsoKnownAs`).
    aliases: Mutex<HashMap<String, String>>,
    /// The property (`movedTo`, `copiedTo`) and the account others say they are now.
    successors: Mutex<HashMap<String, (&'static str, String)>>,
    /// The accounts their server suspended.
    suspended: Mutex<Vec<String>>,
    /// The accounts whose documents are not to be had for now.
    busy: Mutex<Vec<String>>,
    /// The accounts whose documents were asked for, each time.
    asked: Mutex<Vec<String>>,
    /// Its inboxes answer 503.
    away: AtomicBool,
    /// Its accounts share no inbox.
    apart: AtomicBool,
    /// The accounts that share another inbox than its own: the path of it.
    sharing: Mutex<HashMap<String, String>>,
    /// The accounts whose own inboxes answer 403.
    refusing: Mutex<Vec<String>>,
    /// How long its inboxes take to answer.
    takes: Mutex<Duration>,
    /// Its inboxes answer 401 to what this key did not sign.
    believes: Mutex<Option<String>>,
    received: Mutex<Vec<Received>>,
}

/// An address in 127.0.0.0/8 no other `Remote` of this run has. The tests
/// share one database, and the app keeps what it learns about a server by its
/// host: cached actors and keys, instance policies, counters. A port alone is
/// not enough: once a test's server is gone the kernel may hand its port to
/// the next one, which then has the same actor URLs with new keys, and its
/// signed deliveries are refused while the old key is cached (#801). Linux
/// routes the whole block to `lo`; elsewhere only 127.0.0.1 is there.
fn own_loopback_address() -> Ipv4Addr {
    static NEXT: AtomicU16 = AtomicU16::new(1);
    if !cfg!(target_os = "linux") {
        return Ipv4Addr::LOCALHOST;
    }
    let [high, low] = NEXT.fetch_add(1, Ordering::Relaxed).to_be_bytes();
    Ipv4Addr::new(127, 1, high, low)
}

/// A server of the fediverse on a loopback port: actors with keys, inboxes
/// that record what arrives.
#[derive(Clone)]
pub struct Remote {
    state: Arc<RemoteState>,
}

impl Remote {
    pub async fn start() -> Self {
        let listener = tokio::net::TcpListener::bind((own_loopback_address(), 0)).await.unwrap();
        let address: SocketAddr = listener.local_addr().unwrap();
        let state = Arc::new(RemoteState {
            base: format!("http://{address}"),
            keys: Mutex::default(),
            impostors: Mutex::default(),
            names: Mutex::default(),
            gone: Mutex::default(),
            aliases: Mutex::default(),
            successors: Mutex::default(),
            suspended: Mutex::default(),
            busy: Mutex::default(),
            asked: Mutex::default(),
            away: AtomicBool::default(),
            apart: AtomicBool::default(),
            sharing: Mutex::default(),
            refusing: Mutex::default(),
            takes: Mutex::default(),
            believes: Mutex::default(),
            received: Mutex::default(),
        });
        let router = Router::new()
            .route("/users/{name}", get(remote_actor))
            .route("/.well-known/webfinger", get(remote_webfinger))
            .route("/users/{name}/inbox", post(remote_inbox))
            .route("/inbox", post(remote_inbox_shared))
            .route("/sites/{site}/inbox", post(remote_inbox_of_site))
            .with_state(state.clone());
        tokio::spawn(async move { axum::serve(listener, router).await.unwrap() });
        Self { state }
    }

    pub fn host(&self) -> String {
        self.state.base.trim_start_matches("http://").to_owned()
    }

    pub fn actor(&self, name: &str) -> String {
        format!("{}/users/{name}", self.state.base)
    }

    pub fn key_id(&self, name: &str) -> String {
        format!("{}#main-key", self.actor(name))
    }

    pub fn key(&self, name: &str) -> Arc<SigningKey> {
        self.state
            .keys
            .lock()
            .unwrap()
            .entry(name.to_owned())
            .or_insert_with(|| Arc::new(SigningKey::generate().unwrap()))
            .clone()
    }

    /// From now on the actor's document shows someone else's key.
    pub fn impersonate(&self, name: &str) {
        self.state.impostors.lock().unwrap().push(name.to_owned());
    }

    /// From now on the actor's document shows this username and display name.
    pub fn rename(&self, name: &str, username: Value, display_name: Value) {
        self.state.names.lock().unwrap().insert(name.to_owned(), (username, display_name));
    }

    /// From now on the actor's document answers 410.
    pub fn leave(&self, name: &str) {
        self.state.gone.lock().unwrap().push(name.to_owned());
    }

    /// From now on `name` says it is the account `actor` too.
    pub fn alias(&self, name: &str, actor: &str) {
        self.state.aliases.lock().unwrap().insert(name.to_owned(), actor.to_owned());
    }

    /// From now on `name` says it is no other account.
    pub fn unalias(&self, name: &str) {
        self.state.aliases.lock().unwrap().remove(name);
    }

    /// From now on the document of `name` has `property` (`movedTo`, `copiedTo`) naming `actor`.
    pub fn succeed(&self, name: &str, property: &'static str, actor: &str) {
        self.state.successors.lock().unwrap().insert(name.to_owned(), (property, actor.to_owned()));
    }

    /// From now on `name` has not moved.
    pub fn stay(&self, name: &str) {
        self.state.successors.lock().unwrap().remove(name);
    }

    /// The server suspends `name`, as Mastodon does, or (`suspended` false) no longer.
    pub fn suspend(&self, name: &str, suspended: bool) {
        let mut state = self.state.suspended.lock().unwrap();
        state.retain(|other| other != name);
        state.extend(suspended.then(|| name.to_owned()));
    }

    /// The actor's document answers 503, or (`busy` false) is there again.
    pub fn busy(&self, name: &str, busy: bool) {
        let mut state = self.state.busy.lock().unwrap();
        state.retain(|other| other != name);
        state.extend(busy.then(|| name.to_owned()));
    }

    /// How often the actor's document was asked for.
    pub fn times_asked(&self, name: &str) -> usize {
        self.state.asked.lock().unwrap().iter().filter(|asked| *asked == name).count()
    }

    /// The actor's document as it is served now.
    pub fn document(&self, name: &str) -> Value {
        actor_document(self, name, &self.key(name))
    }

    /// From now on only what is signed with this key is taken, as by a server that knows the account by it.
    pub fn believe(&self, public_key_pem: &str) {
        *self.state.believes.lock().unwrap() = Some(public_key_pem.to_owned());
    }

    /// The server does not answer, or (`away` false) is there again.
    pub fn away(&self, away: bool) {
        self.state.away.store(away, Ordering::Relaxed);
    }

    /// Each of its accounts has an inbox of its own and names no shared one, as on GoToSocial.
    pub fn apart(&self) {
        self.state.apart.store(true, Ordering::Relaxed);
    }

    /// `name` names the inbox at `path` as the one it shares: that of its site (`/sites/{site}/inbox`) on a host that
    /// has several, or its own on a server that has one for everything.
    pub fn shares(&self, name: &str, path: &str) {
        self.state.sharing.lock().unwrap().insert(name.to_owned(), path.to_owned());
    }

    /// The inbox of `name` refuses everything, as GoToSocial does with what comes from an account `name` blocked, or
    /// (`refuses` false) no longer.
    pub fn refuse(&self, name: &str, refuses: bool) {
        let mut state = self.state.refusing.lock().unwrap();
        state.retain(|other| other != name);
        state.extend(refuses.then(|| name.to_owned()));
    }

    /// From now on it takes this long to answer what it is sent.
    pub fn takes(&self, time: Duration) {
        *self.state.takes.lock().unwrap() = time;
    }

    async fn take(&self, received: Received) -> StatusCode {
        if self.state.away.load(Ordering::Relaxed) {
            return StatusCode::SERVICE_UNAVAILABLE;
        }
        let time = *self.state.takes.lock().unwrap();
        tokio::time::sleep(time).await;
        if self.state.believes.lock().unwrap().as_ref().is_some_and(|key| !received.signed_by(key)) {
            return StatusCode::UNAUTHORIZED;
        }
        self.state.received.lock().unwrap().push(received);
        StatusCode::ACCEPTED
    }

    pub fn received(&self) -> Vec<Received> {
        self.state.received.lock().unwrap().clone()
    }

    pub fn activities(&self) -> Vec<Value> {
        self.received().iter().map(Received::activity).collect()
    }

    /// A signed POST of `activity` to an inbox of the app (`path`), as `name` sends it.
    pub fn signed(&self, name: &str, path: &str, activity: &Value) -> Request<Body> {
        self.signed_at(name, path, activity, chrono::Utc::now())
    }

    pub fn signed_at(
        &self,
        name: &str,
        path: &str,
        activity: &Value,
        at: chrono::DateTime<chrono::Utc>,
    ) -> Request<Body> {
        self.signed_to(HERE, name, path, activity, at)
    }

    /// For the server whose address is `origin` ([`start_at`]).
    pub fn signed_to(
        &self,
        origin: &str,
        name: &str,
        path: &str,
        activity: &Value,
        at: chrono::DateTime<chrono::Utc>,
    ) -> Request<Body> {
        self.signed_with(origin, &self.key_id(name), name, path, activity, at)
    }

    /// With `name`'s key, said to be `key_id`.
    pub fn signed_with(
        &self,
        origin: &str,
        key_id: &str,
        name: &str,
        path: &str,
        activity: &Value,
        at: chrono::DateTime<chrono::Utc>,
    ) -> Request<Body> {
        let body = activity.to_string().into_bytes();
        let url = url::Url::parse(&format!("{origin}{path}")).unwrap();
        let headers = signatures::sign_request(
            &self.key(name),
            key_id,
            &Method::POST,
            &url,
            Some(&body),
            "application/activity+json",
            at,
        )
        .unwrap();
        let mut request = Request::post(path).header("content-type", "application/activity+json");
        for (name, value) in headers {
            request = request.header(name, value);
        }
        request.body(Body::from(body)).unwrap()
    }

    /// The last activity of that type the server received.
    pub fn last_of(&self, kind: &str) -> Value {
        self.activities().into_iter().rev().find(|activity| activity["type"] == kind).expect("received")
    }

    /// The poll of `note` as Misskey 2026.12.0 has it after what it received, seen with `tools/dev/fediverse.sh walk
    /// misskey polls`: it takes every `Update` (202) and drops the one of a poll it does not have; a `Create` that comes
    /// later is taken as it says.
    pub fn kept_poll(&self, note: Uuid) -> Option<Value> {
        let id = format!("{HERE}/ap/notes/{note}");
        let about = self.activities().into_iter().filter(|activity| activity["object"]["id"] == id.as_str());
        about.fold(None, |kept, activity| match (activity["type"].as_str(), &kept) {
            (Some("Create"), None) | (Some("Update"), Some(_)) => Some(activity["object"].clone()),
            _ => kept,
        })
    }

    /// `name` accepts a Follow it received.
    pub fn accept(&self, name: &str, follow: &Value) -> Value {
        json!({
            "@context": "https://www.w3.org/ns/activitystreams",
            "id": format!("{}/accepts/{}", self.actor(name), Uuid::now_v7()),
            "type": "Accept",
            "actor": self.actor(name),
            "object": follow,
        })
    }

    /// A public post of `name`'s (`content` is its HTML).
    pub fn note(&self, name: &str, content: &str) -> Value {
        json!({
            "id": format!("{}/statuses/{}", self.actor(name), Uuid::now_v7()),
            "type": "Note",
            "attributedTo": self.actor(name),
            "content": content,
            "published": "2026-11-28T10:00:00Z",
            "url": format!("{}/@{name}/1", self.state.base),
            "to": ["https://www.w3.org/ns/activitystreams#Public"],
            "cc": [format!("{}/followers", self.actor(name))],
        })
    }

    /// `kind` (`Create`, `Update`, `Delete`…) of `object` by `name`.
    pub fn activity(&self, name: &str, kind: &str, object: &Value) -> Value {
        json!({
            "@context": "https://www.w3.org/ns/activitystreams",
            "id": format!("{}/activities/{}", self.actor(name), Uuid::now_v7()),
            "type": kind,
            "actor": self.actor(name),
            "object": object,
        })
    }

    pub fn follow(&self, name: &str, target: &str) -> Value {
        json!({
            "@context": "https://www.w3.org/ns/activitystreams",
            "id": format!("{}/follows/{}", self.actor(name), Uuid::now_v7()),
            "type": "Follow",
            "actor": self.actor(name),
            "object": target,
        })
    }
}

async fn remote_actor(State(state): State<Arc<RemoteState>>, Path(name): Path<String>) -> impl IntoResponse {
    let remote = Remote { state: state.clone() };
    state.asked.lock().unwrap().push(name.clone());
    if state.busy.lock().unwrap().contains(&name) {
        return StatusCode::SERVICE_UNAVAILABLE.into_response();
    }
    if state.gone.lock().unwrap().contains(&name) {
        return StatusCode::GONE.into_response();
    }
    let key = if state.impostors.lock().unwrap().contains(&name) {
        Arc::new(SigningKey::generate().unwrap())
    } else {
        remote.key(&name)
    };
    let document = actor_document(&remote, &name, &key);
    ([("content-type", "application/activity+json")], document.to_string()).into_response()
}

fn actor_document(remote: &Remote, name: &str, key: &SigningKey) -> Value {
    let actor = remote.actor(name);
    let (username, display_name) = remote
        .state
        .names
        .lock()
        .unwrap()
        .get(name)
        .cloned()
        .unwrap_or_else(|| (json!(name), json!(format!("{name} (remote)"))));
    let alias = remote.state.aliases.lock().unwrap().get(name).cloned();
    let mut document = json!({
        "@context": ["https://www.w3.org/ns/activitystreams", "https://w3id.org/security/v1"],
        "alsoKnownAs": alias.into_iter().collect::<Vec<_>>(),
        "id": actor,
        "type": "Person",
        "preferredUsername": username,
        "name": display_name,
        "inbox": format!("{actor}/inbox"),
        "endpoints": { "sharedInbox": format!("{}/inbox", remote.state.base) },
        "url": format!("{}/@{name}", remote.state.base),
        "icon": { "type": "Image", "mediaType": "image/png", "url": format!("{}/avatars/{name}.png", remote.state.base) },
        "summary": "<p>Hello from <a href=\"https://example.org/\">elsewhere</a><script>alert(1)</script></p>",
        "image": { "type": "Image", "mediaType": "image/jpeg", "url": format!("{}/headers/{name}.jpg", remote.state.base) },
        "attachment": [
            { "type": "PropertyValue", "name": "好きなもの", "value": "<a href=\"https://example.org/cats\">猫</a> :wave:" },
            { "type": "PropertyValue", "name": "", "value": "名前のない項目" },
            { "type": "Note", "content": "not a field" },
        ],
        "tag": [
            { "type": "Emoji", "name": ":wave:", "icon": { "type": "Image", "url": format!("{}/emoji/wave.png", remote.state.base) } },
            { "type": "Emoji", "name": ":bad name:", "icon": { "type": "Image", "url": format!("{}/emoji/bad.png", remote.state.base) } },
        ],
        "publicKey": { "id": remote.key_id(name), "owner": actor, "publicKeyPem": key.public_key_pem().unwrap() },
    });
    if let Some(path) = remote.state.sharing.lock().unwrap().get(name) {
        document["endpoints"]["sharedInbox"] = json!(format!("{}{path}", remote.state.base));
    }
    if remote.state.apart.load(Ordering::Relaxed) {
        document.as_object_mut().unwrap().remove("endpoints");
    }
    if let Some((property, actor)) = remote.state.successors.lock().unwrap().get(name) {
        document[*property] = json!(actor);
    }
    if remote.state.suspended.lock().unwrap().iter().any(|suspended| suspended == name) {
        document["suspended"] = json!(true);
        document["name"] = json!(username);
        document["summary"] = json!("");
        for shown in ["icon", "image", "attachment", "tag", "alsoKnownAs", "movedTo"] {
            document.as_object_mut().unwrap().remove(shown);
        }
    }
    document
}

#[derive(serde::Deserialize)]
struct Finger {
    resource: String,
}

async fn remote_webfinger(
    State(state): State<Arc<RemoteState>>,
    axum::extract::Query(finger): axum::extract::Query<Finger>,
) -> impl IntoResponse {
    let remote = Remote { state: state.clone() };
    let host = remote.host();
    let Some(name) = finger.resource.strip_prefix("acct:").and_then(|acct| acct.strip_suffix(&format!("@{host}")))
    else {
        return StatusCode::NOT_FOUND.into_response();
    };
    if name == "nobody" {
        return StatusCode::NOT_FOUND.into_response();
    }
    (
        [("content-type", "application/jrd+json")],
        json!({
            "subject": finger.resource,
            "links": [{ "rel": "self", "type": "application/activity+json", "href": remote.actor(name) }],
        })
        .to_string(),
    )
        .into_response()
}

async fn remote_inbox(
    State(state): State<Arc<RemoteState>>,
    Path(name): Path<String>,
    headers: HeaderMap,
    body: Bytes,
) -> StatusCode {
    if state.refusing.lock().unwrap().contains(&name) {
        return StatusCode::FORBIDDEN;
    }
    Remote { state }.take(Received { path: format!("/users/{name}/inbox"), headers, body }).await
}

async fn remote_inbox_shared(State(state): State<Arc<RemoteState>>, headers: HeaderMap, body: Bytes) -> StatusCode {
    Remote { state }.take(Received { path: "/inbox".into(), headers, body }).await
}

async fn remote_inbox_of_site(
    State(state): State<Arc<RemoteState>>,
    Path(site): Path<String>,
    headers: HeaderMap,
    body: Bytes,
) -> StatusCode {
    Remote { state }.take(Received { path: format!("/sites/{site}/inbox"), headers, body }).await
}

/// `name` follows `user`, accepted and told so.
pub async fn follower(ctx: &Ctx, user: &TestUser, remote: &Remote, name: &str) {
    let follow = remote.follow(name, &ctx.actor_url(user).await);
    assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", &follow)).await.status, 202);
    assert_eq!(ctx.deliver_all(user).await, ["accept"]);
}

/// `name` tells the app how its account reads now.
pub async fn tell(ctx: &Ctx, remote: &Remote, name: &str) {
    let update = remote.activity(name, "Update", &remote.document(name));
    assert_eq!(ctx.send(remote.signed(name, "/ap/inbox", &update)).await.status, 202);
}

/// A public post of `user`'s; what was sent for it.
pub async fn published(ctx: &Ctx, user: &TestUser) -> (Uuid, Vec<String>) {
    let note = ctx.post(user, "おしらせ", "VISIBILITY_PUBLIC").await;
    ctx.fed.note_posted(note, user.id).await.unwrap();
    (note, ctx.deliver_all(user).await)
}

/// An edit of `note` by `user`; what was sent for it.
pub async fn edited(ctx: &Ctx, user: &TestUser, note: Uuid) -> Vec<String> {
    ctx.notes("EditNote", user, json!({ "noteId": note, "text": "直した" })).await;
    ctx.fed.note_edited(note, user.id, Some(1)).await.unwrap();
    ctx.deliver_all(user).await
}

/// `user` deletes `note`; what was sent for it.
pub async fn deleted(ctx: &Ctx, user: &TestUser, note: Uuid) -> Vec<String> {
    ctx.notes("DeleteNote", user, json!({ "noteId": note })).await;
    ctx.fed.note_deleted(note, user.id).await.unwrap();
    ctx.deliver_all(user).await
}

/// The app tells servers apart by host, so no two fake servers of a run may share one (#801):
/// their addresses differ, not just their ports (a port is handed out again once freed).
#[cfg(target_os = "linux")]
#[tokio::test]
async fn every_remote_has_a_host_of_its_own() {
    let address = |remote: &Remote| remote.host().rsplit_once(':').unwrap().0.to_owned();
    let (first, second) = (Remote::start().await, Remote::start().await);
    assert_ne!(address(&first), address(&second));
}

/// The author changed something about the note itself just now.
pub fn changed() -> Opening {
    Opening::Changed { at: chrono::Utc::now() }
}
