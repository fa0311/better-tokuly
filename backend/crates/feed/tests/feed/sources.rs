//! Entries about content made from something else (a short from a clip): they
//! are shown to whom that reaches when the feed is read, not when the entry
//! was written.
use std::{
    collections::{HashMap, HashSet},
    sync::{Arc, RwLock},
};

use chrono::{Duration, Utc};
use tokuly_core::{
    AppResult,
    outbound::{ActivityAudience, ActivityEntry},
    subject::{Seen, SubjectInfo, SubjectResolver},
};
use tokuly_proto::{common::SubjectType, feed::*};
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

/// Stands in for the shorts domain: the shorts whose clip is closed or
/// restricted, each with the accounts it still reaches.
#[derive(Default)]
struct Shorts(RwLock<HashMap<Uuid, HashSet<Uuid>>>);

impl Shorts {
    fn close(&self, short: Uuid, still: &[&TestUser]) {
        self.0.write().unwrap().insert(short, still.iter().map(|user| user.id).collect());
    }

    fn open_all(&self) {
        self.0.write().unwrap().clear();
    }
}

#[async_trait::async_trait]
impl SubjectResolver for Shorts {
    async fn resolve(&self, _id: &str, _viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        unreachable!("the feed asks for a page at once")
    }

    fn follows_a_source(&self) -> bool {
        true
    }

    async fn seen_among(&self, ids: &[Uuid], _viewer: Option<Uuid>) -> AppResult<Seen> {
        // All of them: what the source withholds is asked for on its own.
        Ok(ids.iter().map(|id| (*id, Uuid::nil())).collect())
    }

    async fn withheld_by_source(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashSet<Uuid>> {
        let closed = self.0.read().unwrap();
        let reaches = |still: &HashSet<Uuid>| viewer.is_some_and(|viewer| still.contains(&viewer));
        Ok(ids.iter().filter(|id| closed.get(id).is_some_and(|still| !reaches(still))).copied().collect())
    }
}

async fn start_with_shorts() -> (Ctx, Arc<Shorts>) {
    let ctx = start().await;
    let shorts = Arc::new(Shorts::default());
    ctx.app.core.subjects.register(SubjectType::SUBJECT_TYPE_SHORT, shorts.clone());
    (ctx, shorts)
}

fn short(user: &TestUser, id: Uuid) -> ActivityEntry {
    entry(user, "short.published", ActivityAudience::Friends)
        .subject(SubjectType::SUBJECT_TYPE_SHORT, id)
        .path(tokuly_core::pages::SHORT.path(id))
        .image("https://media.example/cover.webp")
        .at(35.0, 139.0)
}

fn heads(cards: &[ActivityCard]) -> Vec<String> {
    cards.iter().map(|card| card.activity.as_option().unwrap().id.clone()).collect()
}

async fn tray(ctx: &Ctx, user: &TestUser) -> usize {
    let tray: GetMapStoryTrayResponse =
        ctx.call(STORIES, "GetMapStoryTray", Some(user), &GetMapStoryTrayRequest::default()).await.unwrap();
    tray.entries.len()
}

async fn reels(ctx: &Ctx, user: &TestUser) -> ListMapStoriesResponse {
    ctx.call(STORIES, "ListMapStories", Some(user), &ListMapStoriesRequest::default()).await.unwrap()
}

async fn mark_seen(ctx: &Ctx, user: &TestUser, entry: Uuid) -> i32 {
    let request = MarkMapStorySeenRequest { activity_ids: vec![entry.to_string()], ..Default::default() };
    let seen: MarkMapStorySeenResponse = ctx.call(STORIES, "MarkMapStorySeen", Some(user), &request).await.unwrap();
    seen.marked_count
}

/// Everywhere an entry is shown it goes when its content no longer reaches the
/// reader (the source closed, or became age-restricted and they are a minor),
/// stays for whom it still reaches and for its author, and comes back.
#[tokio::test]
async fn an_entry_goes_from_every_list_while_its_content_is_kept_from_the_reader() {
    let (ctx, shorts) = start_with_shorts().await;
    let (author, adult, minor) =
        (ctx.app.user("author").await, ctx.app.user("adult").await, ctx.app.user("minor").await);
    ctx.befriend(&author, &adult).await;
    ctx.befriend(&author, &minor).await;
    let id = Uuid::now_v7();
    let posted = ctx.record(short(&author, id), 30).await;

    let shown_everywhere = async |user: &TestUser, shown: bool| {
        let mine = |cards: &[ActivityCard]| heads(cards).contains(&posted.to_string());
        assert_eq!(mine(&ctx.friends_feed(user).await), shown, "friends' feed, which the map's happenings read");
        assert_eq!(mine(&ctx.home_feed(user).await), shown, "home feed");
        let profile = ctx.profile(Some(user), author.id).await.unwrap();
        assert_eq!(ids(&profile).contains(&posted.to_string()), shown, "profile");
        assert_eq!(reels(&ctx, user).await.reels.len(), usize::from(shown), "map stories");
        assert_eq!(tray(&ctx, user).await, usize::from(shown), "tray, with its picture");
        let map: ListHappeningsResponse = ctx
            .call("tokuly.feed.v1.HappeningService", "ListHappenings", Some(user), &ListHappeningsRequest::default())
            .await
            .unwrap();
        assert_eq!(map.happenings.len(), usize::from(shown), "the map");
    };
    shown_everywhere(&adult, true).await;
    shown_everywhere(&minor, true).await;

    shorts.close(id, &[&adult]);
    shown_everywhere(&adult, true).await;
    shown_everywhere(&minor, false).await;
    assert_eq!(mark_seen(&ctx, &minor, posted).await, 0, "nothing they could have watched");
    // The author keeps it, though it does not reach them either.
    assert_eq!(ids(&ctx.my_log(&author).await), ids(&ctx.profile(Some(&author), author.id).await.unwrap()));
    assert!(ids(&ctx.my_log(&author).await).contains(&posted.to_string()));
    assert!(reels(&ctx, &author).await.my_reel.is_set());

    shorts.close(id, &[]);
    shown_everywhere(&adult, false).await;
    shorts.open_all();
    shown_everywhere(&adult, true).await;
    shown_everywhere(&minor, true).await;
    assert_eq!(mark_seen(&ctx, &minor, posted).await, 1);
}

/// A withheld entry takes nothing with it: not the older ones of its burst,
/// not those that only it connected to a newer one, and no place on a page.
#[tokio::test]
async fn what_is_withheld_hides_nothing_else_and_leaves_no_gap() {
    let (ctx, shorts) = start_with_shorts().await;
    let (author, reader) = (ctx.app.user("author").await, ctx.app.user("reader").await);
    ctx.befriend(&author, &reader).await;
    let feed = async |limit: i32, cursor: &str| {
        let request = ListFriendsActivityRequest {
            page: page(limit, cursor).into(),
            kind_prefix: "short".into(),
            ..Default::default()
        };
        let got: ListFriendsActivityResponse =
            ctx.call(ACTIVITY, "ListFriendsActivity", Some(&reader), &request).await.unwrap();
        let next = got.page.as_option().unwrap().next_cursor.clone();
        (heads(&got.cards), got.cards.iter().map(|card| card.count).collect::<Vec<_>>(), next)
    };
    // 50 minutes apart: one burst (the window is an hour).
    let at = Utc::now() - Duration::hours(10);
    let mut posted = Vec::new();
    for n in 0..5 {
        let id = Uuid::now_v7();
        posted.push((id, ctx.record_at(short(&author, id), at - Duration::minutes(50 * n)).await.to_string()));
    }
    let entry = |n: usize| posted[n].1.clone();
    assert_eq!(feed(10, "").await.0, [entry(0)]);

    // The newest: the burst starts with the next one.
    shorts.close(posted[0].0, &[]);
    let (cards, counts, _) = feed(10, "").await;
    assert_eq!((cards, counts), (vec![entry(1)], vec![4]));
    // One in the middle: what is left on either side of it is 100 minutes apart.
    shorts.open_all();
    shorts.close(posted[2].0, &[]);
    let (cards, counts, _) = feed(10, "").await;
    assert_eq!((cards, counts), (vec![entry(0), entry(3)], vec![2, 2]));
    // The same across a page's edge.
    let (first, _, next) = feed(1, "").await;
    let (second, counts, _) = feed(1, &next).await;
    assert_eq!((first, second, counts), (vec![entry(0)], vec![entry(3)], vec![2]));

    // More withheld than a page holds: the page is full all the same, and ends where the list does.
    let mut open = Vec::new();
    for n in 0..12 {
        let id = Uuid::now_v7();
        let entry = ctx.record_at(short(&author, id), at - Duration::hours(24 + 2 * n)).await.to_string();
        if n % 4 == 3 { open.push(entry) } else { shorts.close(id, &[]) }
    }
    let (_, _, next) = feed(2, "").await;
    let (cards, _, next) = feed(2, &next).await;
    assert_eq!(cards, open[..2]);
    let (cards, _, next) = feed(2, &next).await;
    assert_eq!((cards.as_slice(), next.as_str()), (&open[2..], ""));
    let profile = ListUserActivityRequest {
        user_id: author.id.to_string(),
        kind_prefix: "short".into(),
        page: page(6, "").into(),
        ..Default::default()
    };
    let got: ListUserActivityResponse = ctx.call(ACTIVITY, "ListUserActivity", Some(&reader), &profile).await.unwrap();
    assert_eq!(ids(&got.activities), [entry(0), entry(1), entry(3), entry(4), open[0].clone(), open[1].clone()]);
}
