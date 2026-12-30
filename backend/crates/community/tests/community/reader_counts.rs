//! The numbers of a community, a channel, a thread and an event: for whoever
//! looks, as many as the list behind each has for them, and what a client
//! shows after a push the same as what it would read.
use crate::common;

use std::{
    collections::{BTreeMap, HashMap},
    time::Duration,
};

use common::*;
use tokuly_proto::{
    common::SubjectType,
    community::{community_event::Event as Pushed, *},
};
use tokuly_testkit::{FrameListener, TestUser};

const BOARD: &str = "CommunityBoardService";

/// A client that shows the community's threads.
struct Screen {
    name: &'static str,
    who: Option<TestUser>,
    /// The number of replies it shows by thread, and how far that is from everybody's.
    replies: BTreeMap<String, (i32, i32)>,
    /// Threads whose numbers it was told to read again.
    outdated: Vec<String>,
    heard: Vec<Pushed>,
}

struct Stage {
    ctx: Ctx,
    community: Community,
    general: Channel,
    topic: FrameListener,
    screens: Vec<Screen>,
}

struct Cast {
    owner: TestUser,
    moderator: TestUser,
    writes: TestUser,
    answers: TestUser,
    apart: TestUser,
}

/// Who is `apart` is in a block with who `writes`, whoever blocked whom.
async fn stage(they_block: bool) -> (Stage, Cast) {
    let ctx = start().await;
    let owner = ctx.app.user("Owner").await;
    let community = ctx.public(&owner).await;
    let general = ctx.general(&owner, &community).await;
    let moderator = ctx.moderator(&owner, &community).await;
    let writes = ctx.member(&owner, &community, "Writes").await;
    let answers = ctx.member(&owner, &community, "Answers").await;
    let apart = ctx.member(&owner, &community, "Apart").await;
    let stranger = ctx.app.user("Stranger").await;
    ctx.block(&stranger, &answers).await;
    if they_block {
        ctx.block(&apart, &writes).await;
    } else {
        ctx.block(&writes, &apart).await;
    }
    let topic = ctx.app.listen_topic(&format!("community:{}", community.id)).await;
    let screens = [
        ("a visitor", None),
        ("a stranger who blocked who answers", Some(&stranger)),
        ("the owner", Some(&owner)),
        ("a moderator", Some(&moderator)),
        ("who writes", Some(&writes)),
        ("who answers", Some(&answers)),
        ("in a block", Some(&apart)),
    ]
    .map(|(name, who)| Screen {
        name,
        who: who.cloned(),
        replies: BTreeMap::new(),
        outdated: Vec::new(),
        heard: Vec::new(),
    });
    let stage = Stage { ctx, community, general, topic, screens: screens.into() };
    (stage, Cast { owner, moderator, writes, answers, apart })
}

impl Stage {
    async fn threads(&self, who: Option<&TestUser>, channel_id: &str) -> Vec<Thread> {
        let request = ListThreadsRequest {
            community_id: self.community.id.clone(),
            channel_id: channel_id.to_owned(),
            page: page(50, ""),
            ..Default::default()
        };
        self.ctx.list_threads(who, &request).await.threads
    }

    /// Every number of the community is what its list has, for each of them.
    async fn read(&mut self, when: &str) -> HashMap<&'static str, i32> {
        let mut replies = HashMap::new();
        for screen in &mut self.screens {
            screen.replies.clear();
            screen.outdated.clear();
            screen.heard.clear();
        }
        for n in 0..self.screens.len() {
            let (name, who) = (self.screens[n].name, self.screens[n].who.clone());
            let who = who.as_ref();
            let threads = self.threads(who, "").await;
            let community = self.ctx.get(who, &self.community.id).await.unwrap();
            assert_eq!(community.thread_count, threads.len() as i32, "{when}: threads of the community for {name}");
            for channel in self.ctx.channels(who, &self.community).await {
                let listed = self.threads(who, &channel.id).await.len() as i32;
                assert_eq!(channel.thread_count, listed, "{when}: threads of #{} for {name}", channel.name);
            }
            let mut all = 0;
            for thread in threads {
                let listed = self.ctx.replies(who, &thread.id).await.len() as i32;
                assert_eq!(thread.reply_count, listed, "{when}: replies of {} for {name}", thread.title);
                let alone = self.ctx.get_thread(who, &thread.id).await.unwrap();
                assert_eq!((alone.reply_count, alone.reply_count_apart), (listed, thread.reply_count_apart));
                let id: uuid::Uuid = thread.id.parse().unwrap();
                let kind = SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD;
                let reader = who.map(|who| who.id);
                let found = self.ctx.app.core.subjects.numbers_now(kind, &[id], reader).await.unwrap();
                assert_eq!(found[&id]["reply_count"], listed, "{when}: replies on a search hit for {name}");
                all += listed;
                self.screens[n].replies.insert(thread.id, (listed, thread.reply_count_apart));
            }
            replies.insert(name, all);
        }
        replies
    }

    /// What was pushed since the last read brings every client to the numbers
    /// it would read, or tells it to read them.
    async fn followed(&mut self, when: &str) -> HashMap<&'static str, i32> {
        let people: Vec<_> = self.screens.iter().map(|screen| screen.who.as_ref().map(|who| who.id)).collect();
        let theirs = self.topic.events_for::<CommunityEvent>(&people, Duration::from_millis(500)).await;
        let mut shown = Vec::new();
        for (screen, events) in self.screens.iter_mut().zip(theirs) {
            screen.heard.clear();
            for event in events.into_iter().filter_map(|event| event.event) {
                let counted = match &event {
                    Pushed::ReplyCreated(event) => Some((&event.thread_id, event.reply_count)),
                    Pushed::ReplyRemoved(event) => Some((&event.thread_id, event.reply_count)),
                    Pushed::ThreadCountsChanged(event) => Some((&event.thread_id, event.reply_count)),
                    Pushed::ThreadCountsOutdated(event) => {
                        screen.outdated.push(event.thread_id.clone());
                        None
                    }
                    _ => None,
                };
                if let Some((thread, count)) = counted
                    && let Some((shows, apart)) = screen.replies.get_mut(thread)
                {
                    *shows = (count + *apart).max(0);
                }
                screen.heard.push(event);
            }
            shown.push((
                screen.name,
                std::mem::take(&mut screen.replies),
                std::mem::take(&mut screen.outdated),
                std::mem::take(&mut screen.heard),
            ));
        }
        let read = self.read(when).await;
        for ((name, before, outdated, heard), screen) in shown.into_iter().zip(&mut self.screens) {
            for (thread, (count, _)) in before {
                if let Some((now, _)) = screen.replies.get(&thread)
                    && !outdated.contains(&thread)
                {
                    assert_eq!(count, *now, "{when}: what {name} shows of a thread without reading it: {heard:?}");
                }
            }
            screen.heard = heard;
        }
        read
    }

    fn heard(&self, name: &str) -> &[Pushed] {
        &self.screens.iter().find(|screen| screen.name == name).expect("a screen").heard
    }

    async fn review(&self, staff: &TestUser, post: PostRef, decision: ReviewDecision) {
        let request = ReviewPostRequest { post: post.into(), decision: decision.into(), ..Default::default() };
        let _: ReviewPostResponse =
            self.ctx.call("CommunityModerationService", "ReviewPost", Some(staff), &request).await.unwrap();
    }

    async fn delete_reply(&self, who: &TestUser, reply: &Reply) {
        let request = DeleteReplyRequest { reply_id: reply.id.clone(), ..Default::default() };
        let _: DeleteReplyResponse = self.ctx.call(BOARD, "DeleteReply", Some(who), &request).await.unwrap();
    }
}

fn a_reply(reply: &Reply) -> PostRef {
    PostRef { post: Some(post_ref::Post::ReplyId(reply.id.clone())), ..Default::default() }
}

fn a_thread(thread: &Thread) -> PostRef {
    PostRef { post: Some(post_ref::Post::ThreadId(thread.id.clone())), ..Default::default() }
}

/// None of these says that somebody wrote: only that numbers are to be read again.
fn only_outdated(heard: &[Pushed]) -> bool {
    heard.iter().all(|event| matches!(event, Pushed::ThreadCountsOutdated(_)))
}

async fn posts_are_counted_as_listed(they_block: bool) {
    let (mut stage, Cast { owner, writes, answers, apart, .. }) = stage(they_block).await;
    let general = stage.general.clone();
    let open = stage.ctx.thread(&owner, &general, "open", "x").await;
    let theirs = stage.ctx.thread(&writes, &general, "theirs", "x").await;
    stage.followed("two threads").await;
    assert!(stage.heard("in a block").iter().all(|event| !matches!(event, Pushed::ThreadCreated(created)
        if created.thread_id == theirs.id)));

    let reply = stage.ctx.reply(&writes, &open, "one").await;
    let now = stage.followed("a reply").await;
    assert_eq!((now["a visitor"], now["in a block"]), (1, 0));
    assert!(only_outdated(stage.heard("in a block")), "{:?}", stage.heard("in a block"));
    // Counted from where each client is: nothing is out of date for those who have the reply.
    let other = stage.ctx.reply(&answers, &open, "two").await;
    let now = stage.followed("and another").await;
    assert_eq!((now["a visitor"], now["in a block"], now["who writes"]), (2, 1, 2));
    assert!(!only_outdated(stage.heard("in a block")));
    assert!(only_outdated(stage.heard("a stranger who blocked who answers")));

    stage.ctx.reply(&answers, &theirs, "below what is not there for some").await;
    let now = stage.followed("a reply below their thread").await;
    assert_eq!((now["a visitor"], now["in a block"]), (3, 1));
    assert!(stage.heard("in a block").is_empty(), "nobody hears of a thread across a block");
    stage.ctx.reply(&apart, &open, "from the other side").await;
    let now = stage.followed("the other side replies").await;
    assert_eq!(now["a visitor"] - now["who writes"], 1);

    stage.delete_reply(&writes, &reply).await;
    stage.followed("a reply deleted").await;
    assert!(only_outdated(stage.heard("in a block")));
    stage.delete_reply(&answers, &other).await;
    stage.followed("another deleted").await;
    let delete = DeleteThreadRequest { thread_id: theirs.id.clone(), ..Default::default() };
    let _: DeleteThreadResponse = stage.ctx.call(BOARD, "DeleteThread", Some(&writes), &delete).await.unwrap();
    stage.followed("their thread deleted").await;
    assert!(stage.heard("in a block").is_empty());
}

#[tokio::test]
async fn a_reader_who_blocked_counts_the_posts_they_are_shown() {
    posts_are_counted_as_listed(true).await;
}

#[tokio::test]
async fn a_blocked_reader_counts_the_posts_they_are_shown() {
    posts_are_counted_as_listed(false).await;
}

/// A post out of public view is in the list, and the number, of its author and the staff.
#[tokio::test]
async fn hidden_posts_are_counted_for_who_lists_them() {
    let (mut stage, Cast { owner, moderator, writes, answers, .. }) = stage(true).await;
    let general = stage.general.clone();
    let open = stage.ctx.thread(&owner, &general, "open", "x").await;
    stage.ctx.mute_words(&moderator, &stage.community, &["secret"]).await;
    stage.followed("a thread").await;

    let held = stage.ctx.reply(&writes, &open, "a secret").await;
    let now = stage.followed("a reply held").await;
    assert_eq!((now["a visitor"], now["who writes"], now["a moderator"], now["who answers"]), (0, 1, 1, 0));
    for name in ["a visitor", "who answers", "in a block"] {
        assert!(stage.heard(name).is_empty(), "{name} hears of a reply held: {:?}", stage.heard(name));
    }
    stage.review(&moderator, a_reply(&held), ReviewDecision::REVIEW_DECISION_RESTORE).await;
    let now = stage.followed("it is let through").await;
    assert_eq!((now["a visitor"], now["who writes"], now["in a block"]), (1, 1, 0));
    // Reported and hidden again, then deleted while hidden.
    let mut reporters = Vec::new();
    for name in ["R1", "R2", "R3"] {
        reporters.push(stage.ctx.member(&owner, &stage.community, name).await);
    }
    let shown = stage.ctx.reply(&answers, &open, "fine").await;
    stage.followed("another reply").await;
    for reporter in &reporters {
        stage.ctx.report(reporter, SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY, &shown.id).await;
    }
    let now = stage.followed("hidden by reports").await;
    assert_eq!((now["a visitor"], now["who answers"], now["a moderator"]), (1, 2, 2));
    stage.delete_reply(&answers, &shown).await;
    let now = stage.followed("deleted while hidden").await;
    assert_eq!((now["a visitor"], now["who answers"], now["a moderator"]), (1, 1, 1));
    assert!(stage.heard("a visitor").is_empty(), "{:?}", stage.heard("a visitor"));

    // A held thread is its author's alone to count: the staff find it in the queue.
    let waits = stage.ctx.thread(&writes, &general, "secret", "x").await;
    stage.followed("a thread held").await;
    assert!(stage.heard("a visitor").is_empty() && stage.heard("in a block").is_empty());
    stage.review(&moderator, a_thread(&waits), ReviewDecision::REVIEW_DECISION_RESTORE).await;
    stage.followed("a thread let through").await;
}

/// One page of a search has threads of many communities, and its reader is something else in each.
#[tokio::test]
async fn threads_of_many_communities_are_counted_by_what_the_reader_is_in_each() {
    let ctx = start().await;
    let (owner, other) = (ctx.app.user("Owner").await, ctx.app.user("Other").await);
    let writes = ctx.app.user("Writes").await;
    let mut ids = Vec::new();
    for owns in [&owner, &other] {
        let community = ctx.public(owns).await;
        let general = ctx.general(owns, &community).await;
        for who in [&owner, &other, &writes] {
            if who.id != owns.id {
                ctx.add(owns, &community, who).await;
            }
        }
        let thread = ctx.thread(owns, &general, "open", "x").await;
        ctx.mute_words(owns, &community, &["secret"]).await;
        ctx.reply(&writes, &thread, "fine").await;
        ctx.reply(&writes, &thread, "a secret").await;
        ids.push(thread.id.parse::<uuid::Uuid>().unwrap());
    }
    for (name, who, counts) in [
        ("the staff of the first", Some(&owner), [2, 1]),
        ("the staff of the second", Some(&other), [1, 2]),
        ("who wrote", Some(&writes), [2, 2]),
        ("a visitor", None, [1, 1]),
    ] {
        let kind = SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD;
        let found = ctx.app.core.subjects.numbers_now(kind, &ids, who.map(|who| who.id)).await.unwrap();
        for (id, count) in ids.iter().zip(counts) {
            assert_eq!(found[id]["reply_count"], count, "for {name}");
            assert_eq!(ctx.replies(who, &id.to_string()).await.len(), count as usize, "listed for {name}");
        }
    }
}

/// Where nobody is named, no number says that somebody in a block wrote.
#[tokio::test]
async fn anonymous_posts_are_counted_for_everybody() {
    let (mut stage, Cast { owner, writes, apart, .. }) = stage(true).await;
    let masked = stage.ctx.channel(&owner, &stage.community, "masked", true).await;
    let thread = stage.ctx.thread(&writes, &masked, "who am I", "x").await;
    stage.ctx.reply(&writes, &thread, "me").await;
    stage.ctx.reply(&apart, &thread, "and me").await;
    let now = stage.followed("anonymous posts").await;
    assert_eq!((now["a visitor"], now["in a block"], now["who writes"]), (2, 2, 2));
    assert_eq!(stage.ctx.get_thread(Some(&apart), &thread.id).await.unwrap().reply_count_apart, 0);
}

/// Who comes to a plan: the numbers are those of the lists, and the seats a fact.
#[tokio::test]
async fn who_comes_is_counted_as_listed() {
    let (stage, Cast { owner, writes, answers, apart, .. }) = stage(false).await;
    let ctx = &stage.ctx;
    let request = CreatePlanRequest { capacity: 3, ..ctx.new_plan(&stage.community) };
    let plan = ctx.try_plan(&owner, &request).await.unwrap();
    assert_eq!((plan.counts.going, plan.places_left), (1, Some(2)));
    use Rsvp::*;
    let watcher = ctx.member(&owner, &stage.community, "Watches").await;
    ctx.answer(&writes, &plan, RSVP_GOING).await;
    ctx.answer(&answers, &plan, RSVP_GOING).await;
    ctx.answer(&watcher, &plan, RSVP_INTERESTED).await;
    // The last seats are taken, also by somebody who is not there for them.
    let queued = ctx.answer(&apart, &plan, RSVP_GOING).await;
    assert_eq!(queued.my_rsvp, RSVP_WAITLISTED);
    for (who, going) in [(None, 3), (Some(&owner), 3), (Some(&writes), 3), (Some(&apart), 2), (Some(&watcher), 3)] {
        let read = ctx.get_plan(who, &plan.id).await.unwrap();
        assert_eq!((read.counts.going, read.places_left), (going, Some(0)));
        // A visitor has no list of who comes.
        let Some(who) = who else { continue };
        for (rsvp, count) in [
            (RSVP_GOING, read.counts.going),
            (RSVP_WAITLISTED, read.counts.waitlisted),
            (RSVP_INTERESTED, read.counts.interested),
        ] {
            let request = ListPlanParticipantsRequest {
                plan_id: plan.id.clone(),
                rsvp: rsvp.into(),
                page: page(50, ""),
                ..Default::default()
            };
            let listed: ListPlanParticipantsResponse =
                ctx.plans("ListPlanParticipants", Some(who), &request).await.unwrap();
            assert_eq!(listed.participants.len() as i32, count, "{rsvp:?}");
        }
    }
    // Without a limit there is nothing left to tell.
    let request = UpdatePlanRequest { plan_id: plan.id.clone(), capacity: Some(0), ..Default::default() };
    let updated = ctx.update_plan(&owner, &request).await;
    assert_eq!((updated.places_left, updated.counts.going), (None, 4));
}

/// The push of a reply says to each who hears of it whether it is new to them, and to nobody whose it is.
#[tokio::test]
async fn a_new_reply_is_pushed_as_unread_to_everybody_but_who_wrote_it() {
    let ctx = start().await;
    let owner = ctx.app.user("owner").await;
    let community = ctx.public(&owner).await;
    let writes = ctx.member(&owner, &community, "writes").await;
    let reads = ctx.member(&owner, &community, "reads").await;
    let apart = ctx.member(&owner, &community, "apart").await;
    ctx.block(&apart, &writes).await;
    let general = ctx.general(&owner, &community).await;
    let thread = ctx.thread(&owner, &general, "みんなの", "x").await;
    let mut topic = ctx.app.listen_topic(&format!("community:{}", community.id)).await;
    let people = [Some(writes.id), Some(reads.id), Some(apart.id), None];
    let reply = ctx.reply(&writes, &thread, "とどくかな").await;
    let heard = told_unread(&mut topic, &people, &reply.id).await;
    assert_eq!(heard, [vec![false], vec![true], vec![], vec![true]]);

    // More people in a block than a push can leave out: it says so to nobody, and everybody reads.
    sqlx::query(
        "WITH crowd AS (
             INSERT INTO users (handle, display_name)
             SELECT $2 || n, 'crowd' FROM generate_series(1, $3::int) AS n RETURNING id)
         INSERT INTO user_blocks (blocker_id, blocked_id) SELECT id, $1 FROM crowd",
    )
    .bind(writes.id)
    .bind(format!("c{}_", tokuly_core::ids::random_base62(6).to_lowercase()))
    .bind(tokuly_core::realtime::MAX_EXCEPT as i32)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    // One block through the API: who is in a block with them is read anew.
    ctx.block(&writes, &ctx.app.user("last").await).await;
    let reply = ctx.reply(&writes, &thread, "おおぜい").await;
    let theirs = topic.events_for::<CommunityEvent>(&people, Duration::from_millis(500)).await;
    for events in theirs {
        let events: Vec<_> = events.into_iter().filter_map(|event| event.event).collect();
        assert!(events.iter().any(|event| matches!(event, Pushed::ReplyCreated(created)
            if created.reply_id == reply.id && !created.unread && created.reply.as_option().is_none())));
        assert!(events.iter().any(|event| matches!(event, Pushed::ThreadCountsOutdated(_))));
    }
    assert_eq!(ctx.get_thread(Some(&reads), &thread.id).await.unwrap().viewer.unread_reply_count, 2);
    assert_eq!(ctx.get_thread(Some(&apart), &thread.id).await.unwrap().viewer.unread_reply_count, 0);
}
