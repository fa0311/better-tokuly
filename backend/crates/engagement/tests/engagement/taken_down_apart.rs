//! A comment and a reply are taken down by themselves, before what they hang on is, while it is, or after: each is there
//! exactly while nothing in its chain is down, and all of it is as it was once every takedown is reversed.
use std::collections::VecDeque;

use crate::common;

use common::*;
use futures::{StreamExt, stream};
use tokuly_media::testing::{hand_taken_down_over, keep_taken_down, put_back, ready_image};
use tokuly_proto::{common::SubjectType, engagement::*, media::AssetPurpose};
use tokuly_testkit::{Takedown, TestUser};
use uuid::Uuid;

/// When a row was written last, and the marks of a takedown on an upload that is back.
const BUT: &[&str] = &["comments.updated_at", "subject_stats.updated_at", "media_asset_holders.created_at"];

/// Scenes at the same time.
const AT_ONCE: usize = 6;

const VIDEO: usize = 0;
const COMMENT: usize = 1;
const REPLY: usize = 2;

struct Late {
    topic: &'static str,
    data: serde_json::Value,
    action_id: Uuid,
    decided_at: chrono::DateTime<chrono::Utc>,
}

/// A video, a comment on it with a picture, a reply to that with one, and what hangs on each.
struct Scene<'a> {
    ctx: &'a Ctx,
    reader: &'a TestUser,
    video: FakeSubject,
    ids: [String; 3],
    pictures: [Uuid; 2],
    /// By the thing taken down.
    takedowns: [Option<Takedown>; 3],
    /// Events that a domain has yet to handle: engagement's and media's.
    late: VecDeque<Late>,
    /// What was decided (`+`) and heard, for the message of a failure.
    heard: Vec<String>,
}

impl<'a> Scene<'a> {
    async fn new(ctx: &'a Ctx, people: [&'a TestUser; 3]) -> Self {
        let [owner, author, reader] = people;
        let video = ctx.video(owner, "動画");
        let mut pictures = Vec::new();
        for user in [author, reader] {
            let picture = ready_image(&ctx.app.core, user.id, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE);
            pictures.push(picture.await.unwrap().id);
        }
        let write = async |user: &TestUser, request: CreateCommentRequest| {
            let made: CreateCommentResponse =
                ctx.call("CommentService", "CreateComment", Some(user), &request).await.unwrap();
            made.comment.id.clone()
        };
        let request = CreateCommentRequest {
            subject: video.subject_ref().into(),
            text: "コメント".into(),
            image_asset_id: pictures[0].to_string(),
            ..Default::default()
        };
        let comment = write(author, request).await;
        let request = CreateCommentRequest {
            parent_id: comment.clone(),
            text: format!("@{} 返信", owner.handle),
            image_asset_id: pictures[1].to_string(),
            ..Default::default()
        };
        let reply = write(reader, request).await;
        // One that answers the reply, and stays when that goes.
        ctx.reply(author, &reply, "返信の返信").await;
        for id in [&comment, &reply] {
            ctx.react(owner, comment_ref(id), like()).await;
        }
        ctx.react(reader, video.subject_ref(), like()).await;
        Self {
            ctx,
            reader,
            ids: [video.id.to_string(), comment, reply],
            video,
            pictures: [pictures[0], pictures[1]],
            takedowns: [None, None, None],
            late: VecDeque::new(),
            heard: Vec::new(),
        }
    }

    async fn rows(&self) -> Vec<std::collections::BTreeMap<String, std::collections::BTreeSet<String>>> {
        let mut rows = Vec::new();
        for id in self.ids.iter().cloned().chain(self.pictures.iter().map(Uuid::to_string)) {
            let mut naming = self.ctx.app.rows_naming(&id, BUT).await;
            naming.remove("media_assets");
            rows.push(naming);
        }
        rows
    }

    /// Takes the thing down, or reverses that when it is down.
    async fn decide(&mut self, what: usize) {
        let core = &self.ctx.app.core;
        let Some(takedown) = self.takedowns[what].take() else {
            let kind = [SubjectType::SUBJECT_TYPE_VIDEO, SubjectType::SUBJECT_TYPE_COMMENT][usize::from(what > 0)];
            let takedown = self.ctx.app.take_down(kind, &self.ids[what]).await;
            for handed in &takedown.handed_over {
                hand_taken_down_over(core, handed).await.unwrap();
            }
            keep_taken_down(core, takedown.action_id, &takedown.holders).await.unwrap();
            if what == VIDEO {
                self.ctx.videos.update(self.video.id, |video| video.audience = Audience::Nobody);
            }
            self.decided("admin.content.removed", takedown.removed.clone(), takedown.action_id).await;
            self.takedowns[what] = Some(takedown);
            return;
        };
        let reversal = self.ctx.app.end_takedown(&takedown).await;
        let above_is_down = (0..what).any(|above| self.takedowns[above].is_some());
        assert_eq!(
            (!reversal.given_back.is_empty(), !reversal.handed_over.is_empty()),
            (!above_is_down, above_is_down)
        );
        for handed in &reversal.handed_over {
            hand_taken_down_over(core, handed).await.unwrap();
        }
        if above_is_down {
            return;
        }
        if what == VIDEO {
            self.ctx.videos.update(self.video.id, |video| video.audience = Audience::Everyone);
        }
        self.decided("admin.content.restored", takedown.restored.clone(), takedown.action_id).await;
    }

    fn which(&self, data: &serde_json::Value) -> usize {
        self.ids.iter().position(|id| data["subject_id"] == *id).unwrap()
    }

    async fn decided(&mut self, topic: &'static str, data: serde_json::Value, action_id: Uuid) {
        self.heard.push(format!("+{} {}", &topic[14..], self.which(&data)));
        self.late.push_back(Late { topic, data, action_id, decided_at: chrono::Utc::now() });
        // `event_id_at` is right to the millisecond only.
        tokio::time::sleep(std::time::Duration::from_millis(3)).await;
    }

    async fn hear(&mut self, at: usize) {
        let Some(Late { topic, data, action_id, decided_at }) = self.late.remove(at) else { return };
        self.heard.push(format!("{} {}", &topic[14..], self.which(&data)));
        if topic == "admin.content.restored" {
            put_back(&self.ctx.app.core, action_id).await.unwrap();
        }
        for _ in 0..2 {
            self.ctx.deliver_at(topic, data.clone(), decided_at).await;
        }
    }

    /// What a reader finds, and the files that something shows.
    async fn is_seen(&self, order: &[usize]) {
        for what in [COMMENT, REPLY] {
            let up = (0..=what).all(|one| self.takedowns[one].is_none());
            let found = self.ctx.get_comment(Some(self.reader), &self.ids[what]).await;
            assert_eq!(found.is_ok(), up, "{order:?}: {what}, {:?}", found.err());
            let shown: bool = sqlx::query_scalar("SELECT held_at IS NULL FROM media_assets WHERE id = $1")
                .bind(self.pictures[what - 1])
                .fetch_one(&self.ctx.app.core.db)
                .await
                .unwrap();
            assert_eq!(shown, up, "{order:?}: the picture of {what}");
        }
        if self.takedowns[VIDEO].is_none() {
            let up = |what: usize| (0..=what).all(|one| self.takedowns[one].is_none());
            // The reply to the reply hangs on the comment.
            let count = i64::from(up(COMMENT)) * 2 + i64::from(up(REPLY));
            assert_eq!(self.ctx.engagement_of(Some(self.reader), &self.video).await.comment_count, count, "{order:?}");
            assert_eq!(self.ctx.videos.counter(self.video.id, "comment_count"), count, "{order:?}");
        }
    }
}

/// Every order in which three things are each taken down and given back.
fn orders() -> Vec<Vec<usize>> {
    fn go(left: [usize; 3], so_far: &mut Vec<usize>, all: &mut Vec<Vec<usize>>) {
        if left == [0; 3] {
            all.push(so_far.clone());
        }
        for what in 0..3 {
            if left[what] > 0 {
                let mut left = left;
                left[what] -= 1;
                so_far.push(what);
                go(left, so_far, all);
                so_far.pop();
            }
        }
    }
    let mut all = Vec::new();
    go([2; 3], &mut Vec::new(), &mut all);
    assert_eq!(all.len(), 90);
    all
}

/// The video domain keeps the videos themselves; it is not here.
fn keeps_videos(ctx: &Ctx) {
    ctx.app.core.takedowns.register_kept_by_domain(SubjectType::SUBJECT_TYPE_VIDEO);
}

/// New ones for every scene: an account may make only so many requests a minute.
async fn people(ctx: &Ctx) -> [TestUser; 3] {
    [ctx.app.user("owner").await, ctx.app.user("author").await, ctx.app.user("reader").await]
}

#[tokio::test]
async fn each_is_there_exactly_while_nothing_it_hangs_on_is_down() {
    let ctx = start().await;
    let ctx = &ctx;
    keeps_videos(ctx);
    let run = async |order: Vec<usize>| {
        let [owner, author, reader] = &people(ctx).await;
        let mut scene = Scene::new(ctx, [owner, author, reader]).await;
        let before = scene.rows().await;
        for what in &order {
            scene.decide(*what).await;
            scene.hear(0).await;
            scene.is_seen(&order).await;
        }
        assert_eq!(scene.rows().await, before, "{order:?}");
    };
    stream::iter(orders()).for_each_concurrent(AT_ONCE, run).await;
}

/// The domains hear of the decisions late, and of different things in any order.
#[tokio::test]
async fn all_of_it_comes_back_however_late_the_domains_are() {
    let ctx = start().await;
    let ctx = &ctx;
    keeps_videos(ctx);
    let run = async |(seed, order): (usize, Vec<usize>)| {
        let [owner, author, reader] = &people(ctx).await;
        let mut scene = Scene::new(ctx, [owner, author, reader]).await;
        let before = scene.rows().await;
        // Of one thing in order, as the outbox delivers them.
        let next = |scene: &Scene, wish: usize| {
            let wish = wish % scene.late.len();
            let subject = &scene.late[wish].data["subject_id"];
            scene.late.iter().position(|late| late.data["subject_id"] == *subject).unwrap()
        };
        for (step, what) in order.iter().enumerate() {
            scene.decide(*what).await;
            if scene.late.len() > 1 + (seed + step) % 3 {
                scene.hear(next(&scene, seed / 3 + step)).await;
            }
        }
        while !scene.late.is_empty() {
            scene.hear(next(&scene, seed)).await;
        }
        scene.is_there(&order).await;
        assert_eq!(scene.rows().await, before, "{seed}: {order:?}: {:?}", scene.heard);
    };
    stream::iter(orders().into_iter().enumerate()).for_each_concurrent(AT_ONCE, run).await;
}

impl Scene<'_> {
    async fn is_there(&self, order: &[usize]) {
        for id in &self.ids[1..] {
            let found = self.ctx.get_comment(Some(self.reader), id).await;
            assert!(found.is_ok(), "{order:?}: {:?}, {:?}", self.heard, found.err());
        }
    }
}

/// The pin of a comment ends with its takedown, also when it waits for the video: another comment has it by then.
#[tokio::test]
async fn a_pinned_comment_that_waited_for_its_video_does_not_push_the_pinned_one_out() {
    let ctx = start().await;
    keeps_videos(&ctx);
    let [owner, author, reader] = &people(&ctx).await;
    let scene = Scene::new(&ctx, [owner, author, reader]).await;
    let pin = async |id: &str| {
        let request = PinCommentRequest { comment_id: id.to_owned(), ..Default::default() };
        let _: PinCommentResponse = ctx.call("CommentService", "PinComment", Some(owner), &request).await.unwrap();
    };
    pin(&scene.ids[COMMENT]).await;
    let other = ctx.comment(author, &scene.video, "つぎの固定").await;
    let take = async |kind: SubjectType, id: &str| {
        let takedown = ctx.app.take_down(kind, id).await;
        ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
        takedown
    };
    let of_comment = take(SubjectType::SUBJECT_TYPE_COMMENT, &scene.ids[COMMENT]).await;
    pin(&other.id).await;
    let of_video = take(SubjectType::SUBJECT_TYPE_VIDEO, &scene.ids[VIDEO]).await;
    assert!(ctx.app.end_takedown(&of_comment).await.handed_over.len() == 1);
    // Its removal was announced, and nothing else says that it is back.
    let back = ctx.app.end_takedown(&of_video).await.given_back.remove(0);
    assert_eq!(back.with, [scene.ids[COMMENT].parse::<Uuid>().unwrap()]);
    ctx.deliver("admin.content.restored", None, of_video.restored.clone()).await;
    let pinned = async |id: &str| ctx.get_comment(Some(reader), id).await.unwrap().comment.pinned;
    assert_eq!((pinned(&other.id).await, pinned(&scene.ids[COMMENT]).await), (true, false));
}

/// The video is taken down in the moment in which its comment is put back.
#[tokio::test]
async fn a_comment_that_is_being_put_back_goes_down_with_its_video_and_comes_back_with_it() {
    let ctx = start().await;
    keeps_videos(&ctx);
    let [owner, author, reader] = &people(&ctx).await;
    let scene = Scene::new(&ctx, [owner, author, reader]).await;
    let of_comment = ctx.app.take_down(SubjectType::SUBJECT_TYPE_COMMENT, &scene.ids[COMMENT]).await;
    ctx.deliver("admin.content.removed", None, of_comment.removed.clone()).await;
    ctx.app.reverse_takedown(&of_comment).await;

    let mut putting_back = ctx.app.core.db.begin().await.unwrap();
    let holder: i32 = sqlx::query_scalar("SELECT pg_backend_pid()").fetch_one(&mut *putting_back).await.unwrap();
    let back = tokuly_core::takedown::put_back(&mut putting_back, of_comment.action_id, "engagement", &[]).await;
    assert!(back.unwrap() > 0);
    let commit = async {
        ctx.app.once_blocked(&[holder], 1).await;
        putting_back.commit().await.unwrap();
    };
    let (of_video, ()) = tokio::join!(ctx.app.take_down(SubjectType::SUBJECT_TYPE_VIDEO, &scene.ids[VIDEO]), commit);
    ctx.deliver("admin.content.removed", None, of_video.removed.clone()).await;
    ctx.deliver("admin.content.restored", None, of_comment.restored.clone()).await;
    assert!(ctx.get_comment(Some(reader), &scene.ids[COMMENT]).await.is_err());
    ctx.app.reverse_takedown(&of_video).await;
    ctx.deliver("admin.content.restored", None, of_video.restored.clone()).await;
    for id in &scene.ids[1..] {
        assert!(ctx.get_comment(Some(reader), id).await.is_ok(), "{id} is lost");
    }
}

/// Two moderators, one at the comment and one at the video, in the same moment.
#[tokio::test]
async fn what_two_moderators_decide_at_once_leaves_one_holder() {
    let ctx = start().await;
    keeps_videos(&ctx);
    let (comments, videos) = (SubjectType::SUBJECT_TYPE_COMMENT, SubjectType::SUBJECT_TYPE_VIDEO);
    for _ in 0..8 {
        let [owner, author, reader] = &people(&ctx).await;
        let scene = Scene::new(&ctx, [owner, author, reader]).await;
        let before = scene.rows().await;
        let holders = async || -> i64 {
            sqlx::query_scalar(
                "SELECT count(*) FROM content_takedown_rows WHERE table_name = 'comments' AND NOT is_link AND data ->> 'id' = $1",
            )
            .bind(&scene.ids[COMMENT])
            .fetch_one(&ctx.app.core.db)
            .await
            .unwrap()
        };
        let (of_comment, of_video) = tokio::join!(
            ctx.app.take_down(comments, &scene.ids[COMMENT]),
            ctx.app.take_down(videos, &scene.ids[VIDEO])
        );
        assert_eq!(holders().await, 1);
        for takedown in [&of_video, &of_comment] {
            for handed in &takedown.handed_over {
                hand_taken_down_over(&ctx.app.core, handed).await.unwrap();
            }
            keep_taken_down(&ctx.app.core, takedown.action_id, &takedown.holders).await.unwrap();
            ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
        }
        let (comment, video) = tokio::join!(ctx.app.end_takedown(&of_comment), ctx.app.end_takedown(&of_video));
        assert_eq!(holders().await, 1);
        assert!(!video.given_back.is_empty());
        for (takedown, reversal) in [(&of_comment, comment), (&of_video, video)] {
            for handed in &reversal.handed_over {
                hand_taken_down_over(&ctx.app.core, handed).await.unwrap();
            }
            if !reversal.given_back.is_empty() {
                put_back(&ctx.app.core, takedown.action_id).await.unwrap();
                ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
            }
        }
        assert_eq!(holders().await, 0);
        assert_eq!(scene.rows().await, before);
    }
}

/// A reply that answers another one is taken down after that and comes back after it: it answers it again.
#[tokio::test]
async fn a_reply_answers_the_other_one_again_whichever_comes_back_last() {
    let ctx = start().await;
    keeps_videos(&ctx);
    let [owner, author, reader] = &people(&ctx).await;
    let scene = Scene::new(&ctx, [owner, author, reader]).await;
    let answers = async || -> Vec<(String, Option<String>)> {
        sqlx::query_as("SELECT id::text, reply_to_id::text FROM comments WHERE parent_id = $1::uuid ORDER BY id")
            .bind(&scene.ids[COMMENT])
            .fetch_all(&ctx.app.core.db)
            .await
            .unwrap()
    };
    let before = answers().await;
    let (answer, _) = before.iter().find(|(_, to)| to.as_ref() == Some(&scene.ids[REPLY])).unwrap();
    for order in [[0, 1, 0, 1], [0, 1, 1, 0], [1, 0, 0, 1], [1, 0, 1, 0]] {
        let mut taken = [None, None];
        for what in order {
            let Some(takedown) = taken[what].take() else {
                let id = [&scene.ids[REPLY], answer][what];
                let takedown = ctx.app.take_down(SubjectType::SUBJECT_TYPE_COMMENT, id).await;
                ctx.deliver("admin.content.removed", None, takedown.removed.clone()).await;
                taken[what] = Some(takedown);
                continue;
            };
            ctx.app.reverse_takedown(&takedown).await;
            ctx.deliver("admin.content.restored", None, takedown.restored.clone()).await;
        }
        assert_eq!(answers().await, before, "{order:?}");
    }
}
