//! What the events say that leaves a map and what `ListHappenings` refuses are
//! the same, as a property. (A test binary of its own: every test here hands
//! on the events of all tests of its binary, and a `banned` that comes a
//! second time after the reinstatement would be an event of another story.)
#[path = "geo/common/mod.rs"]
mod common;

use std::collections::HashSet;

use common::*;
use rand::{RngExt as _, SeedableRng as _, rngs::StdRng};
use serde_json::{Value, json};
use tokuly_proto::{
    common::SubjectType,
    feed::{FeedEvent, feed_event::Event as FeedPush},
    geo::*,
};
use tokuly_testkit::{FrameListener, TestUser};
use uuid::Uuid;

/// A person with an open map: what the events left on it.
struct Reader {
    user: TestUser,
    app: FrameListener,
    map: HashSet<Uuid>,
}

/// Random changes between one author and three readers with an open map: what
/// each is told and what the list then gives them always say the same.
#[tokio::test]
async fn the_events_and_the_list_agree_whatever_happens() {
    for seed in 0..3 {
        agree(seed).await;
    }
}

async fn agree(seed: u64) {
    const STEPS: usize = 30;
    let mut rng = StdRng::seed_from_u64(seed);
    let ctx = start().await;
    let relay = &mut Relay::default();
    let author = ctx.app.user("author").await;
    let mut readers = Vec::new();
    for name in ["one", "two", "three"] {
        let user = ctx.app.user(name).await;
        ctx.befriend(&author, &user).await;
        let app = ctx.open_app(&user).await;
        readers.push(Reader { user, app, map: HashSet::new() });
    }
    ctx.at(&author, somewhere()).await;
    let mut notes: Vec<Uuid> = Vec::new();
    let (mut friends, mut blocked) = ([true; 3], [false; 3]);
    let mut done = Vec::new();
    for _ in 0..STEPS {
        let whom = rng.random_range(0..3);
        let reader = readers[whom].user.clone();
        let social = async |method: &str| {
            let request = json!({ "userId": reader.id });
            let path = format!("tokuly.social.v1.FriendService/{method}");
            let _: Value = ctx.app.call(&path, Some(&author), &request).await.unwrap();
        };
        let mode = [GhostMode::GHOST_MODE_PRECISE, GhostMode::GHOST_MODE_BLURRED, GhostMode::GHOST_MODE_FROZEN]
            [rng.random_range(0..3)];
        let step = match rng.random_range(0..16) {
            0 | 1 if friends[whom] => {
                ctx.ghost(&author, &[&reader], mode, 0).await.unwrap();
                format!("{mode:?} for {whom}")
            }
            2 => {
                ctx.ghost(&author, &[], mode, 0).await.unwrap();
                format!("{mode:?} for all")
            }
            3 if friends[whom] => {
                social("RemoveFriend").await;
                friends[whom] = false;
                format!("unfriended {whom}")
            }
            4 if !blocked[whom] => {
                social("BlockUser").await;
                (friends[whom], blocked[whom]) = (false, true);
                format!("blocked {whom}")
            }
            3..=5 if !friends[whom] => {
                if blocked[whom] {
                    social("UnblockUser").await;
                }
                ctx.befriend(&author, &reader).await;
                (friends[whom], blocked[whom]) = (true, false);
                format!("befriended {whom}")
            }
            6 | 7 if !notes.is_empty() => {
                let note = notes.swap_remove(rng.random_range(0..notes.len()));
                if rng.random_bool(0.5) {
                    let gone = json!({ "subject_type": SubjectType::SUBJECT_TYPE_NOTE as i32, "subject_id": note });
                    relay.say(&ctx, "subject.deleted", author.id, gone).await;
                    "deleted a note".to_owned()
                } else {
                    let narrowed = json!({ "note_id": note, "author_id": author.id, "visibility": 5 });
                    relay.say(&ctx, "notes.note.visibility_changed", author.id, narrowed).await;
                    "narrowed a note".to_owned()
                }
            }
            8 => {
                sql(&ctx, "UPDATE users SET banned_at = now() WHERE id = $1", author.id).await;
                relay.say(&ctx, "identity.user.banned", author.id, json!({ "user_id": author.id })).await;
                check(&ctx, &mut readers, &format!("seed {seed}: {done:?}, suspended")).await;
                sql(&ctx, "UPDATE users SET banned_at = NULL WHERE id = $1", author.id).await;
                relay.say(&ctx, "identity.user.unbanned", author.id, json!({ "user_id": author.id })).await;
                "reinstated".to_owned()
            }
            9 => {
                let _: StopSharingResponse =
                    ctx.location("StopSharing", &author, &StopSharingRequest::default()).await.unwrap();
                "stopped sharing".to_owned()
            }
            10 => {
                ctx.fell_silent(&author, chrono::Duration::days(1)).await;
                "fell silent".to_owned()
            }
            11 | 12 => {
                let request = json!({ "position": { "lat": 35.0, "lng": 139.0 } });
                let _: Value = ctx.places("CheckIn", &author, &request).await.unwrap();
                "checked in".to_owned()
            }
            13 => {
                let page = json!({ "kindPrefix": "geo.visit" });
                let list = "tokuly.feed.v1.ActivityService/ListMyActivity";
                let mine: Value = ctx.app.call(list, Some(&author), &page).await.unwrap();
                if let Some(entry) = mine["activities"].as_array().and_then(|all| all.first()) {
                    let (path, request) = if rng.random_bool(0.5) || entry["where"].is_null() {
                        ("feed.v1.ActivityService/DeleteActivity", json!({ "activityId": entry["id"] }))
                    } else {
                        ("geo.v1.WhereService/RemoveWhere", json!({ "whereId": entry["where"]["id"] }))
                    };
                    let _: Value = ctx.app.call(&format!("tokuly.{path}"), Some(&author), &request).await.unwrap();
                }
                "took a check-in back".to_owned()
            }
            _ => {
                ctx.at(&author, somewhere()).await;
                notes.push(ctx.note(&author).await);
                "posted".to_owned()
            }
        };
        done.push(step);
        relay.run(&ctx).await;
        check(&ctx, &mut readers, &format!("seed {seed}: {done:?}")).await;
    }
}

/// Each open map, kept by the events alone, has nothing the list refuses;
/// who was told something had it and lost it. Then the maps are read again.
async fn check(ctx: &Ctx, readers: &mut [Reader], what: &str) {
    let looks = readers.iter_mut().map(async |Reader { user, app, map }| {
        let had = map.clone();
        let mut told = Vec::new();
        for frame in app.drain(QUIET).await {
            match frame.event::<FeedEvent>().and_then(|event| event.event) {
                Some(FeedPush::Happened(happening)) => {
                    map.insert(where_of(&happening));
                }
                Some(FeedPush::GoneWhereId(id)) => {
                    told.push(id.clone());
                    assert!(map.remove(&id.parse().unwrap()), "{what}: {} never had it", user.handle);
                }
                Some(FeedPush::GoneUserId(id)) => {
                    told.push(id);
                    assert!(!map.is_empty(), "{what}: {} had nothing", user.handle);
                    map.clear();
                }
                None => {}
            }
        }
        let listed: HashSet<Uuid> = ctx.happenings(user).await.iter().map(where_of).collect();
        assert!(map.is_subset(&listed), "{what}: {} still shows what is refused", user.handle);
        let lost = told.is_empty() || !had.is_subset(&listed);
        assert!(lost, "{what}: {} was told {told:?} and lost nothing of {had:?}", user.handle);
        *map = listed;
    });
    futures::future::join_all(looks).await;
}
