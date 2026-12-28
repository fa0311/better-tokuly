//! Audiences from the social graph: followers, close friends, circles,
//! direct notes, locked accounts, renote rules and the following timeline.
use crate::common;

use common::*;
use tokuly_proto::{
    common::{SubjectType, Visibility},
    identity::{GetProfileRequest, GetProfileResponse, get_profile_request::By},
    notes::*,
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// Everything a viewer can find out about `author`'s notes without knowing
/// any note ID: profile tabs, the note count, the global timeline, a
/// hashtag, completion and search. Note IDs are replaced by their texts.
async fn what_one_learns(ctx: &Ctx, viewer: Option<&TestUser>, author: &TestUser, tag: &str) -> serde_json::Value {
    let mut tabs = Vec::new();
    for filter in [
        UserTimelineFilter::USER_TIMELINE_FILTER_NOTES,
        UserTimelineFilter::USER_TIMELINE_FILTER_WITH_REPLIES,
        UserTimelineFilter::USER_TIMELINE_FILTER_MEDIA,
        UserTimelineFilter::USER_TIMELINE_FILTER_LIKES,
    ] {
        let request = GetUserTimelineRequest {
            user_id: author.id.to_string(),
            filter: filter.into(),
            page: page(100, ""),
            ..Default::default()
        };
        let response: GetUserTimelineResponse = ctx.note("GetUserTimeline", viewer, &request).await.unwrap();
        tabs.push(texts(&response.entries).join("|"));
        tabs.push(note_texts(&response.pinned_notes).join("|"));
    }
    let profile: GetProfileResponse = ctx
        .app
        .call(
            "tokuly.identity.v1.ProfileService/GetProfile",
            viewer,
            &GetProfileRequest { by: Some(By::UserId(author.id.to_string())), ..Default::default() },
        )
        .await
        .unwrap();
    let global: GetGlobalTimelineResponse = ctx
        .note("GetGlobalTimeline", viewer, &GetGlobalTimelineRequest { page: page(100, ""), ..Default::default() })
        .await
        .unwrap();
    let in_global: Vec<String> = global
        .entries
        .iter()
        .filter(|entry| entry.note.author.id == author.id.to_string())
        .map(|entry| entry.note.text.clone())
        .collect();
    let hashtag: GetHashtagTimelineResponse = ctx
        .note(
            "GetHashtagTimeline",
            viewer,
            &GetHashtagTimelineRequest { tag: tag.to_owned(), page: page(100, ""), ..Default::default() },
        )
        .await
        .unwrap();
    let completed: SearchHashtagsResponse = ctx
        .note("SearchHashtags", viewer, &SearchHashtagsRequest { prefix: tag.to_owned(), ..Default::default() })
        .await
        .unwrap();
    serde_json::json!({
        "tabs": tabs,
        "note_count": profile.profile.stats.note_count,
        "global": in_global,
        "hashtag": [hashtag.hashtag.note_count.to_string(), texts(&hashtag.entries).join("|")],
        "completion": completed.hashtags.iter().map(|tag| tag.note_count).collect::<Vec<_>>(),
    })
}

async fn hashtag_count(ctx: &Ctx, tag: &str) -> i64 {
    sqlx::query_scalar("SELECT note_count FROM hashtags WHERE tag = $1")
        .bind(tag)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// The search document of every note of `author` that is in the index.
async fn indexed_notes(ctx: &Ctx, author: &TestUser) -> Vec<Uuid> {
    let ids: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM notes WHERE author_id = $1 ORDER BY id")
        .bind(author.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    let mut indexed = Vec::new();
    for note_id in ids {
        if ctx.is_indexed("note", note_id).await {
            indexed.push(note_id);
        }
    }
    indexed
}

#[tokio::test]
async fn a_stranger_learns_nothing_from_a_locked_accounts_notes() {
    let ctx = start().await;
    let stranger = ctx.member("stranger").await;
    let tag = unique("locked");
    // Two worlds that differ only in what a locked account posted publicly.
    let (posted, silent) = (ctx.member("posted").await, ctx.member("silent").await);
    let follower = ctx.member("follower").await;
    for world in [&posted, &silent] {
        ctx.follow(&follower, world).await;
        ctx.set_locked(world, true).await;
    }
    let note = ctx.post(&posted, &format!("鍵アカの日記 #{tag}")).await;
    ctx.reply(&posted, &note, &format!("つづき #{tag}")).await;
    let picture = ctx.note_image(&posted).await;
    ctx.post_with(&posted, "写真", |request| request.asset_ids = vec![picture]).await;
    assert_eq!(note.visibility, buffa::EnumValue::from(Visibility::VISIBILITY_PUBLIC), "still shared publicly");
    let _: PinNoteResponse = ctx
        .note("PinNote", Some(&posted), &PinNoteRequest { note_id: note.id.clone(), ..Default::default() })
        .await
        .unwrap();
    let _: LikeNoteResponse = ctx
        .note("LikeNote", Some(&posted), &LikeNoteRequest { note_id: note.id.clone(), ..Default::default() })
        .await
        .unwrap();

    for viewer in [Some(&stranger), None] {
        let seen = what_one_learns(&ctx, viewer, &posted, &tag).await;
        let other = what_one_learns(&ctx, viewer, &silent, &tag).await;
        assert_eq!(seen, other, "the two worlds look the same from outside");
        assert_eq!(seen["note_count"], 0);
    }
    for viewer in [Some(&stranger), None] {
        assert_eq!(ctx.get_note(viewer, &note.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    }
    assert!(indexed_notes(&ctx, &posted).await.is_empty(), "nothing in search");
    let reason = ctx
        .note_reason("LikeNote", Some(&stranger), &LikeNoteRequest { note_id: note.id.clone(), ..Default::default() })
        .await;
    assert_eq!(reason, "NOTE_NOT_FOUND");

    // The follower sees everything, but cannot pass it on to the public.
    let seen = what_one_learns(&ctx, Some(&follower), &posted, &tag).await;
    assert_eq!(seen["note_count"], 2);
    assert_eq!(seen["global"], serde_json::json!([]), "the global timeline is for notes everyone may see");
    let shown = ctx.get_note(Some(&follower), &note.id).await.unwrap();
    assert!(!shown.viewer.can_renote && !shown.viewer.can_quote);
    let renote = RenoteNoteRequest { note_id: note.id.clone(), ..Default::default() };
    assert_eq!(ctx.note_reason("RenoteNote", Some(&follower), &renote).await, "NOTE_NOT_RENOTABLE");
    assert_eq!(ctx.post_reason(&follower, "quote", |r| r.quote_of_id = note.id.clone()).await, "NOTE_NOT_PUBLIC");
    // The author may renote their own note to their own audience.
    let own = ctx.get_note(Some(&posted), &note.id).await.unwrap();
    assert!(own.viewer.can_renote);
    ctx.renote(&posted, &note).await;
    assert_eq!(ctx.get_note(Some(&stranger), &note.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
}

#[tokio::test]
async fn locking_applies_at_once_and_unlocking_lists_the_notes_again() {
    let ctx = start().await;
    let (author, follower, stranger) =
        (ctx.member("author").await, ctx.member("follower").await, ctx.member("stranger").await);
    ctx.follow(&follower, &author).await;
    let tag = unique("lock");
    let note = ctx.post(&author, &format!("public for now #{tag}")).await;
    let note_id = id(&note.id);
    assert!(ctx.get_note(Some(&stranger), &note.id).await.is_ok());
    assert!(ctx.is_indexed("note", note_id).await);
    assert_eq!(hashtag_count(&ctx, &tag).await, 1);

    // Locked: hidden from strangers before this domain even heard of it.
    ctx.set_locked(&author, true).await;
    assert_eq!(ctx.get_note(Some(&stranger), &note.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    assert_eq!(ctx.get_note(None, &note.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    let global = |viewer: Option<TestUser>| {
        let ctx = &ctx;
        async move {
            let response: GetGlobalTimelineResponse = ctx
                .note(
                    "GetGlobalTimeline",
                    viewer.as_ref(),
                    &GetGlobalTimelineRequest { page: page(100, ""), ..Default::default() },
                )
                .await
                .unwrap();
            texts(&response.entries).iter().map(|text| text.to_string()).collect::<Vec<_>>()
        }
    };
    assert!(!global(Some(stranger.clone())).await.contains(&note.text));
    assert!(ctx.get_note(Some(&follower), &note.id).await.is_ok(), "followers still see it");

    // The event arrives (twice): out of search and the hashtag counts.
    ctx.deliver_lock_change(&author).await;
    ctx.deliver_lock_change(&author).await;
    assert!(!ctx.is_indexed("note", note_id).await);
    assert_eq!(hashtag_count(&ctx, &tag).await, 0);
    let changes = ctx.app.events_by("notes.note.visibility_changed", author.id).await;
    assert_eq!(changes.len(), 1, "one change per note, however often the event arrives");
    assert_eq!(changes[0].data["visibility"], 6, "in effect: followers");
    assert_eq!(changes[0].data["visible_to"], serde_json::json!([]), "nobody was told about it");

    // Unlocked: back for everyone.
    ctx.set_locked(&author, false).await;
    ctx.deliver_lock_change(&author).await;
    assert!(ctx.get_note(Some(&stranger), &note.id).await.is_ok());
    assert!(ctx.is_indexed("note", note_id).await);
    assert_eq!(hashtag_count(&ctx, &tag).await, 1);
    assert!(global(None).await.contains(&note.text));
    let changes = ctx.app.events_by("notes.note.visibility_changed", author.id).await;
    assert_eq!(changes.len(), 2);
    assert_eq!(changes[1].data["visibility"], 1);
    assert!(changes[1].data["visible_to"].is_null());
    // Asked for public again before a later unlock was heard of: it was public all along.
    ctx.set_locked(&author, true).await;
    ctx.deliver_lock_change(&author).await;
    ctx.set_locked(&author, false).await;
    let public = SetNoteVisibilityRequest {
        note_id: note.id.clone(),
        visibility: Visibility::VISIBILITY_PUBLIC.into(),
        ..Default::default()
    };
    let _: SetNoteVisibilityResponse = ctx.note("SetNoteVisibility", Some(&author), &public).await.unwrap();
    let changes = ctx.app.events_by("notes.note.visibility_changed", author.id).await;
    assert_eq!(changes.len(), 4);
    assert!(changes.iter().all(|change| change.data["by_lock"] == true), "nobody touched the note");
}

/// Suspends `user`'s account or ends that, and tells the notes domain unless `missed`.
async fn suspend(ctx: &Ctx, user: &TestUser, suspended: bool, missed: bool) {
    sqlx::query("UPDATE users SET banned_at = CASE WHEN $2 THEN now() END WHERE id = $1")
        .bind(user.id)
        .bind(suspended)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    if missed {
        return;
    }
    let event = tokuly_core::events::Event {
        id: uuid::Uuid::now_v7(),
        topic: if suspended { "identity.user.banned" } else { "identity.user.unbanned" }.into(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": user.id }),
    };
    // Twice, as events may arrive.
    ctx.notes.handle_event(event.clone()).await.unwrap();
    ctx.notes.handle_event(event).await.unwrap();
}

#[tokio::test]
async fn a_suspended_accounts_notes_are_in_no_count_until_it_is_back() {
    let ctx = start().await;
    let author = ctx.member("author").await;
    let tag = unique("suspended");
    let note = ctx.post(&author, &format!("いる #{tag}")).await;
    ctx.post_with(&author, &format!("自分だけ #{tag}"), |request| {
        request.visibility = Visibility::VISIBILITY_PRIVATE.into()
    })
    .await;
    let told = async || ctx.app.events_by("notes.note.visibility_changed", author.id).await.len();
    let state = async || (hashtag_count(&ctx, &tag).await, ctx.is_indexed("note", id(&note.id)).await);

    // Heard of, or missed and found by the job.
    for missed in [false, true] {
        for (suspended, expected) in [(true, (0, false)), (false, (1, true))] {
            suspend(&ctx, &author, suspended, missed).await;
            if missed {
                ctx.notes.sync_standings().await.unwrap();
            }
            assert_eq!(state().await, expected, "suspended: {suspended}, missed: {missed}");
        }
    }
    assert_eq!(told().await, 0, "every domain hides the account by itself");

    // The end was missed, and the suspension is heard of again after it.
    suspend(&ctx, &author, true, false).await;
    suspend(&ctx, &author, false, true).await;
    let late = serde_json::json!({ "user_id": author.id });
    deliver(&ctx, "identity.user.banned", &late).await;
    assert_eq!(state().await, (1, true), "a late event reads how it is now");

    // Posted while suspended, as a scheduled note is: counted when the account is back.
    suspend(&ctx, &author, true, false).await;
    ctx.notes.post_note(author.id, &format!("予約 #{tag}")).await.unwrap();
    assert_eq!(state().await, (0, false));
    suspend(&ctx, &author, false, false).await;
    assert_eq!(state().await, (2, true));

    // Locked while suspended: that counts, and is told, when the account is back.
    suspend(&ctx, &author, true, false).await;
    ctx.set_locked(&author, true).await;
    ctx.deliver_lock_change(&author).await;
    assert_eq!((state().await, told().await), ((0, false), 0));
    suspend(&ctx, &author, false, false).await;
    assert_eq!((state().await, told().await), ((0, false), 2));
    ctx.set_locked(&author, false).await;
    ctx.deliver_lock_change(&author).await;
    assert_eq!((state().await, told().await), ((2, true), 4));

    // The first note of an account this domain has not heard of.
    let newcomer = ctx.member("newcomer").await;
    suspend(&ctx, &newcomer, true, false).await;
    ctx.notes.post_note(newcomer.id, &format!("はじめて #{tag}")).await.unwrap();
    assert_eq!(hashtag_count(&ctx, &tag).await, 2);
}

/// The backend that waits for a lock of `holder`, once there is one.
async fn waiter_of(ctx: &Ctx, holder: i32) -> i32 {
    for _ in 0..1000 {
        let waiting: Option<i32> = sqlx::query_scalar(
            "SELECT pid FROM pg_stat_activity
             WHERE wait_event_type = 'Lock' AND datname = current_database() AND $1 = ANY(pg_blocking_pids(pid))",
        )
        .bind(holder)
        .fetch_optional(&ctx.app.core.db)
        .await
        .unwrap();
        if let Some(waiter) = waiting {
            return waiter;
        }
        tokio::time::sleep(std::time::Duration::from_millis(20)).await;
    }
    panic!("nobody waits");
}

/// Holds the row `what` names until this is dropped or rolled back. The second value is the backend that holds it.
async fn hold(ctx: &Ctx, what: &str, key: &str) -> (sqlx::Transaction<'static, sqlx::Postgres>, i32) {
    let mut held = ctx.app.core.db.begin().await.unwrap();
    let sql = format!("SELECT pg_backend_pid() FROM {what} FOR UPDATE");
    let holder = sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(key).fetch_one(&mut *held).await.unwrap();
    (held, holder)
}

/// An account with 901 public notes of one hashtag: several batches of a re-listing pass. All but one are old, so
/// that other tests' global timeline does not begin with them.
struct Prolific {
    ctx: Ctx,
    author: TestUser,
    tag: String,
}

impl Prolific {
    async fn start(locked: bool) -> Self {
        let ctx = start().await;
        let author = ctx.member("author").await;
        let tag = unique("prolific");
        ctx.set_locked(&author, locked).await;
        ctx.post(&author, &format!("たくさん #{tag}")).await;
        sqlx::query(
            "WITH more AS (
                 INSERT INTO notes (id, author_id, text, visibility, listed, author_locked, hashtags)
                 SELECT uuidv7(interval '-1 year'), author_id, text, visibility, listed, author_locked, hashtags
                 FROM notes, generate_series(1, 900) WHERE author_id = $1 RETURNING id, listed
             ), linked AS (
                 INSERT INTO note_hashtags (hashtag_id, note_id) SELECT h.id, more.id FROM hashtags h, more WHERE h.tag = $2
             )
             UPDATE hashtags SET note_count = note_count + (SELECT count(*) FROM more WHERE listed) WHERE tag = $2",
        )
        .bind(author.id)
        .bind(&tag)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
        Self { ctx, author, tag }
    }

    async fn listed(&self) -> i64 {
        sqlx::query_scalar("SELECT count(*) FROM notes WHERE author_id = $1 AND listed")
            .bind(self.author.id)
            .fetch_one(&self.ctx.app.core.db)
            .await
            .unwrap()
    }

    /// Holds a note of the third batch: a pass does two and waits there, until this is dropped or rolled back.
    /// The second value is the backend that holds it.
    async fn hold_third_batch(&self) -> (sqlx::Transaction<'static, sqlx::Postgres>, i32) {
        let mut held = self.ctx.app.core.db.begin().await.unwrap();
        let holder = sqlx::query_scalar(
            "SELECT pg_backend_pid() FROM notes
             WHERE id = (SELECT id FROM notes WHERE author_id = $1 ORDER BY id OFFSET 450 LIMIT 1) FOR UPDATE",
        )
        .bind(self.author.id)
        .fetch_one(&mut *held)
        .await
        .unwrap();
        (held, holder)
    }

    /// Runs a pass, and when it has done two batches and is within the third `change` and a second pass, which
    /// waits for the first one's batch.
    async fn interrupted_by(&self, change: impl AsyncFnOnce()) {
        let before = self.listed().await;
        let (held, holder) = self.hold_third_batch().await;
        let second = async {
            let first = waiter_of(&self.ctx, holder).await;
            assert_eq!((self.listed().await - before).abs(), 400, "the change comes within the third batch");
            change().await;
            let release = async {
                waiter_of(&self.ctx, first).await;
                held.rollback().await.unwrap();
            };
            tokio::join!(self.ctx.notes.sync_author(self.author.id), release).0.unwrap();
        };
        let both = async { tokio::join!(self.ctx.notes.sync_author(self.author.id), second) };
        let (first, ()) =
            tokio::time::timeout(std::time::Duration::from_secs(60), both).await.expect("both passes end");
        first.unwrap();
    }

    /// The marks, the stored count of the hashtag and a fresh count of it are all `expected`, and the
    /// author is known as in line, with the lock on each note as it is on the account.
    async fn assert_listed(&self, expected: i64, locked: bool) {
        let fresh: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM note_hashtags nh JOIN hashtags h ON h.id = nh.hashtag_id JOIN notes n ON n.id = nh.note_id
             WHERE h.tag = $1 AND n.listed",
        )
        .bind(&self.tag)
        .fetch_one(&self.ctx.app.core.db)
        .await
        .unwrap();
        let stored = hashtag_count(&self.ctx, &self.tag).await;
        assert_eq!((self.listed().await, stored, fresh), (expected, expected, expected));
        let (settled, wrong): (bool, i64) = sqlx::query_as(
            "SELECT settled, (SELECT count(*) FROM notes WHERE author_id = $1 AND author_locked <> $2)
             FROM note_authors WHERE user_id = $1",
        )
        .bind(self.author.id)
        .bind(locked)
        .fetch_one(&self.ctx.app.core.db)
        .await
        .unwrap();
        assert_eq!((settled, wrong), (true, 0));
    }
}

#[tokio::test]
async fn of_a_lock_and_an_unlock_at_once_the_last_holds() {
    for locked in [false, true] {
        let many = Prolific::start(!locked).await;
        many.ctx.set_locked(&many.author, locked).await;
        many.interrupted_by(async || many.ctx.set_locked(&many.author, !locked).await).await;
        many.assert_listed(if locked { 901 } else { 0 }, !locked).await;
    }
}

#[tokio::test]
async fn a_suspension_between_a_lock_and_an_unlock_leaves_the_last_state() {
    // Suspended between two batches of an unlock.
    let many = Prolific::start(true).await;
    let (ctx, author) = (&many.ctx, &many.author);
    ctx.set_locked(author, false).await;
    many.interrupted_by(async || suspend(ctx, author, true, true).await).await;
    assert_eq!((many.listed().await, hashtag_count(ctx, &many.tag).await), (0, 0));

    // Its end, and a lock while the notes are being listed again.
    suspend(ctx, author, false, true).await;
    many.interrupted_by(async || ctx.set_locked(author, true).await).await;
    many.assert_listed(0, true).await;

    // Unlocked and suspended, then back: three passes at once.
    ctx.set_locked(author, false).await;
    suspend(ctx, author, true, true).await;
    suspend(ctx, author, false, true).await;
    let passes = futures::future::join_all((0..3).map(|_| ctx.notes.sync_author(author.id))).await;
    assert!(passes.iter().all(Result::is_ok));
    many.assert_listed(901, false).await;
}

#[tokio::test]
async fn the_hourly_job_finds_a_missed_lock_and_a_pass_that_broke_off() {
    // Locked, unlocked: the events never arrived.
    let many = Prolific::start(false).await;
    let (ctx, author) = (&many.ctx, &many.author);
    for (locked, listed) in [(true, 0), (false, 901)] {
        ctx.set_locked(author, locked).await;
        ctx.notes.sync_standings().await.unwrap();
        many.assert_listed(listed, locked).await;
    }

    // An unlock that broke off after two batches, and a lock again that was missed: what this domain
    // stored of the account is right, its notes are not.
    ctx.set_locked(author, true).await;
    ctx.notes.sync_author(author.id).await.unwrap();
    ctx.set_locked(author, false).await;
    let (held, holder) = many.hold_third_batch().await;
    tokio::select! {
        _ = ctx.notes.sync_author(author.id) => panic!("the pass ended before it could break off"),
        _ = waiter_of(ctx, holder) => {}
    }
    ctx.set_locked(author, true).await;
    assert_eq!(many.listed().await, 400);
    held.rollback().await.unwrap();
    ctx.notes.sync_standings().await.unwrap();
    many.assert_listed(0, true).await;
}

/// Deleting a note takes it and the note it answers; a pass takes both the other way round.
#[tokio::test]
async fn an_answer_to_oneself_is_deleted_while_a_pass_goes_over_both() {
    let ctx = start().await;
    let (author, other) = (ctx.member("author").await, ctx.member("other").await);
    let tag = unique("thread");
    let quoted = ctx.post(&other, "まえから").await;
    let first = ctx.post(&author, &format!("はじめ #{tag}")).await;
    let answer = ctx
        .post_with(&author, &format!("つづき #{tag}"), |request| {
            request.reply_to_id = first.id.clone();
            request.quote_of_id = quoted.id.clone();
        })
        .await;
    ctx.set_locked(&author, true).await;

    // The deletion has its note and waits for the one it quotes, before it comes to the one it answers.
    let (held, holder) = hold(&ctx, "notes WHERE id = $1::uuid", &quoted.id).await;
    let request = DeleteNoteRequest { note_id: answer.id.clone(), ..Default::default() };
    let deletion = ctx.note::<_, DeleteNoteResponse>("DeleteNote", Some(&author), &request);
    let pass = async {
        let deleting = waiter_of(&ctx, holder).await;
        let release = async {
            waiter_of(&ctx, deleting).await;
            held.rollback().await.unwrap();
        };
        tokio::join!(ctx.notes.sync_author(author.id), release).0
    };
    let (deleted, passed) = tokio::join!(deletion, pass);
    deleted.expect("deleted");
    passed.expect("brought in line");
    assert_eq!(hashtag_count(&ctx, &tag).await, 0);
}

/// Posting an answer takes the note answered, then the hashtag; so does deleting one.
#[tokio::test]
async fn two_answers_with_one_hashtag_are_posted_and_deleted_at_once() {
    let ctx = start().await;
    let (asker, one, other) = (ctx.member("asker").await, ctx.member("one").await, ctx.member("other").await);
    let tag = unique("answers");
    let asked = ctx.post(&asker, "だれか？").await;
    let answer = ctx.reply(&one, &asked, &format!("はい #{tag}")).await;

    // The deletion waits for the hashtag, and the post for the deletion: the note answered comes first for both.
    let (held, holder) = hold(&ctx, "hashtags WHERE tag = $1", &tag).await;
    let request = DeleteNoteRequest { note_id: answer.id.clone(), ..Default::default() };
    let deletion = ctx.note::<_, DeleteNoteResponse>("DeleteNote", Some(&one), &request);
    let posting = async {
        let deleting = waiter_of(&ctx, holder).await;
        let text = format!("わたしも #{tag}");
        let release = async {
            waiter_of(&ctx, deleting).await;
            held.rollback().await.unwrap();
        };
        tokio::join!(ctx.reply(&other, &asked, &text), release).0
    };
    let (deleted, _) = tokio::join!(deletion, posting);
    deleted.expect("deleted");
    assert_eq!(hashtag_count(&ctx, &tag).await, 1);
    assert_eq!(ctx.get_note(None, &asked.id).await.unwrap().counters.reply_count, 1);
}

#[tokio::test]
async fn a_note_posted_before_a_lock_is_heard_of_is_not_listed_and_brings_the_others_in_line() {
    let ctx = start().await;
    let author = ctx.member("author").await;
    let tag = unique("behind");
    ctx.post(&author, &format!("まえ #{tag}")).await;
    ctx.set_locked(&author, true).await;
    ctx.post(&author, &format!("あと #{tag}")).await;
    assert_eq!(hashtag_count(&ctx, &tag).await, 0);
    assert_eq!(ctx.app.events_by("notes.note.visibility_changed", author.id).await.len(), 1, "only the earlier one");
}

#[tokio::test]
async fn a_note_taken_down_comes_back_listed_as_its_author_is_now() {
    let ctx = start().await;
    let author = ctx.member("author").await;
    let tag = unique("restored");
    // Suspended before the takedown and back before its reversal, and the other way round.
    for (at_takedown, at_reversal) in [(true, false), (false, true)] {
        let note = ctx.post(&author, &format!("戻る #{tag}")).await;
        suspend(&ctx, &author, at_takedown, false).await;
        let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_NOTE, &note.id).await;
        deliver(&ctx, "admin.content.removed", &takedown.removed).await;
        suspend(&ctx, &author, at_reversal, false).await;
        ctx.app.reverse_takedown(&takedown).await;
        deliver(&ctx, "admin.content.restored", &takedown.restored).await;
        assert_eq!(ctx.is_indexed("note", id(&note.id)).await, !at_reversal);
        assert_eq!(hashtag_count(&ctx, &tag).await, i64::from(!at_reversal));
        suspend(&ctx, &author, false, false).await;
        assert_eq!(hashtag_count(&ctx, &tag).await, 1);
        let request = DeleteNoteRequest { note_id: note.id.clone(), ..Default::default() };
        let _: DeleteNoteResponse = ctx.note("DeleteNote", Some(&author), &request).await.unwrap();
    }
}

async fn deliver(ctx: &Ctx, topic: &str, data: &serde_json::Value) {
    let event = tokuly_core::events::Event {
        id: uuid::Uuid::now_v7(),
        topic: topic.to_owned(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: data.clone(),
    };
    ctx.notes.handle_event(event).await.unwrap();
}

#[tokio::test]
async fn a_note_posted_while_the_copy_is_behind_is_never_listed() {
    let ctx = start().await;
    let (author, stranger) = (ctx.member("author").await, ctx.member("stranger").await);
    ctx.post(&author, "first, while open").await;
    // Locked, but the event never reaches this domain.
    ctx.set_locked(&author, true).await;
    let tag = unique("behind");
    let note = ctx.post(&author, &format!("after locking #{tag}")).await;
    assert!(!ctx.is_indexed("note", id(&note.id)).await);
    assert_eq!(ctx.get_note(Some(&stranger), &note.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    // Posting brought the copy up to date, so the earlier note went too.
    let listed: i64 = sqlx::query_scalar("SELECT count(*) FROM notes WHERE author_id = $1 AND listed")
        .bind(author.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(listed, 0);
}

#[tokio::test]
async fn followers_notes_reach_followers_and_friends_only() {
    let ctx = start().await;
    let (author, follower, friend, stranger) = (
        ctx.member("author").await,
        ctx.member("follower").await,
        ctx.member("friend").await,
        ctx.member("stranger").await,
    );
    ctx.follow(&follower, &author).await;
    ctx.befriend(&author, &friend).await;
    let tag = unique("fol");
    let note = ctx.post_visible_to(&author, &format!("for followers #{tag}"), Visibility::VISIBILITY_FOLLOWERS).await;
    assert_eq!(note.visibility, buffa::EnumValue::from(Visibility::VISIBILITY_FOLLOWERS));
    assert!(ctx.get_note(Some(&follower), &note.id).await.is_ok());
    assert!(ctx.get_note(Some(&friend), &note.id).await.is_ok(), "friends are in the followers audience");
    for viewer in [Some(&stranger), None] {
        assert_eq!(ctx.get_note(viewer, &note.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    }
    assert!(!ctx.is_indexed("note", id(&note.id)).await);
    // A reply to it stays among followers, and the author answered sees it.
    assert_eq!(ctx.post_reason(&stranger, "?", |r| r.reply_to_id = note.id.clone()).await, "NOTE_NOT_FOUND");
    let answer = ctx.reply(&follower, &note, "nice").await;
    assert_eq!(
        answer.visibility,
        buffa::EnumValue::from(Visibility::VISIBILITY_FOLLOWERS),
        "a public reply is narrowed"
    );
    assert!(ctx.get_note(Some(&author), &answer.id).await.is_ok());
    assert_eq!(ctx.get_note(Some(&stranger), &answer.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    // Feed: the friends see it there; strangers do not.
    let activity = ctx.activities_of(author.id, "note.posted").await;
    assert_eq!(activity.last().unwrap().data["audience"], "friends");

    // Narrowed to followers after the fact: everyone who may still see it is named.
    let open = ctx.post(&author, "open").await;
    let changed: SetNoteVisibilityResponse = ctx
        .note(
            "SetNoteVisibility",
            Some(&author),
            &SetNoteVisibilityRequest {
                note_id: open.id.clone(),
                visibility: Visibility::VISIBILITY_FOLLOWERS.into(),
                ..Default::default()
            },
        )
        .await
        .unwrap();
    assert_eq!(changed.note.visibility, buffa::EnumValue::from(Visibility::VISIBILITY_FOLLOWERS));
    let event = ctx.app.events_by("notes.note.visibility_changed", author.id).await.pop().unwrap();
    let mut expected = vec![follower.id, friend.id];
    expected.sort();
    assert_eq!(event.data["visible_to"], serde_json::json!(expected));
    assert_eq!(event.data["visibility"], 6);
    assert!(!ctx.is_indexed("note", id(&open.id)).await);
}

#[tokio::test]
async fn close_friends_and_circles_reach_their_members_only_and_circles_stay_unnamed() {
    let ctx = start().await;
    let (author, close, member, outsider) = (
        ctx.member("author").await,
        ctx.member("close").await,
        ctx.member("member").await,
        ctx.member("outsider").await,
    );
    for person in [&close, &member, &outsider] {
        ctx.follow(person, &author).await;
    }
    let close_friends = ctx.close_friends_circle(&author).await;
    ctx.add_to_circle(&author, &close_friends, &[&close]).await;
    let circle = ctx.circle(&author, "部活", &[&member]).await;

    let cf = ctx.post_visible_to(&author, "close friends", Visibility::VISIBILITY_CLOSE_FRIENDS).await;
    assert!(ctx.get_note(Some(&close), &cf.id).await.is_ok());
    for viewer in [&member, &outsider] {
        assert_eq!(ctx.get_note(Some(viewer), &cf.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    }
    let shown = ctx.get_note(Some(&close), &cf.id).await.unwrap();
    assert_eq!(
        shown.visibility,
        buffa::EnumValue::from(Visibility::VISIBILITY_CLOSE_FRIENDS),
        "close friends see the mark"
    );

    let in_circle = ctx
        .post_with(&author, "the club", |request| {
            request.visibility = Visibility::VISIBILITY_CIRCLE.into();
            request.circle_id = circle.clone();
        })
        .await;
    assert_eq!(in_circle.circle_id, circle, "the author sees which circle");
    let shown = ctx.get_note(Some(&member), &in_circle.id).await.unwrap();
    assert_eq!(
        shown.visibility,
        buffa::EnumValue::from(Visibility::VISIBILITY_FOLLOWERS),
        "members are never told about the circle"
    );
    assert!(shown.circle_id.is_empty());
    for viewer in [&close, &outsider] {
        assert_eq!(ctx.get_note(Some(viewer), &in_circle.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    }
    // Nobody but the author renotes these, and a reply to them goes back directly.
    assert!(!shown.viewer.can_renote);
    // A reply to it is limited as one to a followers note: nothing tells the
    // member it was anything else.
    let answer = ctx.reply(&member, &in_circle, "わかる").await;
    assert_eq!(answer.visibility, buffa::EnumValue::from(Visibility::VISIBILITY_FOLLOWERS));
    assert!(answer.direct_recipients.is_empty());
    assert!(ctx.get_note(Some(&author), &answer.id).await.is_ok(), "the author answered sees it");
    let close_answer = ctx.reply(&close, &cf, "ありがと").await;
    assert_eq!(close_answer.visibility, buffa::EnumValue::from(Visibility::VISIBILITY_PRIVATE));

    // A member who stops following is out at once.
    let unfollow = tokuly_proto::social::UnfollowRequest { user_id: author.id.to_string(), ..Default::default() };
    let _: tokuly_proto::social::UnfollowResponse =
        ctx.app.call("tokuly.social.v1.FollowService/Unfollow", Some(&member), &unfollow).await.unwrap();
    assert_eq!(ctx.get_note(Some(&member), &in_circle.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");

    // Someone else's circle cannot be named.
    let reason = ctx
        .post_reason(&outsider, "theirs", |request| {
            request.visibility = Visibility::VISIBILITY_CIRCLE.into();
            request.circle_id = circle.clone();
        })
        .await;
    assert_eq!(reason, "CIRCLE_NOT_FOUND");
}

#[tokio::test]
async fn direct_notes_reach_and_notify_the_people_they_name() {
    let ctx = start().await;
    let (author, bob, carol, eve) =
        (ctx.member("author").await, ctx.member("bob").await, ctx.member("carol").await, ctx.member("eve").await);
    let direct = |people: &[&TestUser]| {
        let ids: Vec<String> = people.iter().map(|person| person.id.to_string()).collect();
        move |request: &mut CreateNoteRequest| {
            request.visibility = Visibility::VISIBILITY_PRIVATE.into();
            request.direct_user_ids = ids;
        }
    };
    // By default people accept messages from friends only (direct_messages_from).
    let stranger = ctx.member("stranger").await;
    assert_eq!(ctx.post_reason(&author, "x", direct(&[&stranger])).await, "DIRECT_NOT_ALLOWED");
    ctx.befriend(&author, &bob).await;
    ctx.befriend(&author, &carol).await;
    let note = ctx.post_with(&author, "ひみつの相談", direct(&[&bob, &carol])).await;
    assert_eq!(note.direct_recipients.len(), 2);
    for person in [&bob, &carol] {
        assert!(ctx.get_note(Some(person), &note.id).await.is_ok());
        assert_eq!(ctx.notifications_for(person.id, "notes.direct").await.len(), 1);
        let mentions: GetMentionsTimelineResponse = ctx
            .note(
                "GetMentionsTimeline",
                Some(person),
                &GetMentionsTimelineRequest { page: page(10, ""), ..Default::default() },
            )
            .await
            .unwrap();
        assert_eq!(texts(&mentions.entries), vec!["ひみつの相談"]);
    }
    assert_eq!(ctx.get_note(Some(&eve), &note.id).await.unwrap_err().reason, "NOTE_NOT_FOUND");
    let reply = ctx.reply(&bob, &note, "了解").await;
    let mut recipients: Vec<String> = reply.direct_recipients.iter().map(|user| user.id.clone()).collect();
    recipients.sort();
    let mut expected = vec![author.id.to_string(), carol.id.to_string()];
    expected.sort();
    assert_eq!(recipients, expected, "a reply goes to the same people");

    // People who cannot be addressed are refused as one would be who does not exist.
    ctx.block(&eve, &author).await;
    assert_eq!(ctx.post_reason(&author, "x", direct(&[&eve])).await, "RECIPIENT_NOT_FOUND");
    let nobody = TestUser { id: Uuid::now_v7(), ..bob.clone() };
    assert_eq!(ctx.post_reason(&author, "x", direct(&[&nobody])).await, "RECIPIENT_NOT_FOUND");
    let reason = ctx
        .post_reason(&author, "x", |request| {
            request.visibility = Visibility::VISIBILITY_FRIENDS.into();
            request.direct_user_ids = vec![bob.id.to_string()];
        })
        .await;
    assert_eq!(reason, "INVALID_VISIBILITY");
}

#[tokio::test]
async fn the_following_timeline_shows_followed_accounts_and_leaves_out_muted_ones() {
    let ctx = start().await;
    let (me, followed, muted, friend) =
        (ctx.member("me").await, ctx.member("followed").await, ctx.member("muted").await, ctx.member("friend").await);
    ctx.follow(&me, &followed).await;
    ctx.follow(&me, &muted).await;
    ctx.befriend(&me, &friend).await;
    let mute = tokuly_proto::social::UpdateFollowPrefsRequest {
        user_id: muted.id.to_string(),
        muted: Some(true),
        ..Default::default()
    };
    let _: tokuly_proto::social::UpdateFollowPrefsResponse =
        ctx.app.call("tokuly.social.v1.FollowService/UpdateFollowPrefs", Some(&me), &mute).await.unwrap();
    ctx.post(&followed, "from someone I follow").await;
    ctx.post_visible_to(&followed, "for their followers", Visibility::VISIBILITY_FOLLOWERS).await;
    ctx.post(&muted, "muted").await;
    ctx.post(&friend, "from a friend").await;
    ctx.post(&me, "mine").await;
    let renoted = ctx.post(&friend, "renoted by someone I follow").await;
    ctx.renote(&followed, &renoted).await;

    let following: GetFollowingTimelineResponse = ctx
        .note(
            "GetFollowingTimeline",
            Some(&me),
            &GetFollowingTimelineRequest { page: page(20, ""), ..Default::default() },
        )
        .await
        .unwrap();
    assert_eq!(
        texts(&following.entries),
        vec!["renoted by someone I follow", "mine", "for their followers", "from someone I follow"]
    );
    let home: GetHomeTimelineResponse = ctx
        .note("GetHomeTimeline", Some(&me), &GetHomeTimelineRequest { page: page(20, ""), ..Default::default() })
        .await
        .unwrap();
    assert_eq!(texts(&home.entries), vec!["renoted by someone I follow", "mine", "from a friend"]);
    assert_eq!(
        ctx.note_reason("GetFollowingTimeline", None, &GetFollowingTimelineRequest::default()).await,
        "SIGN_IN_REQUIRED"
    );
}

#[tokio::test]
async fn posts_racing_a_lock_end_up_unlisted_and_the_pool_is_not_exhausted() {
    let ctx = start().await;
    let author = ctx.member("author").await;
    for index in 0..5 {
        ctx.post(&author, &format!("before {index}")).await;
    }
    ctx.set_locked(&author, true).await;
    // Many posts from one account at once, while the lock's event is handled twice.
    let posts = futures::future::join_all((0..12).map(|index| {
        let ctx = &ctx;
        let author = &author;
        async move {
            let request = CreateNoteRequest {
                text: format!("during {index}"),
                visibility: Visibility::VISIBILITY_PUBLIC.into(),
                ..Default::default()
            };
            ctx.note::<_, CreateNoteResponse>("CreateNote", Some(author), &request).await
        }
    }));
    let syncs = futures::future::join_all((0..3).map(|_| ctx.notes.sync_author(author.id)));
    let (posts, syncs) = tokio::join!(posts, syncs);
    assert!(posts.iter().all(Result::is_ok), "{:?}", posts.iter().find(|r| r.is_err()));
    assert!(syncs.iter().all(Result::is_ok));
    let listed: i64 = sqlx::query_scalar("SELECT count(*) FROM notes WHERE author_id = $1 AND listed")
        .bind(author.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(listed, 0, "nothing of a locked account is listed");
}

/// Migration 0719, on temporary tables of the same names, which come first in the search path.
#[tokio::test]
async fn what_two_passes_left_the_wrong_way_round_is_found_after_the_upgrade() {
    use sqlx::Connection as _;
    let ctx = start().await;
    let mut conn = sqlx::PgConnection::connect(&ctx.app.core.cfg.database_url).await.unwrap();
    // Authors: 1 open, 2 locked, 3 locked with a note still listed, 4 open with one left out, 5 suspended,
    // 6 locked and suspended.
    sqlx::raw_sql(
        "CREATE TEMP TABLE note_authors (user_id int, locked boolean, suspended boolean);
         INSERT INTO note_authors VALUES (1, false, false), (2, true, false), (3, true, false), (4, false, false), (5, false, true), (6, true, true);
         CREATE TEMP TABLE notes (author_id int, visibility int, listed boolean);
         INSERT INTO notes VALUES (1, 1, true), (1, 4, false), (2, 1, false), (2, 4, false), (3, 1, false), (3, 1, true),
                                  (4, 1, true), (4, 1, false), (5, 1, false), (6, 1, false);",
    )
    .execute(&mut conn)
    .await
    .unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0719_notes_author_settled.sql"))
        .execute(&mut conn)
        .await
        .unwrap();
    let unsettled: Vec<i32> = sqlx::query_scalar("SELECT user_id FROM note_authors WHERE NOT settled ORDER BY 1")
        .fetch_all(&mut conn)
        .await
        .unwrap();
    assert_eq!(unsettled, [3, 4]);
    // What other domains were told last: of 3's listed note that it is everyone's, of 4's other one that it is not.
    // The pass that brings the two in line changes it, and so tells them.
    let told_locked: Vec<(i32, i32, bool)> =
        sqlx::query_as("SELECT author_id, visibility, listed FROM notes WHERE author_locked ORDER BY 1, 2")
            .fetch_all(&mut conn)
            .await
            .unwrap();
    assert_eq!(told_locked, [(2, 1, false), (3, 1, false), (4, 1, false), (6, 1, false)]);
}
