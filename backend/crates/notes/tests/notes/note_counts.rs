//! The number of notes on a profile and in the outbox against the notes
//! themselves: whoever looks, and whatever happened to the notes meanwhile.
use crate::common;

use common::*;
use rand::{RngExt, SeedableRng, rngs::StdRng, seq::IndexedRandom};
use tokuly_core::{adults_only, events::Event};
use tokuly_notes::{
    counts,
    visibility::{CIRCLE, CLOSE_FRIENDS, FOLLOWERS, FRIENDS, PRIVATE, PUBLIC, Viewer, sees_note},
};
use tokuly_proto::{
    common::{SubjectType, Visibility},
    identity::{GetProfileRequest, GetProfileResponse, get_profile_request},
    notes::*,
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

/// The notes of `$7` that answer nothing and all of them, counted one by one: what the stored numbers must add up to.
async fn counted(ctx: &Ctx, viewer: &Viewer, author: Uuid) -> (i64, i64) {
    let of = async |replies: &str| -> i64 {
        let sql = format!("SELECT count(*) FROM notes n WHERE n.author_id = $7 {replies} AND {}", sees_note("n"));
        viewer.query_scalar(sql).bind(author).fetch_one(&ctx.app.core.db).await.unwrap()
    };
    (of("AND n.reply_to_id IS NULL").await, of("").await)
}

/// Everyone who looks is told what they may see. Returns the numbers, in the order of `people`, then a visitor's.
async fn assert_exact(ctx: &Ctx, authors: &[&TestUser], people: &[(&str, &TestUser)], when: &str) -> Vec<i64> {
    let core = &ctx.app.core;
    let mut told = Vec::new();
    for author in authors {
        for (name, who) in people.iter().map(|(name, who)| (*name, Some(who.id))).chain([("a visitor", None)]) {
            let viewer = Viewer::load(core, who).await.unwrap();
            let number = counts::seen_by(core, &viewer, author.id).await.unwrap();
            assert_eq!(number, counted(ctx, &viewer, author.id).await.0, "{when}: {name}");
            told.push(number);
        }
        let everyone = counted(ctx, &Viewer::anonymous(), author.id).await.1;
        assert_eq!(counts::for_everyone(core, author.id).await.unwrap(), everyone, "{when}: the outbox");
    }
    told
}

/// Notes of `authors` of every kind there can be, in no order.
async fn random_notes(ctx: &Ctx, rng: &mut StdRng, authors: &[(&TestUser, Uuid)], people: &[Uuid], many: usize) {
    for _ in 0..many {
        let (author, circle) = *authors.choose(rng).unwrap();
        let visibility = *[PUBLIC, FOLLOWERS, FRIENDS, CLOSE_FRIENDS, CIRCLE, PRIVATE].choose(rng).unwrap();
        let direct: Vec<Uuid> = match visibility == PRIVATE && rng.random_bool(0.7) {
            true => people.sample(rng, 2).copied().collect(),
            false => Vec::new(),
        };
        let answered = rng.random_bool(0.3).then(|| *people.choose(rng).unwrap());
        sqlx::query(
            "INSERT INTO notes (id, author_id, text, visibility, circle_id, direct_user_ids, listed, adults_only, reply_to_id, reply_to_author_id)
             VALUES ($1, $2, 'x', $3, $4, $5, $6, $7, $8, $9)",
        )
        .bind(Uuid::now_v7())
        .bind(author.id)
        .bind(visibility)
        .bind((visibility == CIRCLE).then_some(circle))
        .bind(direct)
        .bind(visibility == PUBLIC && rng.random_bool(0.8))
        .bind(rng.random_bool(0.3))
        .bind(answered.map(|_| Uuid::now_v7()))
        .bind(answered)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    }
}

struct Cast {
    author: TestUser,
    circle: Uuid,
    people: Vec<(&'static str, TestUser)>,
}

impl Cast {
    /// An author and one person of each relation to them, some of them minors.
    async fn new(ctx: &Ctx) -> Self {
        let author = ctx.member("author").await;
        let mut people = Vec::new();
        for (name, years) in [
            ("a friend", 30),
            ("a young friend", 15),
            ("a follower", 30),
            ("a young follower", 15),
            ("a mutual", 30),
            ("a close friend", 30),
            ("one of the circle", 30),
            ("a young one of the circle", 15),
            ("a stranger", 30),
            ("a young stranger", 15),
            ("somebody they blocked", 30),
            ("somebody who blocked them", 30),
        ] {
            let user = ctx.member(&name.replace(' ', "_")).await;
            ctx.app.aged(&user, Some(years)).await;
            people.push((name, user));
        }
        let of = |name: &str| &people.iter().find(|(is, _)| *is == name).unwrap().1;
        for friend in ["a friend", "a young friend", "a close friend", "one of the circle", "a young one of the circle"]
        {
            ctx.befriend(&author, of(friend)).await;
        }
        for follower in ["a follower", "a young follower", "a mutual"] {
            ctx.follow(of(follower), &author).await;
        }
        ctx.follow(&author, of("a mutual")).await;
        let close = ctx.close_friends_circle(&author).await;
        ctx.add_to_circle(&author, &close, &[of("a close friend")]).await;
        let circle = ctx.circle(&author, "circle", &[of("one of the circle"), of("a young one of the circle")]).await;
        ctx.block(&author, of("somebody they blocked")).await;
        ctx.block(of("somebody who blocked them"), &author).await;
        // A minor whose own notes a moderator may have marked.
        ctx.app.aged(&author, Some(15)).await;
        Self { circle: id(&circle), author, people }
    }

    fn all(&self) -> Vec<(&str, &TestUser)> {
        [("the author", &self.author)].into_iter().chain(self.people.iter().map(|(name, user)| (*name, user))).collect()
    }
}

#[tokio::test]
async fn everyone_is_told_how_many_notes_they_may_see() {
    let ctx = start().await;
    let cast = Cast::new(&ctx).await;
    let (author, all) = (&cast.author, cast.all());
    let other = ctx.member("other").await;
    let others_circle = id(&ctx.circle(&other, "theirs", &[]).await);
    let ids: Vec<Uuid> = all.iter().map(|(_, user)| user.id).collect();
    let db = &ctx.app.core.db;
    let authors = [author, &other];
    let own = authors.map(|author| author.id);
    let mut rng = StdRng::seed_from_u64(2652);
    assert!(assert_exact(&ctx, &authors, &all, "no notes").await.iter().all(|told| *told == 0));

    random_notes(&ctx, &mut rng, &[(author, cast.circle), (&other, others_circle)], &ids, 400).await;
    let told = assert_exact(&ctx, &authors, &all, "posted").await;
    let of = |name: &str| told[all.iter().position(|(is, _)| *is == name).unwrap()];
    assert!(of("the author") > of("a close friend") && of("a close friend") > of("a friend"));
    assert!(of("a friend") > of("a follower") && of("a follower") > of("a stranger"));
    assert!(of("a stranger") > of("a young stranger") && of("a young stranger") > 0);
    assert_eq!((of("somebody they blocked"), of("somebody who blocked them")), (0, 0));

    // What a screen gets is that number.
    for (name, who) in &all {
        let request = GetProfileRequest {
            by: Some(get_profile_request::By::UserId(author.id.to_string())),
            ..Default::default()
        };
        let got: Result<GetProfileResponse, _> =
            ctx.app.call("tokuly.identity.v1.ProfileService/GetProfile", Some(who), &request).await;
        if let Ok(got) = got {
            assert_eq!(i64::from(got.profile.stats.note_count), of(name), "{name}");
        } else {
            assert!(name.contains("blocked"), "{name}");
        }
    }

    // Many at once, whatever changes about them.
    for (when, sql) in [
        (
            "listed or not",
            "UPDATE notes SET listed = NOT listed WHERE visibility = 1 AND author_id = ANY($1) AND random() < 0.4",
        ),
        (
            "marked or not",
            "UPDATE notes SET adults_only = NOT adults_only WHERE author_id = ANY($1) AND random() < 0.4",
        ),
        (
            "for friends",
            "UPDATE notes SET visibility = 4, listed = false, direct_user_ids = '{}', circle_id = NULL WHERE author_id = ANY($1) AND random() < 0.2",
        ),
        (
            "for everyone",
            "UPDATE notes SET visibility = 1, listed = true, direct_user_ids = '{}', circle_id = NULL WHERE author_id = ANY($1) AND random() < 0.2",
        ),
        (
            "a name less",
            "UPDATE notes SET direct_user_ids = direct_user_ids[2:] WHERE direct_user_ids <> '{}' AND author_id = ANY($1) AND random() < 0.5",
        ),
        (
            "read and liked",
            "UPDATE notes SET view_count = view_count + 1, like_count = like_count + 1 WHERE author_id = ANY($1)",
        ),
        ("deleted", "DELETE FROM notes WHERE author_id = ANY($1) AND random() < 0.4"),
    ] {
        sqlx::query(sql).bind(own).execute(db).await.unwrap();
        assert_exact(&ctx, &authors, &all, when).await;
    }
    for (when, sql) in [
        ("suspended", "UPDATE users SET banned_at = now() WHERE id = $1"),
        ("no longer suspended", "UPDATE users SET banned_at = NULL WHERE id = $1"),
        ("gone", "UPDATE users SET deleted_at = now() WHERE id = $1"),
    ] {
        sqlx::query(sql).bind(author.id).execute(db).await.unwrap();
        assert_exact(&ctx, &authors, &all, when).await;
    }
    sqlx::query("DELETE FROM notes WHERE author_id = ANY($1)").bind(own).execute(db).await.unwrap();
    let left: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM note_audience_counts WHERE author_id = ANY($1) AND (notes, replies) <> (0, 0)",
    )
    .bind(own)
    .fetch_one(db)
    .await
    .unwrap();
    assert_eq!(left, 0);
}

pub(crate) async fn change_audience(ctx: &Ctx, who: &TestUser, note: &Note, visibility: Visibility) {
    let request =
        SetNoteVisibilityRequest { note_id: note.id.clone(), visibility: visibility.into(), ..Default::default() };
    let _: SetNoteVisibilityResponse = ctx.note("SetNoteVisibility", Some(who), &request).await.unwrap();
}

pub(crate) async fn mark(ctx: &Ctx, note: &Note, adults_only: bool) {
    let kind = SubjectType::SUBJECT_TYPE_NOTE;
    let marks = ctx.app.core.subjects.marks(kind).expect("notes can be marked");
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    adults_only::mark_by_staff(&mut tx, marks, kind, id(&note.id), adults_only).await.unwrap();
    tx.commit().await.unwrap();
}

pub(crate) async fn deliver(ctx: &Ctx, topic: &str, data: &serde_json::Value) {
    let event = Event {
        id: Uuid::now_v7(),
        topic: topic.to_owned(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: data.clone(),
    };
    ctx.notes.handle_event(event).await.unwrap();
}

#[tokio::test]
async fn the_number_follows_what_happens_to_notes_and_their_author() {
    let ctx = start().await;
    let cast = Cast::new(&ctx).await;
    let (author, all) = (&cast.author, cast.all());
    let friend = cast.people[0].1.clone();
    let exact = async |when: &str| {
        let told = assert_exact(&ctx, &[author], &all, when).await;
        let of = |name: &str| told[all.iter().position(|(is, _)| *is == name).unwrap()];
        [of("the author"), of("a friend"), of("a follower"), of("a stranger"), of("a young stranger")]
    };
    let first = ctx.post(author, "first").await;
    let second = ctx.post(author, "second").await;
    ctx.reply(author, &first, "a reply, which is not counted here").await;
    ctx.post_visible_to(author, "friends", Visibility::VISIBILITY_FRIENDS).await;
    let named = ctx
        .post_with(author, "to one of them", |request| {
            request.visibility = Visibility::VISIBILITY_PRIVATE.into();
            request.direct_user_ids = vec![friend.id.to_string()];
        })
        .await;
    assert_eq!(exact("posted").await, [4, 4, 2, 2, 2]);

    change_audience(&ctx, author, &second, Visibility::VISIBILITY_FOLLOWERS).await;
    assert_eq!(exact("for followers").await, [4, 4, 2, 1, 1]);
    mark(&ctx, &first, true).await;
    assert_eq!(exact("marked").await, [4, 4, 2, 1, 0]);
    mark(&ctx, &first, false).await;

    ctx.set_locked(author, true).await;
    ctx.deliver_lock_change(author).await;
    assert_eq!(exact("locked").await, [4, 4, 2, 0, 0]);
    ctx.set_locked(author, false).await;
    ctx.deliver_lock_change(author).await;
    assert_eq!(exact("unlocked").await, [4, 4, 2, 1, 1]);

    for (sql, expected) in [
        ("UPDATE users SET banned_at = now() WHERE id = $1", [4, 0, 0, 0, 0]),
        ("UPDATE users SET banned_at = NULL WHERE id = $1", [4, 4, 2, 1, 1]),
    ] {
        sqlx::query(sql).bind(author.id).execute(&ctx.app.core.db).await.unwrap();
        ctx.notes.sync_author(author.id).await.unwrap();
        assert_eq!(exact(sql).await, expected);
    }

    let taken = ctx.app.take_down(SubjectType::SUBJECT_TYPE_NOTE, &first.id).await;
    deliver(&ctx, "admin.content.removed", &taken.removed).await;
    assert_eq!(exact("taken down").await, [3, 3, 1, 0, 0]);
    ctx.app.reverse_takedown(&taken).await;
    deliver(&ctx, "admin.content.restored", &taken.restored).await;
    assert_eq!(exact("put back").await, [4, 4, 2, 1, 1]);
    ctx.delete_note(author, &named).await;
    assert_eq!(exact("deleted").await, [3, 3, 2, 1, 1]);
}

/// Posts that answer each other, share a hashtag and change while the account is locked and unlocked: nobody waits for
/// each other in a circle, and the numbers are right after.
#[tokio::test]
async fn changes_at_once_leave_the_right_number() {
    let ctx = start().await;
    let tag = unique("count");
    let answer = format!("re #{tag}");
    for round in 0..6 {
        let author = ctx.member("author").await;
        let mut notes = Vec::new();
        for n in 0..5 {
            notes.push(ctx.post(&author, &format!("{round} {n} #{tag}")).await);
        }
        let replies = futures::future::join_all(notes.iter().enumerate().map(async |(n, note)| {
            let request = CreateNoteRequest {
                text: answer.clone(),
                visibility: Visibility::VISIBILITY_PUBLIC.into(),
                reply_to_id: note.id.clone(),
                ..Default::default()
            };
            let posted: Result<CreateNoteResponse, _> = ctx.note("CreateNote", Some(&author), &request).await;
            // Refused only where the deletion of what it answers was first.
            if let Err(e) = posted {
                assert!(n == 4 && e.reason == "NOTE_NOT_FOUND", "answering note {n}: {e}");
            }
        }));
        let marks = futures::future::join_all(notes.iter().map(|note| mark(&ctx, note, true)));
        let changes = futures::future::join_all(
            notes[..2].iter().map(|note| change_audience(&ctx, &author, note, Visibility::VISIBILITY_FOLLOWERS)),
        );
        let edits = futures::future::join_all(notes.iter().map(async |note| {
            let request = EditNoteRequest {
                note_id: note.id.clone(),
                text: format!("edited #{tag}"),
                adults_only: Some(false),
                ..Default::default()
            };
            // Refused where the moderator's mark or the deletion was first.
            let edited: Result<EditNoteResponse, _> = ctx.note("EditNote", Some(&author), &request).await;
            if let Err(e) = edited {
                assert!(["ADULTS_ONLY_BY_STAFF", "NOTE_NOT_FOUND"].contains(&e.reason.as_str()), "{e}");
            }
        }));
        let deletions = futures::future::join_all(notes[4..].iter().map(|note| ctx.delete_note(&author, note)));
        let lock = async {
            for locked in [true, false] {
                ctx.set_locked(&author, locked).await;
                ctx.deliver_lock_change(&author).await;
            }
        };
        tokio::join!(replies, marks, edits, changes, deletions, lock);
        assert_exact(&ctx, &[&author], &[("the author", &author)], "all at once").await;
    }
}

/// Between a lock and its event the notes still look listed, and a list leaves them out: so does the number.
#[tokio::test]
async fn a_lock_not_heard_of_yet_counts_at_once() {
    let ctx = start().await;
    let (author, stranger) = (ctx.member("author").await, ctx.member("stranger").await);
    let follower = ctx.member("follower").await;
    ctx.follow(&follower, &author).await;
    ctx.post(&author, "for everyone").await;
    let told = async || {
        let mut told = Vec::new();
        for viewer in [Some(&author), Some(&follower), Some(&stranger), None] {
            let request = GetProfileRequest {
                by: Some(get_profile_request::By::UserId(author.id.to_string())),
                ..Default::default()
            };
            let got: GetProfileResponse =
                ctx.app.call("tokuly.identity.v1.ProfileService/GetProfile", viewer, &request).await.unwrap();
            let request = GetUserTimelineRequest { user_id: author.id.to_string(), ..Default::default() };
            let list: GetUserTimelineResponse = ctx.note("GetUserTimeline", viewer, &request).await.unwrap();
            assert_eq!(got.profile.stats.note_count as usize, list.entries.len());
            told.push(got.profile.stats.note_count);
        }
        told
    };
    assert_eq!(told().await, [1, 1, 1, 1]);
    ctx.set_locked(&author, true).await;
    assert_eq!(told().await, [1, 1, 0, 0], "before the event");
    ctx.deliver_lock_change(&author).await;
    assert_eq!(told().await, [1, 1, 0, 0], "after it");
}

/// Two people answer and quote each other in a channel while their notes are deleted, taken down and put back.
#[tokio::test]
async fn two_authors_at_once_leave_the_right_numbers() {
    let ctx = start().await;
    let tag = unique("both");
    for round in 0..6 {
        let (a, b) = (ctx.member("a").await, ctx.member("b").await);
        let request = CreateChannelRequest { name: unique("channel"), ..Default::default() };
        let made: CreateChannelResponse =
            ctx.app.call("tokuly.notes.v1.NoteChannelService/CreateChannel", Some(&a), &request).await.unwrap();
        let mut notes = Vec::new();
        for n in 0..4 {
            let who = if n % 2 == 0 { &a } else { &b };
            let text = format!("{round} {n} #{tag}");
            notes.push(ctx.post_with(who, &text, |r| r.channel_id = made.channel.id.clone()).await);
        }
        // Each other's: an answer that quotes, so a deletion moves two notes besides its own.
        let mut answers = Vec::new();
        for n in 0..4 {
            let (who, quoted) = (if n % 2 == 0 { &b } else { &a }, notes[(n + 1) % 4].id.clone());
            let text = format!("re #{tag}");
            let answer = ctx.post_with(who, &text, |r| {
                r.reply_to_id = notes[n].id.clone();
                r.quote_of_id = quoted;
            });
            answers.push(answer.await);
        }
        let taken = ctx.app.take_down(SubjectType::SUBJECT_TYPE_NOTE, &answers[2].id).await;
        deliver(&ctx, "admin.content.removed", &taken.removed).await;
        ctx.app.reverse_takedown(&taken).await;

        let more = futures::future::join_all((0..4).map(|n| {
            let (who, on, quoted) = (if n % 2 == 0 { &b } else { &a }, &notes[n], notes[(n + 3) % 4].id.clone());
            let request = CreateNoteRequest {
                text: format!("again #{tag}"),
                reply_to_id: on.id.clone(),
                quote_of_id: quoted,
                ..Default::default()
            };
            let ctx = &ctx;
            async move {
                let posted: Result<CreateNoteResponse, _> = ctx.note("CreateNote", Some(who), &request).await;
                // Refused where what it answers or quotes was deleted, or not listed, first.
                if let Err(e) = posted {
                    assert!(["NOTE_NOT_FOUND", "NOTE_NOT_PUBLIC"].contains(&e.reason.as_str()), "{e}");
                }
            }
        }));
        let deletions = async {
            tokio::join!(
                ctx.delete_note(&b, &answers[0]),
                ctx.delete_note(&a, &answers[1]),
                ctx.delete_note(&b, &notes[3])
            )
        };
        let back = deliver(&ctx, "admin.content.restored", &taken.restored);
        let lock = async {
            for locked in [true, false] {
                ctx.set_locked(&a, locked).await;
                ctx.deliver_lock_change(&a).await;
            }
        };
        tokio::join!(more, deletions, back, lock);
        assert_exact(&ctx, &[&a, &b], &[("one", &a), ("the other", &b)], "all at once").await;
    }
}

/// Migration 0721 over notes that were there before.
#[tokio::test]
async fn the_upgrade_counts_the_notes_there_are() {
    let ctx = start().await;
    let cast = Cast::new(&ctx).await;
    let ids: Vec<Uuid> = cast.all().iter().map(|(_, user)| user.id).collect();
    random_notes(&ctx, &mut StdRng::seed_from_u64(721), &[(&cast.author, cast.circle)], &ids, 200).await;
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    // The other tests share the table: nothing of theirs comes in between.
    sqlx::query("LOCK TABLE notes IN ACCESS EXCLUSIVE MODE").execute(&mut *tx).await.unwrap();
    const ROWS: &str = "SELECT jsonb_agg(to_jsonb(c) ORDER BY to_jsonb(c)) FROM note_audience_counts c WHERE (notes, replies) <> (0, 0)";
    let kept: serde_json::Value = sqlx::query_scalar(ROWS).fetch_one(&mut *tx).await.unwrap();
    sqlx::raw_sql(
        "DROP TRIGGER notes_added ON notes; DROP TRIGGER notes_gone ON notes; DROP TRIGGER notes_moved ON notes;
         DROP FUNCTION notes_added_count(); DROP FUNCTION notes_gone_count(); DROP FUNCTION notes_moved_count();
         DELETE FROM note_audience_counts;",
    )
    .execute(&mut *tx)
    .await
    .unwrap();
    sqlx::raw_sql(include_str!("../../../../migrations/0721_notes_audience_counts_kept.sql"))
        .execute(&mut *tx)
        .await
        .unwrap();
    let counted: serde_json::Value = sqlx::query_scalar(ROWS).fetch_one(&mut *tx).await.unwrap();
    assert_eq!(kept, counted);
    assert!(kept.as_array().is_some_and(|rows| rows.len() > 10));
}
