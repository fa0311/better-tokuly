//! The numbers beside the lists of a subject and of a comment: for whoever
//! looks, as many as the list has for them, and what a client shows after a
//! push the same as what it would read.
use std::{
    collections::{BTreeMap, HashMap},
    time::Duration,
};

use tokuly_core::prelude::*;
use tokuly_proto::engagement::{__buffa::oneof::engagement_event::Event as Pushed, *};
use tokuly_testkit::{FrameListener, TestUser};

use crate::common::{self, *};

/// How long after the last push nothing more is coming: longer than the time between two pushes of one subject.
const QUIET: Duration = Duration::from_millis(1600);

/// What a reader has of a subject: its comments, the replies of each comment, each emoji, the likes.
#[derive(Debug, Clone, Default, PartialEq)]
struct Numbers {
    comments: i64,
    replies: BTreeMap<String, i64>,
    emoji: BTreeMap<String, i64>,
    emoji_total: i64,
    likes: i64,
}

fn emoji_of(counts: &[EmojiCount]) -> BTreeMap<String, i64> {
    counts.iter().map(|count| (count.emoji.clone(), count.count)).collect()
}

/// A client that shows the subject: what it last read, and what was pushed since.
struct Screen {
    name: &'static str,
    who: Option<TestUser>,
    shows: Numbers,
    apart: Numbers,
    /// It was told to read the subject's numbers again.
    outdated: bool,
    /// What it heard since it last read.
    heard: Vec<Pushed>,
}

struct Stage {
    ctx: Ctx,
    subject: FakeSubject,
    owner: TestUser,
    topic: FrameListener,
    screens: Vec<Screen>,
}

impl Stage {
    /// The numbers as `who` is told them, and how far they say those are from everybody's.
    async fn told(&self, who: Option<&TestUser>) -> (Numbers, Numbers) {
        let read = self.ctx.engagement_of(who, &self.subject).await;
        let listed = self.ctx.comments(who, &self.subject).await;
        assert_eq!((listed.total_count, listed.total_count_apart), (read.comment_count, read.comment_count_apart));
        let reactions = &read.reactions;
        let replies = |of: fn(&Comment) -> i32| -> BTreeMap<String, i64> {
            listed.comments.iter().map(|comment| (comment.id.clone(), i64::from(of(comment)))).collect()
        };
        let apart = emoji_of(&reactions.emoji_counts_apart);
        (
            Numbers {
                comments: read.comment_count,
                replies: replies(|comment| comment.reply_count),
                emoji: emoji_of(&reactions.emoji_counts),
                emoji_total: reactions.emoji_total,
                likes: reactions.like_count,
            },
            Numbers {
                comments: read.comment_count_apart,
                replies: replies(|comment| comment.reply_count_apart),
                emoji_total: apart.values().sum(),
                emoji: apart,
                likes: reactions.like_count_apart,
            },
        )
    }

    /// How long each list is for `who`. Only the owner has one of likes.
    async fn lists(&self, who: Option<&TestUser>) -> Numbers {
        let mut numbers = Numbers::default();
        for comment in self.ctx.comments(who, &self.subject).await.comments {
            let request =
                ListRepliesRequest { comment_id: comment.id.clone(), page: page(50, ""), ..Default::default() };
            let replies: ListRepliesResponse =
                self.ctx.call("CommentService", "ListReplies", who, &request).await.unwrap();
            numbers.comments += 1 + replies.replies.len() as i64;
            numbers.replies.insert(comment.id, replies.replies.len() as i64);
        }
        for reactor in self.ctx.reactors(who, &self.subject, "").await {
            if reactor.reaction.kind == ReactionKind::REACTION_KIND_LIKE {
                numbers.likes += 1;
            } else {
                *numbers.emoji.entry(reactor.reaction.emoji.clone()).or_default() += 1;
                numbers.emoji_total += 1;
            }
        }
        numbers
    }

    async fn read(&mut self) {
        for n in 0..self.screens.len() {
            let (shows, apart) = self.told(self.screens[n].who.as_ref()).await;
            let screen = &mut self.screens[n];
            (screen.shows, screen.apart, screen.outdated) = (shows, apart, false);
            screen.heard.clear();
        }
    }

    /// What was pushed since reaches the clients, as a gateway hands it out.
    async fn receive(&mut self) {
        let people: Vec<_> = self.screens.iter().map(|screen| screen.who.as_ref().map(|who| who.id)).collect();
        let theirs = self.topic.events_for::<EngagementEvent>(&people, QUIET).await;
        for (screen, events) in self.screens.iter_mut().zip(theirs) {
            for event in events.into_iter().filter_map(|event| event.event) {
                match &event {
                    Pushed::CountersChanged(all) => {
                        screen.shows.comments = (all.comment_count + screen.apart.comments).max(0);
                        screen.shows.emoji = emoji_of(&all.reactions.emoji_counts);
                        for (emoji, apart) in &screen.apart.emoji {
                            *screen.shows.emoji.entry(emoji.clone()).or_default() += apart;
                        }
                        screen.shows.emoji.retain(|_, count| *count > 0);
                        screen.shows.emoji_total = (all.reactions.emoji_total + screen.apart.emoji_total).max(0);
                        screen.shows.likes = (all.reactions.like_count + screen.apart.likes).max(0);
                    }
                    Pushed::CountersOutdated(_) => screen.outdated = true,
                    Pushed::CommentRemoved(gone) => {
                        // A comment out of public view stays with whoever wrote it: their client reads it again.
                        let read = self.ctx.get_comment(screen.who.as_ref(), &gone.comment_id).await;
                        let own = read.ok().filter(|read| {
                            screen.who.as_ref().is_some_and(|who| who.id.to_string() == read.comment.author.user.id)
                        });
                        match (screen.shows.replies.get_mut(&gone.comment_id), own) {
                            (Some(shows), Some(own)) => {
                                *shows = own.comment.reply_count.into();
                                let apart = own.comment.reply_count_apart.into();
                                screen.apart.replies.insert(gone.comment_id.clone(), apart);
                            }
                            _ => {
                                screen.shows.replies.remove(&gone.comment_id);
                            }
                        }
                    }
                    Pushed::CommentAdded(event) if event.parent_id.is_empty() => {
                        let comment = self.ctx.get_comment(screen.who.as_ref(), &event.comment_id).await;
                        let Ok(comment) = comment else { continue };
                        let count = event.comment.as_option().map_or(comment.comment.reply_count, |c| c.reply_count);
                        screen.shows.replies.insert(event.comment_id.clone(), count.into());
                        screen.apart.replies.insert(event.comment_id.clone(), 0);
                    }
                    Pushed::CommentUpdated(event) if screen.shows.replies.contains_key(&event.comment_id) => {
                        let id = &event.comment_id;
                        let (count, apart) = match event.comment.as_option() {
                            Some(comment) => {
                                let apart = screen.apart.replies.get(id).copied().unwrap_or_default();
                                ((i64::from(comment.reply_count) + apart).max(0), apart)
                            }
                            None => {
                                let read = self.ctx.get_comment(screen.who.as_ref(), id).await.unwrap().comment;
                                (read.reply_count.into(), read.reply_count_apart.into())
                            }
                        };
                        screen.shows.replies.insert(id.clone(), count);
                        screen.apart.replies.insert(id.clone(), apart);
                    }
                    _ => {}
                }
                screen.heard.push(event);
            }
        }
    }

    /// Everyone's numbers are as long as their lists, and every client shows
    /// that without reading, unless it was told to read. Returns the number of
    /// comments and of emoji of each.
    async fn followed(&mut self, when: &str) -> HashMap<&'static str, (i64, i64)> {
        self.receive().await;
        let mut now = HashMap::new();
        for Screen { name, who, shows, outdated, .. } in &self.screens {
            let (told, _) = self.told(who.as_ref()).await;
            let mut lists = self.lists(who.as_ref()).await;
            if who.as_ref().is_none_or(|who| who.id != self.owner.id) {
                lists.likes = told.likes; // everybody's: they have no list of them
            }
            assert_eq!(told, lists, "{when}: {name}");
            if *outdated {
                assert_eq!(shows.replies, told.replies, "{when}: the replies as {name} shows them");
            } else {
                assert_eq!(*shows, told, "{when}: {name}");
            }
            now.insert(*name, (told.comments, told.emoji_total));
        }
        now
    }

    /// The client of `name` shows what it wrote from the answer: nothing is pushed of a comment held.
    fn wrote(&mut self, name: &str, comment: &Comment) {
        let screen = self.screens.iter_mut().find(|screen| screen.name == name).unwrap();
        screen.shows.replies.insert(comment.id.clone(), 0);
    }

    fn heard(&self, name: &str) -> &[Pushed] {
        &self.screens.iter().find(|screen| screen.name == name).unwrap().heard
    }

    async fn moderate(&self, method: &str, comment: &Comment) {
        let request = serde_json::json!({ "commentId": comment.id });
        let _: serde_json::Value =
            self.ctx.call("CommentModerationService", method, Some(&self.owner), &request).await.unwrap();
    }

    async fn delete(&mut self, who: &TestUser, comment: &Comment) {
        let request = DeleteCommentRequest { comment_id: comment.id.clone(), ..Default::default() };
        let _: DeleteCommentResponse =
            self.ctx.call("CommentService", "DeleteComment", Some(who), &request).await.unwrap();
        // Their client takes it away with the answer.
        let deleter = self.screens.iter_mut().find(|screen| screen.who.as_ref().is_some_and(|w| w.id == who.id));
        deleter.unwrap().shows.replies.remove(&comment.id);
    }
}

/// The owner, two who take part, one in a block with the first of them (whoever blocked whom), one who muted them.
async fn stage(they_block: bool) -> (Stage, [TestUser; 5]) {
    let ctx = common::start().await;
    let mut people = Vec::new();
    for name in ["owner", "writes", "answers", "blocked", "muted"] {
        people.push(ctx.app.user(name).await);
    }
    let [owner, writes, answers, apart, muter] = people.try_into().unwrap_or_else(|_| unreachable!());
    if they_block {
        ctx.block(&apart, &writes).await;
    } else {
        ctx.block(&writes, &apart).await;
    }
    let mute = serde_json::json!({ "user_id": muter.id, "muted_user_id": writes.id, "muted": true });
    ctx.deliver("notify.mute.changed", Some(muter.id), mute).await;
    let subject = ctx.thread(&owner, "asks");
    let topic = ctx.app.listen_topic(&subject.topic()).await;
    let screens = [
        ("a visitor", None),
        ("the owner", Some(&owner)),
        ("who writes", Some(&writes)),
        ("who answers", Some(&answers)),
        ("in a block", Some(&apart)),
        ("who muted", Some(&muter)),
    ]
    .map(|(name, who)| Screen {
        name,
        who: who.cloned(),
        shows: Numbers::default(),
        apart: Numbers::default(),
        outdated: false,
        heard: Vec::new(),
    });
    let mut stage = Stage { ctx, subject, owner: owner.clone(), topic, screens: screens.into() };
    stage.read().await;
    (stage, [owner, writes, answers, apart, muter])
}

async fn comments_are_counted_as_listed(they_block: bool) {
    let (mut stage, [owner, writes, answers, apart, _]) = stage(they_block).await;

    let theirs = stage.ctx.comment(&writes, &stage.subject, "first").await;
    let now = stage.followed("one comments").await;
    assert_eq!((now["a visitor"].0, now["in a block"].0), (1, 0));
    assert!(
        stage.heard("in a block").iter().all(|event| matches!(event, Pushed::CountersOutdated(_))),
        "nobody hears of a comment across a block: {:?}",
        stage.heard("in a block")
    );
    // Not read again on purpose: what follows is counted from where each client is.
    let other = stage.ctx.comment(&answers, &stage.subject, "second").await;
    stage.followed("and another").await;
    stage.read().await;

    stage.ctx.reply(&answers, &theirs.id, "under what is not there for some").await;
    let now = stage.followed("a reply below it").await;
    assert_eq!((now["a visitor"].0, now["in a block"].0), (3, 1));
    stage.read().await;
    let reply = stage.ctx.reply(&writes, &other.id, "their reply").await;
    let now = stage.followed("their reply below another").await;
    assert_eq!((now["a visitor"].0, now["in a block"].0), (4, 1));
    // The next reply is counted right by whoever does not see the last.
    stage.read().await;
    stage.ctx.reply(&owner, &other.id, "one more").await;
    let now = stage.followed("one more reply").await;
    assert_eq!((now["a visitor"].0, now["in a block"].0), (5, 2));
    stage.read().await;

    for (comment, name) in [(&reply, "the reply"), (&theirs, "the comment"), (&other, "the other's comment")] {
        for method in ["HideComment", "ApproveComment"] {
            stage.moderate(method, comment).await;
            stage.followed(&format!("{name}: {method}")).await;
            stage.read().await;
        }
    }
    // Who is in a block writes themselves; then what was written goes.
    stage.ctx.reply(&apart, &other.id, "from the other side").await;
    let now = stage.followed("the other side replies").await;
    assert_eq!(now["a visitor"].0 - now["who writes"].0, 1);
    stage.read().await;
    for (who, comment) in [(&writes, &reply), (&writes, &theirs), (&answers, &other)] {
        stage.delete(who, comment).await;
        stage.followed("deleted").await;
        stage.read().await;
    }
}

/// What waits for a review is counted for who wrote it, and for nobody else.
#[tokio::test]
async fn a_comment_held_is_counted_for_who_wrote_it() {
    let (mut stage, [owner, writes, answers, _, _]) = stage(true).await;
    let other = stage.ctx.comment(&answers, &stage.subject, "in public view").await;
    stage.followed("one comment").await;
    stage.read().await;
    stage.ctx.set_rules(&owner, true, false, &[]).await;
    let held = stage.ctx.comment(&writes, &stage.subject, "waits").await;
    stage.wrote("who writes", &held);
    let now = stage.followed("a comment held").await;
    assert_eq!((now["who writes"].0, now["a visitor"].0, now["in a block"].0), (2, 1, 1));
    assert!(stage.heard("a visitor").is_empty() && stage.heard("in a block").is_empty(), "nobody else hears of it");
    stage.read().await;
    let held_reply = stage.ctx.reply(&writes, &other.id, "waits too").await;
    let now = stage.followed("a reply held").await;
    assert_eq!((now["who writes"].0, now["a visitor"].0), (3, 1));
    assert!(stage.heard("a visitor").is_empty(), "nobody else hears of it: {:?}", stage.heard("a visitor"));
    stage.read().await;
    // The comment it is under goes out of view and comes back.
    for method in ["HideComment", "ApproveComment"] {
        stage.moderate(method, &other).await;
        stage.followed(&format!("above a held reply: {method}")).await;
        stage.read().await;
    }
    for comment in [&held, &held_reply] {
        stage.moderate("ApproveComment", comment).await;
        stage.followed("approved").await;
        stage.read().await;
    }
    let again = stage.ctx.comment(&answers, &stage.subject, "waits as well").await;
    stage.wrote("who answers", &again);
    stage.followed("another held").await;
    stage.read().await;
    stage.delete(&answers, &again).await;
    stage.followed("a held one deleted").await;
    stage.read().await;
}

#[tokio::test]
async fn a_reader_who_blocked_counts_the_comments_they_are_shown() {
    comments_are_counted_as_listed(true).await;
}

#[tokio::test]
async fn a_blocked_reader_counts_the_comments_they_are_shown() {
    comments_are_counted_as_listed(false).await;
}

#[tokio::test]
async fn reactions_are_counted_as_listed() {
    let (mut stage, [owner, writes, answers, apart, _]) = stage(false).await;
    let subject = stage.subject.subject_ref();
    stage.ctx.react(&writes, subject.clone(), emoji("🎉")).await;
    let now = stage.followed("one reacts").await;
    assert_eq!((now["a visitor"].1, now["in a block"].1, now["who muted"].1), (1, 0, 0));
    for name in ["in a block", "who muted"] {
        assert!(stage.heard(name).iter().all(|event| matches!(event, Pushed::CountersOutdated(_))), "{name}");
    }
    assert!(stage.heard("a visitor").iter().any(|event| matches!(event, Pushed::ReactionAdded(_))));
    stage.read().await;
    // Several at once are told of together.
    stage.ctx.react(&answers, subject.clone(), emoji("🎉")).await;
    stage.ctx.react(&writes, subject.clone(), emoji("👀")).await;
    stage.ctx.react(&apart, subject.clone(), emoji("👀")).await;
    stage.ctx.react(&writes, subject.clone(), like()).await;
    stage.ctx.react(&answers, subject.clone(), like()).await;
    let now = stage.followed("many react at once").await;
    assert_eq!((now["a visitor"].1, now["in a block"].1, now["who writes"].1), (4, 2, 3));
    stage.read().await;
    // The owner has a list of the likes: it is as long as their number.
    let mute = serde_json::json!({ "user_id": owner.id, "muted_user_id": writes.id, "muted": true });
    stage.ctx.deliver("notify.mute.changed", Some(owner.id), mute).await;
    stage.read().await;
    let theirs = stage.ctx.engagement_of(Some(&owner), &stage.subject).await.reactions;
    let for_all = stage.ctx.engagement_of(None, &stage.subject).await.reactions;
    assert_eq!((theirs.like_count, for_all.like_count), (1, 2));
    stage.followed("the owner muted one of them").await;

    let undo = RemoveReactionRequest { subject: subject.clone().into(), ..Default::default() };
    let _: RemoveReactionResponse =
        stage.ctx.call("ReactionService", "RemoveReaction", Some(&writes), &undo).await.unwrap();
    let now = stage.followed("all taken back").await;
    assert_eq!((now["a visitor"].1, now["in a block"].1), (2, 2));
    stage.read().await;
    stage.ctx.deliver("identity.user.deleted", None, serde_json::json!({ "user_id": answers.id })).await;
    stage.followed("an account erased").await;
}

/// A push that was to follow, when another has told everything before its time, tells nothing: to who is in a block
/// with a commenter it would be everybody's numbers, without a word that theirs moved otherwise.
#[tokio::test]
async fn a_push_with_nothing_left_to_tell_is_not_sent() {
    let (mut stage, [_, writes, answers, ..]) = stage(true).await;
    // The first is told of at once, the second when the quiet time after it is over.
    stage.ctx.comment(&answers, &stage.subject, "first").await;
    stage.ctx.comment(&answers, &stage.subject, "second").await;
    // The quiet time ends before whoever waits for it has woken: the third is told of at once, with the second.
    let quiet = format!("engagement:push:lead:{}:{}", stage.subject.kind as i32, stage.subject.id);
    assert!(stage.ctx.app.core.cache.exists(&quiet).await.unwrap());
    stage.ctx.app.core.cache.del(&quiet).await.unwrap();
    stage.ctx.comment(&writes, &stage.subject, "third").await;
    let now = stage.followed("three comments").await;
    assert_eq!((now["a visitor"].0, now["in a block"].0), (3, 2));

    let after = stage.heard("in a block").iter().skip_while(|event| !matches!(event, Pushed::CountersOutdated(_)));
    let after: Vec<_> = after.filter(|event| matches!(event, Pushed::CountersChanged(_))).collect();
    assert!(after.is_empty(), "everybody's numbers after the word to read again: {after:?}");
    let blocked = stage.screens.iter().find(|screen| screen.name == "in a block").unwrap();
    assert!(blocked.shows.comments <= 2, "a comment across the block is counted before they read again");
}

/// An emoji only people who are not there for the reader used is not listed, yet the limit counts it.
#[tokio::test]
async fn the_limit_counts_every_emoji_and_the_list_only_those_there() {
    let (stage, [_, writes, answers, apart, _]) = stage(false).await;
    let subject = stage.subject.subject_ref();
    stage.ctx.react(&writes, subject.clone(), emoji("🎉")).await;
    stage.ctx.react(&answers, subject, emoji("👀")).await;
    let summary = stage.ctx.engagement_of(Some(&apart), &stage.subject).await.reactions;
    assert_eq!(emoji_of(&summary.emoji_counts), BTreeMap::from([("👀".to_owned(), 1)]));
    assert_eq!((summary.distinct_emoji, summary.emoji_total), (2, 1));
}

/// Other domains keep copies of the number of comments and ask for the reader's distance.
#[tokio::test]
async fn copies_of_the_number_of_comments_come_to_the_same() {
    let (stage, [_, writes, answers, apart, _]) = stage(true).await;
    stage.ctx.comment(&writes, &stage.subject, "one").await;
    stage.ctx.comment(&answers, &stage.subject, "two").await;
    let stored = stage.ctx.threads.counter(stage.subject.id, "comment_count");
    let kind = stage.subject.kind;
    for who in [None, Some(&apart), Some(&answers)] {
        let id = stage.subject.id;
        let theirs =
            stage.ctx.app.core.comment_counts.apart(who.map(|who| who.id), kind, &[id, Uuid::now_v7()]).await.unwrap();
        assert_eq!(theirs.of(id, stored), stage.ctx.engagement_of(who, &stage.subject).await.comment_count);
    }
}
