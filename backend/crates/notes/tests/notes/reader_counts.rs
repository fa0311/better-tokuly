//! The numbers beside the lists of a note and of a channel: for whoever looks, as
//! many as the list has for them, and what a client shows after a push the same
//! as what it would read.
use std::time::Duration;

use crate::{
    clips::Clips as _,
    common,
    note_counts::{change_audience, deliver, mark},
};

use common::*;
use sqlx::Executor;
use tokuly_notes::model::note_topic;
use tokuly_proto::{
    common::{SubjectType, Visibility},
    notes::{notes_event::Event as Push, *},
};
use tokuly_testkit::{FrameListener, TestUser};

/// Replies, quotes, renotes, likes, clips.
type Numbers = [i64; 5];

fn numbers(counters: &NoteCounters) -> Numbers {
    [counters.reply_count, counters.quote_count, counters.renote_count, counters.like_count, counters.clip_count]
}

fn apart(note: &Note) -> Numbers {
    let apart = note.counters_apart.as_option().cloned().unwrap_or_default();
    [apart.reply_count, apart.quote_count, apart.renote_count, apart.like_count, apart.clip_count]
}

/// How long each list of the note is for `who`.
async fn lists(ctx: &Ctx, who: Option<&TestUser>, note: &Note) -> Numbers {
    let (note_id, page) = (note.id.clone(), || page(50, ""));
    let replies: GetNoteThreadResponse = ctx
        .note(
            "GetNoteThread",
            who,
            &GetNoteThreadRequest { note_id: note_id.clone(), page: page(), ..Default::default() },
        )
        .await
        .unwrap();
    let quotes: ListNoteQuotesResponse = ctx
        .note(
            "ListNoteQuotes",
            who,
            &ListNoteQuotesRequest { note_id: note_id.clone(), page: page(), ..Default::default() },
        )
        .await
        .unwrap();
    let renoters: ListNoteRenotersResponse = ctx
        .note(
            "ListNoteRenoters",
            who,
            &ListNoteRenotersRequest { note_id: note_id.clone(), page: page(), ..Default::default() },
        )
        .await
        .unwrap();
    let likers: ListNoteLikersResponse = ctx
        .note(
            "ListNoteLikers",
            who,
            &ListNoteLikersRequest { note_id: note_id.clone(), page: page(), ..Default::default() },
        )
        .await
        .unwrap();
    let clips: ListNoteClipsResponse = ctx
        .clip("ListNoteClips", who, &ListNoteClipsRequest { note_id, page: page(), ..Default::default() })
        .await
        .unwrap();
    [replies.replies.len(), quotes.notes.len(), renoters.users.len(), likers.users.len(), clips.clips.len()]
        .map(|n| n as i64)
}

/// A client that shows the note: what it last read, and what was pushed since.
struct Screen {
    name: &'static str,
    who: Option<TestUser>,
    own: Option<FrameListener>,
    shows: Numbers,
    apart: Numbers,
    /// It was told to read again.
    outdated: bool,
}

struct Stage {
    ctx: Ctx,
    note: Note,
    channel: NoteChannel,
    topic: FrameListener,
    screens: Vec<Screen>,
    /// Who is suspended now: they cannot look at anything.
    away: Option<uuid::Uuid>,
}

impl Stage {
    async fn read(&mut self) {
        for screen in &mut self.screens {
            let note = self.ctx.get_note(screen.who.as_ref(), &self.note.id).await.unwrap();
            (screen.shows, screen.apart, screen.outdated) = (numbers(&note.counters), apart(&note), false);
        }
    }

    /// What was pushed since reaches the clients, as a gateway hands it out.
    async fn receive(&mut self) {
        let people: Vec<_> = self.screens.iter().map(|screen| screen.who.as_ref().map(|who| who.id)).collect();
        let theirs = self.topic.events_for::<NotesEvent>(&people, QUIET).await;
        for (screen, mut events) in self.screens.iter_mut().zip(theirs) {
            if let Some(own) = &mut screen.own {
                events.extend(own.events::<NotesEvent>(Duration::from_millis(5)).await);
            }
            for event in events {
                match event.event {
                    Some(Push::CountersChanged(open)) => {
                        let open = numbers(&open);
                        screen.shows = std::array::from_fn(|n| (open[n] + screen.apart[n]).max(0));
                    }
                    Some(Push::CountersOutdatedId(note)) if note == self.note.id => screen.outdated = true,
                    _ => {}
                }
            }
        }
    }

    /// Everyone's numbers are as long as their lists. Returns them by the order of the screens.
    async fn exact(&self, when: &str) -> Vec<Numbers> {
        let mut all = Vec::new();
        for Screen { name, who, shows, .. } in &self.screens {
            let who = who.as_ref();
            if who.is_some_and(|who| self.away == Some(who.id)) {
                all.push(*shows);
                continue;
            }
            let read = self.ctx.get_note(who, &self.note.id).await.unwrap();
            let shown = numbers(&read.counters);
            assert_eq!(shown, lists(&self.ctx, who, &self.note).await, "{when}: {name}");
            let request = GetChannelRequest { channel_id: self.channel.id.clone(), ..Default::default() };
            let channel: GetChannelResponse =
                self.ctx.app.call("tokuly.notes.v1.NoteChannelService/GetChannel", who, &request).await.unwrap();
            let request = GetChannelTimelineRequest {
                channel_id: self.channel.id.clone(),
                page: page(50, ""),
                ..Default::default()
            };
            let there: GetChannelTimelineResponse = self
                .ctx
                .app
                .call("tokuly.notes.v1.NoteChannelService/GetChannelTimeline", who, &request)
                .await
                .unwrap();
            assert_eq!(channel.channel.note_count, there.entries.len() as i64, "{when}: the channel for {name}");
            all.push(shown);
        }
        all
    }

    /// [`Self::exact`], and every client shows that without reading, unless it was told to read.
    async fn followed(&mut self, when: &str) -> Vec<Numbers> {
        self.receive().await;
        let now = self.exact(when).await;
        for (screen, now) in self.screens.iter().zip(&now) {
            assert!(
                screen.outdated || screen.shows == *now,
                "{when}: {} shows {:?}, not {now:?}",
                screen.name,
                screen.shows
            );
        }
        self.read().await;
        now
    }

    fn of(&self, all: &[Numbers], name: &str) -> Numbers {
        all[self.screens.iter().position(|screen| screen.name == name).unwrap()]
    }

    async fn set_suspended(&mut self, who: &TestUser, suspended: bool) {
        self.ctx.app.set_suspended(who, suspended).await;
        self.away = suspended.then_some(who.id);
    }

    /// The account is suspended, or no longer: first as nothing here has heard of it, then as the pass leaves it.
    async fn suspend(&mut self, who: &TestUser, suspended: bool, when: &str) -> Vec<Numbers> {
        self.set_suspended(who, suspended).await;
        self.exact(&format!("{when}, not heard of yet")).await;
        self.ctx.notes.sync_author(who.id).await.unwrap();
        self.followed(when).await
    }

    async fn lock(&mut self, who: &TestUser, locked: bool, when: &str) -> Vec<Numbers> {
        self.ctx.set_locked(who, locked).await;
        self.exact(&format!("{when}, not heard of yet")).await;
        self.ctx.deliver_lock_change(who).await;
        self.followed(when).await
    }
}

/// `who` answers and quotes the note for `visibility`, posts into the channel (always for everybody), likes and
/// boosts the note, and puts it into a clip, a public one if the rest is.
async fn takes_part(stage: &Stage, who: &TestUser, visibility: Visibility) -> [Note; 3] {
    let Stage { ctx, note, channel, .. } = stage;
    let reply =
        ctx.post_with(who, "a reply", |r| (r.reply_to_id, r.visibility) = (note.id.clone(), visibility.into())).await;
    let quote =
        ctx.post_with(who, "a quote", |r| (r.quote_of_id, r.visibility) = (note.id.clone(), visibility.into())).await;
    let post = ctx
        .post_with(who, "in the channel", |r| {
            (r.channel_id, r.visibility) = (channel.id.clone(), Visibility::VISIBILITY_PUBLIC.into())
        })
        .await;
    ctx.like(who, note).await;
    ctx.renote(who, note).await;
    let clip = ctx.create_clip(who, "holds it", visibility == Visibility::VISIBILITY_PUBLIC).await;
    ctx.add(who, &clip, note).await.unwrap();
    [reply, quote, post]
}

#[tokio::test]
async fn each_reader_is_told_as_many_as_their_list_has() {
    let ctx = start().await;
    let mut people = Vec::new();
    for (name, years) in
        [("author", 30), ("open", 30), ("shy", 30), ("follower", 30), ("friend", 30), ("stranger", 30), ("young", 15)]
    {
        let user = ctx.member(name).await;
        ctx.app.aged(&user, Some(years)).await;
        people.push(user);
    }
    let [author, open, shy, follower, friend, stranger, young] = &people[..] else { unreachable!() };
    ctx.follow(follower, shy).await;
    ctx.befriend(friend, shy).await;
    ctx.befriend(friend, open).await;
    let hidden = ctx.member("hidden").await; // in a block with `open`
    ctx.block(open, &hidden).await;
    let note = ctx.post(author, "asks").await;
    let request = CreateChannelRequest { name: unique("channel"), ..Default::default() };
    let channel: CreateChannelResponse =
        ctx.app.call("tokuly.notes.v1.NoteChannelService/CreateChannel", Some(author), &request).await.unwrap();
    let topic = ctx.app.listen_topic(&note_topic(id(&note.id))).await;
    let mut screens = Vec::new();
    for (name, who) in [
        ("a visitor", None),
        ("the author", Some(author)),
        ("who answers", Some(open)),
        ("who is locked later", Some(shy)),
        ("a follower", Some(follower)),
        ("a friend", Some(friend)),
        ("a stranger", Some(stranger)),
        ("a young stranger", Some(young)),
        ("in a block", Some(&hidden)),
    ] {
        let own = match who {
            Some(who) => Some(ctx.app.listen_user(who.id).await),
            None => None,
        };
        screens.push(Screen { name, who: who.cloned(), own, shows: [0; 5], apart: [0; 5], outdated: false });
    }
    let channel = channel.channel.as_option().cloned().unwrap();
    let mut stage = Stage { ctx, note, channel, topic, screens, away: None };
    stage.read().await;

    // Open to everybody; whoever is in a block with them sees none of it.
    let [reply, quote, post] = takes_part(&stage, open, Visibility::VISIBILITY_PUBLIC).await;
    let now = stage.followed("one takes part").await;
    assert_eq!((stage.of(&now, "a visitor"), stage.of(&now, "in a block")), ([1; 5], [0; 5]));
    takes_part(&stage, shy, Visibility::VISIBILITY_PUBLIC).await;
    let now = stage.followed("and another").await;
    assert_eq!((stage.of(&now, "a visitor"), stage.of(&now, "in a block")), ([2; 5], [1; 5]));

    // For some alone. The author is told of it; the others who may see it read it with the next look.
    takes_part(&stage, shy, Visibility::VISIBILITY_FRIENDS).await;
    let now = stage.exact("a reply for friends").await;
    assert_eq!((stage.of(&now, "a visitor")[0], stage.of(&now, "a friend")[0]), (2, 3));
    assert_eq!(stage.of(&now, "the author")[0], 3, "whom it answers sees it");
    let people: Vec<_> = stage.screens.iter().map(|screen| screen.who.as_ref().map(|who| who.id)).collect();
    let pushed = stage.topic.events_for::<NotesEvent>(&people, QUIET).await;
    assert!(pushed.iter().flatten().all(|event| !matches!(event.event, Some(Push::CountersOutdatedId(_)))));
    assert!(
        stage.screens[1]
            .own
            .as_mut()
            .unwrap()
            .events::<NotesEvent>(QUIET)
            .await
            .iter()
            .any(|event| matches!(&event.event, Some(Push::CountersOutdatedId(note)) if *note == stage.note.id)),
        "the author reads again"
    );
    stage.read().await;

    // A clip of one of those in a block: a private one is its owner's alone.
    let clip = stage.ctx.create_clip(open, "another", false).await;
    stage.ctx.add(open, &clip, &stage.note).await.unwrap();
    let now = stage.followed("into a private clip").await;
    assert_eq!((stage.of(&now, "who answers")[4], stage.of(&now, "a visitor")[4]), (3, 2));
    for public in [true, false, true] {
        let change =
            UpdateClipRequest { clip_id: clip.id.clone(), name: "another".into(), public, ..Default::default() };
        let _: UpdateClipResponse = stage.ctx.clip("UpdateClip", Some(open), &change).await.unwrap();
        let now = stage.followed(&format!("the clip is public: {public}")).await;
        assert_eq!((stage.of(&now, "who answers")[4], stage.of(&now, "in a block")[4]), (3, 1));
    }
    stage.ctx.remove(open, &clip, &stage.note).await;
    stage.followed("out of the clip").await;
    stage.ctx.add(open, &clip, &stage.note).await.unwrap();
    let gone = DeleteClipRequest { clip_id: clip.id.clone(), ..Default::default() };
    let _: DeleteClipResponse = stage.ctx.clip("DeleteClip", Some(open), &gone).await.unwrap();
    stage.followed("the clip deleted").await;

    // One of those in a block takes it back, and does it again.
    let undo = UnlikeNoteRequest { note_id: stage.note.id.clone(), ..Default::default() };
    let _: UnlikeNoteResponse = stage.ctx.note("UnlikeNote", Some(open), &undo).await.unwrap();
    stage.followed("a like taken back").await;
    stage.ctx.like(open, &stage.note).await;
    stage.followed("and given again").await;

    // A mark: adults still see it.
    for (note, what) in [(&reply, "the reply"), (&quote, "the quote"), (&post, "the post in the channel")] {
        for adults_only in [true, false] {
            mark(&stage.ctx, note, adults_only).await;
            let topic = if adults_only { "subject.restricted" } else { "subject.unrestricted" };
            let kind = SubjectType::SUBJECT_TYPE_NOTE as i32;
            deliver(&stage.ctx, topic, &serde_json::json!({ "subject_type": kind, "subject_id": note.id })).await;
            let now = stage.followed(&format!("{what} marked: {adults_only}")).await;
            let less = i64::from(adults_only && what == "the reply");
            assert_eq!(stage.of(&now, "a stranger")[0] - stage.of(&now, "a young stranger")[0], less, "{what}");
        }
    }

    // Shared with fewer, and with everybody again.
    for visibility in [Visibility::VISIBILITY_FRIENDS, Visibility::VISIBILITY_PUBLIC] {
        for note in [&reply, &quote] {
            change_audience(&stage.ctx, open, note, visibility).await;
        }
        stage.followed(&format!("{visibility:?}")).await;
    }

    // A lock: what they liked still counts, what they wrote does for their ties alone.
    let before = stage.exact("before the lock").await;
    let now = stage.lock(shy, true, "locked").await;
    let [replies, quotes, renotes, likes, clips] = stage.of(&before, "a stranger");
    assert_eq!(stage.of(&now, "a stranger"), [replies - 1, quotes - 1, renotes, likes, clips]);
    assert_eq!(stage.of(&now, "a follower"), stage.of(&before, "a follower"));
    assert_eq!(stage.lock(shy, false, "unlocked").await, before);

    // A suspension takes everything of theirs out for everybody, the end of it brings it back.
    let now = stage.suspend(open, true, "suspended").await;
    let gone = stage.of(&before, "a stranger").map(|n| n - 1);
    assert_eq!(stage.of(&now, "a stranger"), gone);
    assert_eq!(stage.of(&now, "in a block"), stage.of(&before, "in a block"));
    assert_eq!(stage.suspend(open, false, "no longer suspended").await, before);

    // Taken down and put back; its likes with the note they are on.
    let kind = SubjectType::SUBJECT_TYPE_NOTE;
    let taken = stage.ctx.app.take_down(kind, &reply.id).await;
    deliver(&stage.ctx, "admin.content.removed", &taken.removed).await;
    stage.followed("a reply taken down").await;
    stage.ctx.app.reverse_takedown(&taken).await;
    deliver(&stage.ctx, "admin.content.restored", &taken.restored).await;
    assert_eq!(stage.followed("a reply put back").await, before);
    let taken = stage.ctx.app.take_down(kind, &stage.note.id).await;
    deliver(&stage.ctx, "admin.content.removed", &taken.removed).await;
    // Meanwhile one of those who liked it is suspended, and a reply to it goes.
    stage.set_suspended(shy, true).await;
    stage.ctx.notes.sync_author(shy.id).await.unwrap();
    stage.ctx.delete_note(open, &reply).await;
    stage.ctx.app.reverse_takedown(&taken).await;
    deliver(&stage.ctx, "admin.content.restored", &taken.restored).await;
    stage.exact("the note put back").await;
    stage.suspend(shy, false, "no longer suspended after that").await;

    // Taken out of the channel, deleted, and gone with the account.
    let request = RemoveChannelNoteRequest {
        channel_id: stage.channel.id.clone(),
        note_id: post.id.clone(),
        ..Default::default()
    };
    let _: RemoveChannelNoteResponse = stage
        .ctx
        .app
        .call("tokuly.notes.v1.NoteChannelService/RemoveChannelNote", Some(author), &request)
        .await
        .unwrap();
    stage.ctx.delete_note(open, &quote).await;
    stage.followed("a quote deleted").await;
    stage
        .ctx
        .app
        .core
        .db
        .execute(sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1").bind(shy.id))
        .await
        .unwrap();
    stage.screens.retain(|screen| screen.name != "who is locked later");
    stage.exact("an account deleted, not heard of yet").await;
    deliver(&stage.ctx, "identity.user.deleted", &serde_json::json!({ "user_id": shy.id })).await;
    let now = stage.followed("an account erased").await;
    assert_eq!(stage.of(&now, "a visitor"), [0, 0, 1, 1, 1]);
}

/// Who was told of a reply for a few hears that it goes, unless the two are in a block by then: that would tell them
/// what somebody hidden from them does.
#[tokio::test]
async fn nobody_hears_of_a_closed_reply_across_a_block() {
    let ctx = start().await;
    let (author, friend) = (ctx.member("author").await, ctx.member("friend").await);
    ctx.befriend(&author, &friend).await;
    let note = ctx.post(&author, "asks").await;
    let mut own = ctx.app.listen_user(author.id).await;
    let mut told = async || -> bool {
        own.events::<NotesEvent>(QUIET)
            .await
            .iter()
            .any(|event| matches!(&event.event, Some(Push::CountersOutdatedId(id)) if *id == note.id))
    };
    let mut replies = Vec::new();
    for _ in 0..3 {
        let closed = (note.id.clone(), Visibility::VISIBILITY_FRIENDS.into());
        replies.push(ctx.post_with(&friend, "for friends", |r| (r.reply_to_id, r.visibility) = closed.clone()).await);
    }
    assert!(told().await, "posted");
    ctx.delete_note(&friend, &replies[0]).await;
    assert!(told().await, "deleted");

    ctx.block(&author, &friend).await;
    ctx.delete_note(&friend, &replies[1]).await;
    assert!(!told().await, "deleted across a block");
    change_audience(&ctx, &friend, &replies[2], Visibility::VISIBILITY_FOLLOWERS).await;
    assert!(!told().await, "shared with others across a block");
}

/// A suspension nothing here heard of is found by the hourly job, also of somebody who never posted.
#[tokio::test]
async fn the_hourly_job_finds_the_likes_of_who_was_suspended() {
    let ctx = start().await;
    let (author, fan) = (ctx.member("author").await, ctx.member("fan").await);
    let note = ctx.post(&author, "liked").await;
    ctx.like(&fan, &note).await;
    let stored = async || -> i64 {
        sqlx::query_scalar("SELECT like_count FROM notes WHERE id = $1")
            .bind(id(&note.id))
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap()
    };
    for (suspended, likes) in [(true, 0), (false, 1)] {
        ctx.app.set_suspended(&fan, suspended).await;
        assert!(ctx.notes.sync_standings().await.unwrap() > 0);
        assert_eq!(stored().await, likes);
        assert_eq!(ctx.notes.sync_standings().await.unwrap(), 0, "once is enough");
    }
}

/// Notes that answer and quote each other, liked, marked, deleted and gone over by passes at once: nobody waits for each
/// other in a circle, and every number is right after.
#[tokio::test]
async fn changes_at_once_leave_every_number_right() {
    let ctx = start().await;
    let people = [ctx.member("one").await, ctx.member("two").await, ctx.member("three").await];
    let mut channels = Vec::new();
    for _ in 0..2 {
        let request = CreateChannelRequest { name: unique("channel"), ..Default::default() };
        let channel: CreateChannelResponse =
            ctx.app.call("tokuly.notes.v1.NoteChannelService/CreateChannel", Some(&people[0]), &request).await.unwrap();
        channels.push(channel.channel.id.clone());
    }
    let mut notes: Vec<(usize, Note)> = Vec::new();
    for n in 0..12 {
        let above = notes.last().map(|(_, note)| note.id.clone()).unwrap_or_default();
        let quoted = notes.get(n / 2).map(|(_, note)| note.id.clone()).unwrap_or_default();
        let note = ctx
            .post_with(&people[n % 3], "one of many", |r| {
                (r.reply_to_id, r.quote_of_id) = (above, quoted);
                if n % 2 == 0 {
                    r.channel_id = channels[n / 2 % 2].clone();
                }
            })
            .await;
        notes.push((n % 3, note));
    }
    for round in 0..3 {
        for person in &people {
            ctx.app.set_suspended(person, round % 2 == 0).await;
        }
        let passes = people.iter().map(|person| async { ctx.notes.sync_author(person.id).await.map(drop) });
        let marks = notes.iter().map(|(_, note)| mark(&ctx, note, round % 2 == 1));
        let likes = notes.iter().zip(people.iter().cycle()).map(|((_, note), person)| async {
            for sql in ["note_likes", "note_renotes"] {
                let sql = format!("INSERT INTO {sql} (note_id, user_id) VALUES ($1, $2) ON CONFLICT DO NOTHING");
                sqlx::query(sqlx::AssertSqlSafe(sql))
                    .bind(id(&note.id))
                    .bind(person.id)
                    .execute(&ctx.app.core.db)
                    .await
                    .unwrap();
            }
        });
        let gone = (round == 2)
            .then(|| notes.iter().step_by(3).map(|(by, note)| ctx.delete_note(&people[*by], note)).collect::<Vec<_>>());
        let (passed, ..) = tokio::join!(
            futures::future::join_all(passes),
            futures::future::join_all(marks),
            futures::future::join_all(likes),
            futures::future::join_all(gone.into_iter().flatten()),
        );
        passed.into_iter().for_each(|pass| pass.unwrap());
        let wrong: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM notes n WHERE (n.reply_count, n.quote_count, n.like_count, n.renote_count) IS DISTINCT FROM (
                 (SELECT count(*) FROM notes r WHERE r.reply_to_id = n.id AND r.listed AND NOT r.adults_only),
                 (SELECT count(*) FROM notes q WHERE q.quote_of_id = n.id AND q.listed AND NOT q.adults_only),
                 (SELECT count(*) FROM note_likes l WHERE l.note_id = n.id AND NOT l.suspended),
                 (SELECT count(*) FROM note_renotes b WHERE b.note_id = n.id AND NOT b.suspended))",
        )
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
        assert_eq!(wrong, 0, "round {round}");
        let wrong: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM note_channels c WHERE c.note_count <> (SELECT count(*) FROM notes n
             WHERE n.channel_id = c.id AND n.channel_removed_at IS NULL AND n.listed AND NOT n.adults_only)",
        )
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
        assert_eq!(wrong, 0, "round {round}: the channel");
    }
}

/// The recount of the clips there were before (0733): whose an entry is, whether it is open, and the number of each note.
#[tokio::test]
async fn the_recount_of_clips_finds_the_open_ones() {
    let ctx = start().await;
    let (author, fan, banned) = (ctx.member("author").await, ctx.member("fan").await, ctx.member("banned").await);
    let (clipped, never) = (ctx.post(&author, "in clips").await, ctx.post(&author, "in none").await);
    let db = &ctx.app.core.db;
    for (owner, public) in [(&fan, true), (&fan, false), (&author, true), (&banned, true)] {
        sqlx::query(
            "WITH clip AS (INSERT INTO note_clips (owner_id, name, public) VALUES ($1, 'x', $2) RETURNING id)
             INSERT INTO note_clip_items (clip_id, note_id) SELECT id, $3 FROM clip",
        )
        .bind(owner.id)
        .bind(public)
        .bind(id(&clipped.id))
        .execute(db)
        .await
        .unwrap();
    }
    ctx.app.set_suspended(&banned, true).await;
    // As it was before: nothing said whose an entry is, who is suspended, or what is open.
    let ids = [id(&clipped.id), id(&never.id)];
    for sql in [
        "UPDATE note_clips SET suspended = false WHERE id IN (SELECT clip_id FROM note_clip_items WHERE note_id = ANY($1))",
        "UPDATE note_clip_items i SET open = NOT open, owner_id = n.author_id FROM notes n
         WHERE n.id = i.note_id AND n.id = ANY($1)",
        "UPDATE notes SET clip_count = 9 WHERE id = ANY($1)",
    ] {
        sqlx::query(sql).bind(&ids[..]).execute(db).await.unwrap();
    }
    let recount = include_str!("../../../../migrations/0733_notes_clip_counts_again.sql");
    for time in ["once", "again"] {
        db.execute(sqlx::raw_sql(recount)).await.unwrap();
        for (note, clips) in ids.into_iter().zip([2_i64, 0]) {
            let count: i64 = sqlx::query_scalar("SELECT clip_count::bigint FROM notes WHERE id = $1")
                .bind(note)
                .fetch_one(db)
                .await
                .unwrap();
            assert_eq!(count, clips, "{time}");
        }
        let wrong: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM note_clip_items i JOIN note_clips c ON c.id = i.clip_id JOIN users u ON u.id = c.owner_id
             WHERE i.note_id = $1 AND (i.owner_id, i.open) IS DISTINCT FROM (c.owner_id, c.public AND u.banned_at IS NULL)",
        )
        .bind(ids[0])
        .fetch_one(db)
        .await
        .unwrap();
        assert_eq!(wrong, 0, "{time}");
    }
}

/// The recount of what was there before (0730), on rows of every audience and standing.
#[tokio::test]
async fn the_recount_finds_what_is_open_and_no_more() {
    let ctx = start().await;
    let (author, fan, banned) = (ctx.member("author").await, ctx.member("fan").await, ctx.member("banned").await);
    let request = CreateChannelRequest { name: unique("channel"), ..Default::default() };
    let channel: CreateChannelResponse =
        ctx.app.call("tokuly.notes.v1.NoteChannelService/CreateChannel", Some(&author), &request).await.unwrap();
    let channel = id(&channel.channel.id);
    let note = ctx.post(&author, "counted again").await;
    let db = &ctx.app.core.db;
    let circle = id(&ctx.circle(&author, "circle", &[]).await);
    for (visibility, listed, adults_only, removed) in [
        (1, true, false, false),
        (1, true, false, true),
        (1, true, true, false),
        (1, false, false, false),
        (4, false, false, false),
        (5, false, false, false),
        (6, false, true, false),
        (7, false, false, false),
        (8, false, false, false),
    ] {
        sqlx::query(
            "INSERT INTO notes (author_id, text, visibility, listed, adults_only, circle_id, reply_to_id, quote_of_id, channel_id, channel_removed_at)
             VALUES ($1, 'x', $2, $3, $4, $5, $6, $6, $7, CASE WHEN $8 THEN now() END)",
        )
        .bind(author.id)
        .bind(visibility)
        .bind(listed)
        .bind(adults_only)
        .bind((visibility == 8).then_some(circle))
        .bind(id(&note.id))
        .bind(channel)
        .bind(removed)
        .execute(db)
        .await
        .unwrap();
    }
    ctx.app.set_suspended(&banned, true).await;
    // As it was before: everything counted, and nothing said who of them is suspended.
    for sql in [
        "INSERT INTO note_likes (note_id, user_id) SELECT $1, id FROM users WHERE id IN ($2, $3)",
        "INSERT INTO note_renotes (note_id, user_id) SELECT $1, id FROM users WHERE id IN ($2, $3)",
    ] {
        sqlx::query(sql).bind(id(&note.id)).bind(fan.id).bind(banned.id).execute(db).await.unwrap();
    }
    sqlx::query("UPDATE notes SET reply_count = 9, quote_count = 9, like_count = 2, renote_count = 2 WHERE id = $1")
        .bind(id(&note.id))
        .execute(db)
        .await
        .unwrap();
    sqlx::query("UPDATE note_channels SET note_count = 8 WHERE id = $1").bind(channel).execute(db).await.unwrap();

    let recount = include_str!("../../../../migrations/0730_notes_counts_again.sql");
    for time in ["once", "again"] {
        db.execute(sqlx::raw_sql(recount)).await.unwrap();
        let after: (i64, i64, i64, i64) =
            sqlx::query_as("SELECT reply_count, quote_count, like_count, renote_count FROM notes WHERE id = $1")
                .bind(id(&note.id))
                .fetch_one(db)
                .await
                .unwrap();
        assert_eq!(after, (2, 2, 1, 1), "{time}");
        let there: i64 = sqlx::query_scalar("SELECT note_count FROM note_channels WHERE id = $1")
            .bind(channel)
            .fetch_one(db)
            .await
            .unwrap();
        assert_eq!(there, 1, "{time}: the channel, without what was taken out of it");
        let copies: Vec<(uuid::Uuid, bool)> =
            sqlx::query_as("SELECT user_id, suspended FROM note_likes WHERE note_id = $1 ORDER BY suspended")
                .bind(id(&note.id))
                .fetch_all(db)
                .await
                .unwrap();
        assert_eq!(copies, [(fan.id, false), (banned.id, true)], "{time}");
    }
}
