//! What a search shows is what its viewer may see at that moment, whatever the
//! index still says: every kind of document, posted by one account, is looked
//! for after the account was locked, blocked somebody or was suspended, with
//! no domain having heard of it and no document changed. The numbers of a hit
//! are its viewer's in the same way.
use std::collections::BTreeSet;

use serde_json::{Value, json};
use tokuly_proto::media::{AssetKind, AssetPurpose};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::{app::Domains, testing::every_domain_with};

/// Kinds whose public things reach only followers and friends while their
/// owner is locked.
const FOLLOW_THE_LOCK: &[&str] =
    &["NOTE", "VIDEO", "SHORT", "LIVE", "CLIP", "PLAYLIST", "HASHTAG (notes)", "HASHTAG (shorts)"];

struct World {
    app: TestApp,
    domains: Domains,
    author: TestUser,
    follower: TestUser,
    stranger: TestUser,
    /// A word in everything the author posted.
    word: String,
    /// The kinds posted, with their IDs.
    posted: Vec<(&'static str, String)>,
}

impl World {
    async fn start() -> Self {
        let prefix = tokuly_testkit::search_index_prefix();
        let (app, domains) = every_domain_with(|cfg| cfg.search.index_prefix = prefix).await;
        domains.search.setup().await.expect("indexes");
        let author = app.user_with_roles("author", &["moderator"]).await;
        app.aged(&author, Some(30)).await;
        let follower = app.user_aged("follower", Some(30)).await;
        let stranger = app.user_aged("stranger", Some(30)).await;
        let letters = Uuid::new_v4().as_bytes().iter().map(|b| (b'a' + b % 26) as char).collect::<String>();
        let word = format!("w{}", &letters[..11]);
        let mut world = Self { app, domains, author, follower, stranger, word, posted: Vec::new() };
        world.call(&world.follower, "social.v1.FollowService/Follow", json!({ "userId": world.author.id })).await;
        world.post_everything().await;
        world.index().await;
        world
    }

    async fn call(&self, user: &TestUser, procedure: &str, request: Value) -> Value {
        let answer = self.app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await;
        answer.unwrap_or_else(|error| panic!("{procedure}: {error}"))
    }

    /// A call of the author, and the ID at `path` of its answer.
    async fn make(&self, procedure: &str, path: &str, request: Value) -> String {
        let answer = self.call(&self.author, procedure, request).await;
        answer.pointer(path).and_then(Value::as_str).unwrap_or_else(|| panic!("{procedure}: {answer}")).to_owned()
    }

    async fn post_everything(&mut self) {
        let (word, public) = (self.word.clone(), "VISIBILITY_PUBLIC");
        let core = &self.app.core;
        let author = self.author.id;
        let video_of = async |purpose| tokuly_media::testing::ready_video(core, author, purpose).await.unwrap().id;
        let image_of = async |purpose| {
            tokuly_media::testing::ready_asset(core, author, purpose, AssetKind::ASSET_KIND_IMAGE).await.unwrap().id
        };
        let mut posted = Vec::new();

        let rules = self.call(&self.author, "notes.v1.NoteService/GetNoteRules", json!({})).await;
        self.call(&self.author, "notes.v1.NoteService/AgreeToNoteRules", json!({ "version": rules["version"] })).await;
        let note = json!({ "text": format!("{word} #{word}"), "visibility": public });
        posted.push(("NOTE", self.make("notes.v1.NoteService/CreateNote", "/note/id", note).await));

        let channel = json!({ "handle": word, "name": format!("{word} channel") });
        let channel = self.make("video.v1.ChannelService/CreateChannel", "/channel/summary/id", channel).await;
        let video = json!({
            "channelId": channel, "title": format!("{word} video"), "visibility": public,
            "assetId": video_of(AssetPurpose::ASSET_PURPOSE_VIDEO).await,
        });
        let video = self.make("video.v1.VideoService/CreateVideo", "/video/summary/id", video).await;
        self.call(&self.author, "video.v1.VideoService/PublishVideo", json!({ "videoId": video })).await;
        let playlist = json!({ "title": format!("{word} list"), "visibility": public });
        posted.push(("PLAYLIST", self.make("video.v1.PlaylistService/CreatePlaylist", "/playlist/id", playlist).await));
        let short = json!({
            "channelId": channel, "visibility": public, "caption": format!("{word} #{word}"),
            "assetId": video_of(AssetPurpose::ASSET_PURPOSE_SHORT).await,
        });
        posted.push(("SHORT", self.make("shorts.v1.ShortService/CreateShort", "/short/id", short).await));
        let stream = json!({ "channelId": channel, "title": format!("{word} live"), "visibility": public });
        posted.push(("LIVE", self.make("live.v1.LiveStreamService/CreateStream", "/stream/summary/id", stream).await));
        let clip = json!({
            "videoId": video, "title": format!("{word} clip"), "startSeconds": 0.0, "durationSeconds": 5.0,
        });
        let clip = self.make("live.v1.ClipService/CreateClip", "/clip/id", clip).await;
        // As cutting it would leave it.
        sqlx::query("UPDATE live_clips SET status = 2 WHERE id = $1")
            .bind(Uuid::parse_str(&clip).unwrap())
            .execute(&core.db)
            .await
            .unwrap();
        self.domains.live.reindex_clips_of_video(video.parse().unwrap()).await.unwrap();
        posted.extend([("CHANNEL", channel), ("VIDEO", video), ("CLIP", clip)]);

        let pack = self
            .make(
                "stamp.v1.StampStudioService/CreatePack",
                "/pack/summary/id",
                json!({ "name": format!("{word} pack") }),
            )
            .await;
        let mut stamps = Vec::new();
        for n in 0..8 {
            let asset = image_of(AssetPurpose::ASSET_PURPOSE_STAMP).await;
            stamps.push(json!({ "name": format!("s{n}"), "assetId": asset }));
        }
        let of_pack = json!({ "packId": pack });
        let added = json!({ "packId": pack, "stamps": stamps });
        self.call(&self.author, "stamp.v1.StampStudioService/AddStamps", added).await;
        self.call(&self.author, "stamp.v1.StampStudioService/SubmitPack", of_pack.clone()).await;
        let reviewer = self.app.user_with_roles("reviewer", &["moderator"]).await;
        self.call(&reviewer, "stamp.v1.StampReviewService/ApprovePack", of_pack).await;
        posted.push(("STAMP_PACK", pack));

        let place = json!({
            "name": format!("{word} cafe"), "visibility": public,
            "center": { "lat": 35.6595, "lng": 139.7005 },
        });
        posted.push(("PLACE", self.make("geo.v1.PlaceService/CreatePlace", "/place/id", place).await));

        self.call(
            &self.author,
            "ask.v1.QuestionBoxService/UpdateSettings",
            json!({ "boxOpen": true, "audience": "ASKER_AUDIENCE_SIGNED_IN" }),
        )
        .await;
        let question = json!({ "user": self.author.id, "text": format!("{word}?"), "signed": true });
        self.call(&self.follower, "ask.v1.QuestionBoxService/AskQuestion", question).await;
        let asked = self.call(&self.follower, "ask.v1.QuestionBoxService/ListAskedQuestions", json!({})).await;
        let question = asked["questions"][0]["id"].as_str().expect("asked").to_owned();
        for event in self.app.events("ask.question.stored").await {
            self.domains.ask.handle_event(event).await.expect("the question arrives");
        }
        let answer = json!({ "questionId": question, "text": word, "audience": "ANSWER_AUDIENCE_PUBLIC" });
        self.call(&self.author, "ask.v1.QuestionBoxService/AnswerQuestion", answer).await;
        posted.push(("ANSWER", question));

        let community = json!({
            "name": format!("{word} club"), "handle": word, "category": "COMMUNITY_CATEGORY_CLUB",
            "visibility": "COMMUNITY_VISIBILITY_PUBLIC",
        });
        let community = self.make("community.v1.CommunityService/CreateCommunity", "/community/id", community).await;
        let forum = json!({ "communityId": community, "name": "forum" });
        let forum = self.make("community.v1.CommunityBoardService/CreateChannel", "/channel/id", forum).await;
        let thread = json!({ "channelId": forum, "title": format!("{word} thread"), "body": word });
        posted
            .push(("THREAD", self.make("community.v1.CommunityBoardService/CreateThread", "/thread/id", thread).await));
        posted.push(("COMMUNITY", community));

        let space = json!({ "title": format!("{word} room"), "audience": "SPACE_AUDIENCE_PUBLIC" });
        posted.push(("SPACE", self.make("spaces.v1.SpaceService/CreateSpace", "/space/id", space).await));

        for (kind, table) in [("HASHTAG (notes)", "hashtags"), ("HASHTAG (shorts)", "short_hashtags")] {
            let sql = format!("SELECT id FROM {table} WHERE tag = $1");
            let id: Uuid =
                sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(&word).fetch_one(&core.db).await.expect("a hashtag");
            posted.push((kind, id.to_string()));
        }
        self.posted = posted;
    }

    /// What the workers of search would do with everything that was published.
    async fn index(&self) {
        self.domains.shorts.run_ranking().await.unwrap();
        for event in self.app.events("search.changed").await {
            self.domains.search.handle_event(event).await.unwrap();
        }
        self.domains.search.flush().await.unwrap();
    }

    /// The kinds of the author's things that `viewer` finds, asked in every way
    /// there is; all of them say the same.
    async fn found(&self, viewer: Option<&TestUser>) -> BTreeSet<&'static str> {
        let ask = async |method: &str, request: Value| -> Value {
            let procedure = format!("tokuly.search.v1.SearchService/{method}");
            self.app.call(&procedure, viewer, &request).await.unwrap_or_else(|error| panic!("{method}: {error}"))
        };
        let number = |value: &Value| value.as_str().and_then(|text| text.parse::<usize>().ok()).unwrap_or_default();
        let ids = |answer: &Value| -> BTreeSet<String> {
            let hits = answer["hits"].as_array().cloned().unwrap_or_default();
            hits.iter().map(|hit| hit["id"].as_str().unwrap().to_owned()).collect()
        };
        let all = ask("Search", json!({ "query": self.word, "skipHistory": true, "page": { "limit": 50 } })).await;
        let everything = ids(&all);
        assert_eq!(number(&all["total"]), everything.len(), "the total is of what is listed: {all}");
        let counts = all["counts"].as_array().cloned().unwrap_or_default();
        assert_eq!(counts.iter().map(|count| number(&count["count"])).sum::<usize>(), everything.len(), "{all}");

        let mut found = BTreeSet::new();
        for (kind, id) in &self.posted {
            let kind_name = format!("SEARCH_KIND_{}", kind.split(' ').next().unwrap());
            let request = json!({ "query": self.word, "kind": kind_name, "skipHistory": true });
            let tab = ask("Search", request.clone()).await;
            assert_eq!(number(&tab["total"]), ids(&tab).len(), "{kind}: {tab}");
            let typed = ask("Suggest", json!({ "query": &self.word[..8], "kind": kind_name })).await;
            let there = everything.contains(id);
            assert_eq!(ids(&tab).contains(id), there, "{kind} in its tab");
            // Typeahead looks at names and tags, which not everything has the word in.
            assert!(there || !ids(&typed).contains(id), "{kind} while typing");
            if there {
                found.insert(*kind);
            }
        }
        assert_eq!(everything.len(), found.len(), "nothing else has the word");
        found
    }

    fn kinds(&self, wanted: impl Fn(&str) -> bool) -> BTreeSet<&'static str> {
        self.posted.iter().map(|(kind, _)| *kind).filter(|kind| wanted(kind)).collect()
    }
}

#[tokio::test]
async fn what_a_locked_account_posted_is_found_by_its_followers_alone_at_once() {
    let world = World::start().await;
    let (author, follower) = (&world.author, &world.follower);
    let all = world.kinds(|_| true);
    for viewer in [Some(author), Some(follower), Some(&world.stranger), None] {
        assert_eq!(world.found(viewer).await, all, "open to everyone");
    }

    let lock = json!({ "settings": { "locked": true } });
    world.call(author, "social.v1.FollowService/UpdateFollowSettings", lock).await;
    // No domain heard of it: every document is still there.
    assert_eq!(world.found(Some(author)).await, all, "the author finds their own");
    assert_eq!(world.found(Some(follower)).await, all, "a follower finds them");
    let open = world.kinds(|kind| !FOLLOW_THE_LOCK.contains(&kind));
    assert_eq!(world.found(Some(&world.stranger)).await, open, "a stranger");
    assert_eq!(world.found(None).await, open, "a visitor");
}

#[tokio::test]
async fn nothing_of_an_account_is_found_across_a_block_or_while_it_is_suspended() {
    let world = World::start().await;
    let (author, stranger) = (&world.author, &world.stranger);
    let all = world.kinds(|_| true);
    world.call(author, "social.v1.FriendService/BlockUser", json!({ "userId": stranger.id })).await;
    assert_eq!(world.found(Some(stranger)).await, BTreeSet::new(), "whom the author blocked");
    assert_eq!(world.found(None).await, all, "a visitor");

    world.domains.identity.set_banned(author.id, Some("spam")).await.unwrap();
    for viewer in [Some(&world.follower), None] {
        assert_eq!(world.found(viewer).await, BTreeSet::new(), "suspended");
    }
    world.domains.identity.set_banned(author.id, None).await.unwrap();
    assert_eq!(world.found(Some(&world.follower)).await, all, "back");
}

/// Of what was closed a moment ago a moderator of the site finds no more than a
/// stranger: they look into it for a report, on a page that records it.
#[tokio::test]
async fn a_moderator_of_the_site_finds_what_anybody_finds() {
    let world = World::start().await;
    let moderator = world.app.user_with_roles("moderator", &["moderator"]).await;
    world.app.aged(&moderator, Some(30)).await;
    let id = |wanted: &str| world.posted.iter().find(|(kind, _)| *kind == wanted).unwrap().1.clone();
    // Written past the domains, so that every document stays.
    let closed = format!(
        "UPDATE ask_questions SET answer_audience = 3 WHERE id = '{}';
         UPDATE communities SET visibility = 3 WHERE id = '{}';",
        id("ANSWER"),
        id("COMMUNITY"),
    );
    sqlx::raw_sql(sqlx::AssertSqlSafe(closed)).execute(&world.app.core.db).await.unwrap();
    let open = world.kinds(|kind| !["ANSWER", "COMMUNITY", "THREAD"].contains(&kind));
    assert_eq!(world.found(Some(&world.stranger)).await, open, "a stranger");
    assert_eq!(world.found(Some(&moderator)).await, open, "a moderator");
    assert_eq!(world.found(Some(&world.author)).await, world.kinds(|_| true), "their owner");
}

/// A hit has the members and subscribers of now, also when it was indexed
/// before they came, and they are those of its own page.
#[tokio::test]
async fn a_hit_counts_who_joined_after_it_was_indexed() {
    let world = World::start().await;
    let id = |wanted: &str| world.posted.iter().find(|(kind, _)| *kind == wanted).unwrap().1.clone();
    let (community, channel) = (id("COMMUNITY"), id("CHANNEL"));
    let counts = async |viewer: Option<&TestUser>| -> (Value, Value) {
        let search = json!({ "query": world.word, "skipHistory": true, "page": { "limit": 50 } });
        let found: Value = world.app.call("tokuly.search.v1.SearchService/Search", viewer, &search).await.unwrap();
        let number = |id: &str, number: &str| -> Value {
            let hit = found["hits"].as_array().unwrap().iter().find(|hit| hit["id"] == id).expect("found");
            serde_json::from_str::<Value>(hit["extraJson"].as_str().unwrap()).unwrap()[number].clone()
        };
        (number(&community, "member_count"), number(&channel, "subscriber_count"))
    };
    assert_eq!(counts(None).await, (json!(1), json!(0)), "as they were indexed");

    let mut page = Value::Null;
    for who in [&world.follower, &world.stranger] {
        world.call(who, "community.v1.CommunityService/JoinCommunity", json!({ "communityId": community })).await;
        page = world.call(who, "video.v1.ChannelService/Subscribe", json!({ "channelId": channel })).await;
    }
    for viewer in [Some(&world.author), Some(&world.stranger), None] {
        assert_eq!(counts(viewer).await, (json!(3), json!(2)), "nothing was indexed since");
    }
    assert_eq!(page["channel"]["summary"]["subscriberCount"], "2", "the channel itself: {page}");

    world
        .call(&world.follower, "community.v1.CommunityService/LeaveCommunity", json!({ "communityId": community }))
        .await;
    world.call(&world.follower, "video.v1.ChannelService/Unsubscribe", json!({ "channelId": channel })).await;
    assert_eq!(counts(None).await, (json!(2), json!(1)), "who left is not counted");
}

/// The number beside a hit is as long as the list its viewer opens behind it.
#[tokio::test]
async fn a_hit_counts_what_its_viewer_reads_behind_it() {
    let world = World::start().await;
    let (author, follower, stranger) = (&world.author, &world.follower, &world.stranger);
    let id = |wanted: &str| world.posted.iter().find(|(kind, _)| *kind == wanted).unwrap().1.clone();
    let (answer, thread, community, pack) = (id("ANSWER"), id("THREAD"), id("COMMUNITY"), id("STAMP_PACK"));
    let answered = json!({ "type": "SUBJECT_TYPE_QUESTION", "id": answer });
    for who in [follower, stranger] {
        let comment = json!({ "subject": answered, "text": "me too" });
        world.call(who, "engagement.v1.CommentService/CreateComment", comment).await;
        world.call(who, "community.v1.CommunityService/JoinCommunity", json!({ "communityId": community })).await;
        let reply = json!({ "threadId": thread, "body": "me too" });
        world.call(who, "community.v1.CommunityBoardService/CreateReply", reply).await;
    }
    world.call(stranger, "social.v1.FriendService/BlockUser", json!({ "userId": follower.id })).await;

    for (name, viewer, count) in [
        ("the author", Some(author), 2),
        ("who blocked", Some(stranger), 1),
        ("who is blocked", Some(follower), 1),
        ("a visitor", None, 2),
    ] {
        let ask = async |procedure: &str, request: Value| -> Value {
            let answer = world.app.call(&format!("tokuly.{procedure}"), viewer, &request).await;
            answer.unwrap_or_else(|error| panic!("{procedure} for {name}: {error}"))
        };
        let search = json!({ "query": world.word, "skipHistory": true, "page": { "limit": 50 } });
        let found = ask("search.v1.SearchService/Search", search).await;
        let hit = |id: &str, number: &str| -> Value {
            let hit = found["hits"].as_array().unwrap().iter().find(|hit| hit["id"] == id).expect("found");
            serde_json::from_str::<Value>(hit["extraJson"].as_str().unwrap()).unwrap()[number].clone()
        };
        let comments = ask("engagement.v1.CommentService/ListComments", json!({ "subject": answered })).await;
        assert_eq!(comments["comments"].as_array().unwrap().len(), count, "comments for {name}");
        assert_eq!(hit(&answer, "comment_count"), count, "comments on the hit for {name}");
        let replies = ask("community.v1.CommunityBoardService/ListReplies", json!({ "threadId": thread })).await;
        assert_eq!(replies["replies"].as_array().unwrap().len(), count, "replies for {name}");
        assert_eq!(hit(&thread, "reply_count"), count, "replies on the hit for {name}");
        assert_eq!(hit(&pack, "stamp_count"), 8, "stamps for {name}");
    }
}
