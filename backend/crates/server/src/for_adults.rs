//! What is for adults only, for every kind of thing people post: its address
//! and the lists it is in, for a viewer of 18, one of 17, one without a
//! birthdate and a visitor; and who may take the mark off again. Moments and
//! vlogs, which only friends see, are in the moments crate's own tests; clips
//! are in those of the live crate.
use serde_json::{Value, json};
use tokuly_core::{
    adults_only,
    events::Event,
    outbound::{Localized, NOTIFY_TOPIC, NotificationRequest},
};
use tokuly_proto::{
    common::SubjectType::{self, *},
    media::{AssetKind, AssetPurpose},
};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::{
    app::Domains,
    testing::{every_domain, every_domain_with},
};

/// Something for adults, as its author posted it.
struct Posted {
    kind: SubjectType,
    id: String,
    /// The call that opens its address.
    address: (&'static str, Value),
    /// Lists that have it for whoever may see it.
    lists: Vec<(&'static str, Value)>,
    /// The call with which its author takes their mark off, when there is one.
    unmark: Option<(&'static str, Value)>,
}

async fn ask(app: &TestApp, user: Option<&TestUser>, procedure: &str, request: &Value) -> Result<Value, String> {
    let answer = app.call::<_, Value>(&format!("tokuly.{procedure}"), user, request).await;
    answer.map_err(|error| error.reason)
}

/// A call that has to work, and the ID at `path` of its answer.
async fn make(app: &TestApp, user: &TestUser, procedure: &str, path: &str, request: Value) -> String {
    let answer = ask(app, Some(user), procedure, &request).await;
    let answer = answer.unwrap_or_else(|reason| panic!("{procedure}: {reason}"));
    answer.pointer(path).and_then(Value::as_str).unwrap_or_else(|| panic!("{procedure}: {answer}")).to_owned()
}

fn unique(prefix: &str) -> String {
    format!("{prefix}{}", tokuly_core::ids::random_base62(10).to_lowercase())
}

/// One of each kind by `author`, all marked as for adults only.
async fn post_everything(app: &TestApp, author: &TestUser, moderator: &TestUser) -> Vec<Posted> {
    let upload = async |purpose, kind| {
        tokuly_media::testing::ready_asset(&app.core, author.id, purpose, kind).await.expect("an upload").id.to_string()
    };
    let video_of = async |purpose| {
        tokuly_media::testing::ready_video(&app.core, author.id, purpose).await.expect("a video").id.to_string()
    };
    let by = json!({ "userId": author.id });
    let public = "VISIBILITY_PUBLIC";
    let mut posted = Vec::new();

    let rules = ask(app, Some(author), "notes.v1.NoteService/GetNoteRules", &json!({})).await.unwrap();
    ask(app, Some(author), "notes.v1.NoteService/AgreeToNoteRules", &json!({ "version": rules["version"] }))
        .await
        .unwrap();
    let tag = unique("tag");
    let request = json!({ "text": format!("おとな #{tag}"), "visibility": public, "adultsOnly": true });
    let id = make(app, author, "notes.v1.NoteService/CreateNote", "/note/id", request).await;
    posted.push(Posted {
        kind: SUBJECT_TYPE_NOTE,
        address: ("notes.v1.NoteService/GetNote", json!({ "noteId": id })),
        lists: vec![
            ("notes.v1.NoteService/GetUserTimeline", by.clone()),
            ("notes.v1.NoteService/GetHashtagTimeline", json!({ "tag": tag })),
            ("notes.v1.NoteService/GetGlobalTimeline", json!({})),
        ],
        unmark: Some((
            "notes.v1.NoteService/EditNote",
            json!({ "noteId": id, "text": format!("おとな #{tag}"), "adultsOnly": false }),
        )),
        id,
    });

    let picture = upload(AssetPurpose::ASSET_PURPOSE_STORY, AssetKind::ASSET_KIND_IMAGE).await;
    let request =
        json!({ "items": [{ "assetId": picture }], "audience": "STORY_AUDIENCE_FRIENDS", "adultsOnly": true });
    let id = make(app, author, "notes.v1.StoryService/CreateStory", "/story/id", request).await;
    posted.push(Posted {
        kind: SUBJECT_TYPE_STORY,
        address: ("notes.v1.StoryService/GetStory", json!({ "storyId": id })),
        lists: vec![("notes.v1.StoryService/ListUserStories", by.clone())],
        unmark: None,
        id,
    });

    let request = json!({ "handle": unique("v"), "name": "チャンネル" });
    let channel = make(app, author, "video.v1.ChannelService/CreateChannel", "/channel/summary/id", request).await;
    let of_channel = json!({ "channelId": channel });
    let request = json!({
        "channelId": channel, "title": "動画", "visibility": public, "adultsOnly": true,
        "assetId": video_of(AssetPurpose::ASSET_PURPOSE_VIDEO).await,
    });
    let id = make(app, author, "video.v1.VideoService/CreateVideo", "/video/summary/id", request).await;
    make(app, author, "video.v1.VideoService/PublishVideo", "/video/summary/id", json!({ "videoId": id })).await;
    posted.push(Posted {
        kind: SUBJECT_TYPE_VIDEO,
        address: ("video.v1.VideoService/GetVideo", json!({ "videoId": id })),
        lists: vec![("video.v1.ChannelService/ListChannelVideos", of_channel.clone())],
        unmark: Some(("video.v1.VideoService/UpdateVideo", json!({ "videoId": id, "adultsOnly": false }))),
        id,
    });

    let request = json!({
        "channelId": channel, "visibility": public, "adultsOnly": true,
        "assetId": video_of(AssetPurpose::ASSET_PURPOSE_SHORT).await,
    });
    let id = make(app, author, "shorts.v1.ShortService/CreateShort", "/short/id", request).await;
    posted.push(Posted {
        kind: SUBJECT_TYPE_SHORT,
        address: ("shorts.v1.ShortService/GetShort", json!({ "shortId": id })),
        lists: vec![
            ("shorts.v1.ShortDiscoveryService/ListChannelShorts", of_channel.clone()),
            ("shorts.v1.ShortDiscoveryService/ListUserShorts", by.clone()),
        ],
        unmark: Some(("shorts.v1.ShortService/UpdateShort", json!({ "shortId": id, "adultsOnly": false }))),
        id,
    });

    let soon = chrono::Utc::now() + chrono::Duration::hours(2);
    let request = json!({
        "channelId": channel, "title": "配信", "visibility": public, "adultsOnly": true,
        "scheduledAt": soon.to_rfc3339_opts(chrono::SecondsFormat::Secs, true),
    });
    let id = make(app, author, "live.v1.LiveStreamService/CreateStream", "/stream/summary/id", request).await;
    posted.push(Posted {
        kind: SUBJECT_TYPE_LIVE_STREAM,
        address: ("live.v1.LiveStreamService/GetStream", json!({ "streamId": id })),
        lists: vec![
            ("live.v1.LiveStreamService/ListChannelStreams", of_channel),
            ("live.v1.LiveStreamService/ListUpcomingStreams", json!({})),
        ],
        unmark: Some(("live.v1.LiveStreamService/UpdateStream", json!({ "streamId": id, "adultsOnly": false }))),
        id,
    });

    let title = unique("pack");
    let request = json!({ "name": title, "adultsOnly": true });
    let id = make(app, author, "stamp.v1.StampStudioService/CreatePack", "/pack/summary/id", request).await;
    let mut stamps = Vec::new();
    for n in 0..8 {
        let asset = upload(AssetPurpose::ASSET_PURPOSE_STAMP, AssetKind::ASSET_KIND_IMAGE).await;
        stamps.push(json!({ "name": format!("s{n}"), "assetId": asset }));
    }
    let of_pack = json!({ "packId": id });
    ask(app, Some(author), "stamp.v1.StampStudioService/AddStamps", &json!({ "packId": id, "stamps": stamps }))
        .await
        .unwrap();
    ask(app, Some(author), "stamp.v1.StampStudioService/SubmitPack", &of_pack).await.unwrap();
    ask(app, Some(moderator), "stamp.v1.StampReviewService/ApprovePack", &of_pack).await.unwrap();
    posted.push(Posted {
        kind: SUBJECT_TYPE_STAMP_PACK,
        address: ("stamp.v1.StampStoreService/GetPack", of_pack),
        lists: vec![
            ("stamp.v1.StampStoreService/ListCreatorPacks", by),
            ("stamp.v1.StampStoreService/ListStorePacks", json!({ "section": "STORE_SECTION_NEW" })),
            ("stamp.v1.StampStoreService/SearchPacks", json!({ "query": title })),
        ],
        unmark: Some(("stamp.v1.StampStudioService/UpdatePack", json!({ "packId": id, "adultsOnly": false }))),
        id,
    });

    let name = unique("e");
    let picture = tokuly_media::testing::ready_image(&app.core, moderator.id, AssetPurpose::ASSET_PURPOSE_CUSTOM_EMOJI);
    let picture = picture.await.expect("an upload").id;
    let request = json!({ "name": name, "license": "じぶんでかいたよ", "assetId": picture, "adultsOnly": true });
    let id = make(app, moderator, "emoji.v1.EmojiAdminService/AddEmoji", "/emoji/emoji/id", request).await;
    posted.push(Posted {
        kind: SUBJECT_TYPE_CUSTOM_EMOJI,
        address: ("emoji.v1.EmojiService/GetEmoji", json!({ "emoji": name })),
        lists: vec![
            ("emoji.v1.EmojiService/GetCatalog", json!({})),
            ("emoji.v1.EmojiService/SearchEmoji", json!({ "query": name })),
            ("emoji.v1.EmojiService/ListNewestEmoji", json!({})),
        ],
        unmark: None,
        id,
    });

    let request = json!({
        "name": "飲み会", "redirectUris": ["https://nomikai.example/callback"], "scopes": ["notes:read"],
        "clientType": "APP_CLIENT_TYPE_PUBLIC",
    });
    let id = make(app, author, "dev.v1.AppService/CreateApp", "/app/id", request).await;
    let request =
        json!({ "appId": id, "name": "飲み会", "launchUrl": "https://nomikai.example/app", "adultsOnly": true });
    ask(app, Some(author), "dev.v1.MiniAppService/SetMiniAppManifest", &request).await.unwrap();
    let sent = ask(app, Some(author), "dev.v1.MiniAppService/SubmitMiniApp", &json!({ "appId": id })).await.unwrap();
    let approve = json!({ "appId": id, "revision": sent["review"]["revision"], "approve": true });
    ask(app, Some(moderator), "dev.v1.MiniAppReviewService/ReviewMiniApp", &approve).await.unwrap();
    posted.push(Posted {
        kind: SUBJECT_TYPE_UNSPECIFIED,
        address: ("dev.v1.MiniAppService/GetMiniApp", json!({ "appId": id })),
        lists: vec![("dev.v1.MiniAppService/ListMiniApps", json!({}))],
        unmark: None,
        id,
    });
    posted
}

/// Whether everything another domain shows of it (search, notifications, the
/// feed, the map) leaves it out for `viewer`.
async fn withheld(app: &TestApp, thing: &Posted, viewer: Option<&TestUser>) -> bool {
    let id = Uuid::parse_str(&thing.id).unwrap();
    let subject = [(thing.kind as i32, id)];
    app.core.subjects.withheld(subject, viewer.map(|viewer| viewer.id)).await.unwrap().contains(&id)
}

#[tokio::test]
async fn what_is_for_adults_is_shown_from_18_on_and_to_nobody_else() {
    let (app, _domains) = every_domain().await;
    let author = app.user_aged("author", Some(30)).await;
    let moderator = app.user_with_roles("moderator", &["moderator"]).await;
    app.aged(&moderator, Some(30)).await;
    let adult = app.user_aged("adult", Some(18)).await;
    let minor = app.user_aged("minor", Some(17)).await;
    let unknown = app.user_aged("unknown", None).await;

    // Stories are for friends.
    for viewer in [&adult, &minor, &unknown] {
        for (from, to) in [(&author, viewer), (viewer, &author)] {
            let request = json!({ "userId": to.id });
            ask(&app, Some(from), "social.v1.FriendService/SendFriendRequest", &request).await.expect("friends");
        }
    }

    for thing in post_everything(&app, &author, &moderator).await {
        let (procedure, request) = &thing.address;
        let subject = thing.kind != SUBJECT_TYPE_UNSPECIFIED;
        for viewer in [&author, &adult] {
            let opened = ask(&app, Some(viewer), procedure, request).await;
            assert!(opened.is_ok(), "{procedure} at 18: {opened:?}");
            assert!(!subject || !withheld(&app, &thing, Some(viewer)).await, "{:?} elsewhere", thing.kind);
        }
        for (list, request) in &thing.lists {
            let listed = ask(&app, Some(&adult), list, request).await.expect(list).to_string();
            assert!(listed.contains(&thing.id), "{list} has it at 18: {listed}");
        }
        for viewer in [Some(&minor), Some(&unknown), None] {
            let who = viewer.map_or("a visitor", |viewer| viewer.handle.as_str());
            let opened = ask(&app, viewer, procedure, request).await.expect_err(procedure);
            assert!(opened == adults_only::REASON || viewer.is_none(), "{procedure} for {who}: {opened}");
            assert!(!subject || withheld(&app, &thing, viewer).await, "{:?} elsewhere for {who}", thing.kind);
            for (list, request) in &thing.lists {
                match ask(&app, viewer, list, request).await {
                    Ok(listed) => assert!(!listed.to_string().contains(&thing.id), "{list} for {who}: {listed}"),
                    Err(reason) => assert!(viewer.is_none() && reason == "SIGN_IN_REQUIRED", "{list}: {reason}"),
                }
            }
        }
        // The author changes their mind.
        if let Some((unmark, request)) = &thing.unmark {
            ask(&app, Some(&author), unmark, request).await.expect(unmark);
            let (procedure, request) = &thing.address;
            for viewer in [&minor, &unknown] {
                let opened = ask(&app, Some(viewer), procedure, request).await;
                assert!(opened.is_ok(), "{procedure} without the mark: {opened:?}");
            }
        }
    }
}

/// What shows a number or a name beside the lists says no more than the lists do.
#[tokio::test]
async fn counts_and_suggestions_know_nothing_of_what_is_for_adults() {
    let (app, _domains) = every_domain().await;
    let author = app.user_aged("author", Some(30)).await;
    let adult = app.user_aged("adult", Some(18)).await;
    let minor = app.user_aged("minor", Some(17)).await;
    let rules = ask(&app, Some(&author), "notes.v1.NoteService/GetNoteRules", &json!({})).await.unwrap();
    let agree = json!({ "version": rules["version"] });
    ask(&app, Some(&author), "notes.v1.NoteService/AgreeToNoteRules", &agree).await.unwrap();

    // A tag with one of each, and one that only something for adults carries.
    let (both, only) = (unique("both"), unique("only"));
    let request = json!({ "handle": unique("v"), "name": "チャンネル" });
    let channel = make(&app, &author, "video.v1.ChannelService/CreateChannel", "/channel/summary/id", request).await;
    let public = "VISIBILITY_PUBLIC";
    for (words, adults_only) in [(format!("#{both}"), false), (format!("#{both} #{only}"), true)] {
        let note = json!({ "text": words, "visibility": public, "adultsOnly": adults_only });
        make(&app, &author, "notes.v1.NoteService/CreateNote", "/note/id", note).await;
        let asset = tokuly_media::testing::ready_video(&app.core, author.id, AssetPurpose::ASSET_PURPOSE_SHORT);
        let short = json!({
            "channelId": channel, "visibility": public, "caption": words, "adultsOnly": adults_only,
            "assetId": asset.await.unwrap().id,
        });
        make(&app, &author, "shorts.v1.ShortService/CreateShort", "/short/id", short).await;
    }
    let asset = tokuly_media::testing::ready_video(&app.core, author.id, AssetPurpose::ASSET_PURPOSE_VIDEO);
    let video = json!({
        "channelId": channel, "title": "動画", "visibility": public, "adultsOnly": true,
        "assetId": asset.await.unwrap().id,
    });
    let video = make(&app, &author, "video.v1.VideoService/CreateVideo", "/video/summary/id", video).await;
    ask(&app, Some(&author), "video.v1.VideoService/PublishVideo", &json!({ "videoId": video })).await.unwrap();
    let trailer = json!({ "channelId": channel, "trailerVideoId": video });
    ask(&app, Some(&author), "video.v1.ChannelService/UpdateChannel", &trailer).await.unwrap();

    for (viewer, all) in [(Some(&author), true), (Some(&adult), true), (Some(&minor), false), (None, false)] {
        let who = viewer.map_or("a visitor", |viewer| viewer.handle.as_str());
        let answer = async |procedure: &str, request: Value| match ask(&app, viewer, procedure, &request).await {
            Ok(answer) => answer,
            Err(reason) => json!({ "refused": reason }),
        };
        // (`int64` is text in the JSON form, and zero is left out.)
        let number =
            |value: &Value| value.as_str().and_then(|text| text.parse().ok()).or(value.as_i64()).unwrap_or_default();
        let uses = if all { 2 } else { 1 };
        let notes = answer("notes.v1.NoteService/GetHashtagTimeline", json!({ "tag": both })).await;
        assert_eq!(number(&notes["hashtag"]["noteCount"]), uses, "{who}: {notes}");
        assert_eq!(notes["entries"].as_array().map_or(0, Vec::len) as i64, uses, "{who}");
        let shorts = answer("shorts.v1.ShortDiscoveryService/GetHashtag", json!({ "tag": both })).await;
        assert_eq!(number(&shorts["hashtag"]["shortCount"]), uses, "{who}: {shorts}");
        for (procedure, tag) in
            [("notes.v1.NoteService/SearchHashtags", &only), ("shorts.v1.ShortDiscoveryService/SuggestHashtags", &only)]
        {
            let suggested = answer(procedure, json!({ "prefix": tag })).await;
            assert_eq!(suggested.to_string().contains(tag.as_str()), all, "{procedure} for {who}: {suggested}");
        }
        let page = answer("video.v1.ChannelService/GetChannel", json!({ "channelId": channel })).await;
        let page = &page["channel"];
        assert_eq!(number(&page["videoCount"]), i64::from(all), "{who}: {page}");
        assert_eq!(page["trailerVideoId"].as_str().is_some_and(|id| !id.is_empty()), all, "{who}: {page}");
        if viewer.is_none_or(|viewer| viewer.id != author.id) {
            let limit = json!({ "limit": 50 });
            let recommended = answer("video.v1.ChannelService/ListRecommendedChannels", limit).await;
            assert_eq!(recommended.to_string().contains(&channel), all, "{who}: {recommended}");
        }
    }
}

/// A public note and a public short of `author` with the hashtag `tag`: their IDs.
async fn note_and_short(
    app: &TestApp,
    author: &TestUser,
    channel: &str,
    tag: &str,
    adults_only: bool,
) -> (String, String) {
    let (words, public) = (format!("#{tag}"), "VISIBILITY_PUBLIC");
    let note = json!({ "text": words, "visibility": public, "adultsOnly": adults_only });
    let note = make(app, author, "notes.v1.NoteService/CreateNote", "/note/id", note).await;
    let asset = tokuly_media::testing::ready_video(&app.core, author.id, AssetPurpose::ASSET_PURPOSE_SHORT);
    let short = json!({
        "channelId": channel, "visibility": public, "caption": words, "adultsOnly": adults_only,
        "assetId": asset.await.unwrap().id,
    });
    (note, make(app, author, "shorts.v1.ShortService/CreateShort", "/short/id", short).await)
}

/// An author of notes and shorts, and their channel.
async fn poster(app: &TestApp, name: &str, age: i32) -> (TestUser, String) {
    let author = app.user_aged(name, Some(age)).await;
    let rules = ask(app, Some(&author), "notes.v1.NoteService/GetNoteRules", &json!({})).await.unwrap();
    let agree = json!({ "version": rules["version"] });
    ask(app, Some(&author), "notes.v1.NoteService/AgreeToNoteRules", &agree).await.unwrap();
    let request = json!({ "handle": unique("v"), "name": "チャンネル" });
    let channel = make(app, &author, "video.v1.ChannelService/CreateChannel", "/channel/summary/id", request).await;
    (author, channel)
}

/// Marks a note and a short of `author`, or takes the marks off.
async fn mark(app: &TestApp, author: &TestUser, (note, short): &(String, String), tag: &str, adults_only: bool) {
    let request = json!({ "noteId": note, "text": format!("#{tag}"), "adultsOnly": adults_only });
    ask(app, Some(author), "notes.v1.NoteService/EditNote", &request).await.expect("edited");
    let request = json!({ "shortId": short, "adultsOnly": adults_only });
    ask(app, Some(author), "shorts.v1.ShortService/UpdateShort", &request).await.expect("updated");
}

/// What a search for `#tag` finds: its total, and the numbers of the hashtag of notes and of that of shorts.
async fn found(app: &TestApp, viewer: Option<&TestUser>, tag: &str) -> (i64, Option<i64>, Option<i64>) {
    let request = json!({ "query": format!("#{tag}"), "kind": "SEARCH_KIND_HASHTAG", "skipHistory": true });
    let answer = ask(app, viewer, "search.v1.SearchService/Search", &request).await.expect("searched");
    let suggested = json!({ "query": format!("#{tag}"), "kind": "SEARCH_KIND_HASHTAG" });
    let suggested = ask(app, viewer, "search.v1.SearchService/Suggest", &suggested).await.expect("suggested");
    let extras = |answer: &Value| -> Vec<Value> {
        let hits = answer["hits"].as_array().cloned().unwrap_or_default();
        hits.iter().map(|hit| serde_json::from_str(hit["extraJson"].as_str().unwrap()).unwrap()).collect()
    };
    let hits = extras(&answer);
    assert_eq!(hits.len(), extras(&suggested).len(), "the same while typing: {suggested}");
    let number = |field: &str| hits.iter().find_map(|extra| extra[field].as_i64());
    let total = answer["total"].as_str().and_then(|text| text.parse().ok()).unwrap_or_default();
    (total, number("note_count"), number("short_count"))
}

/// The last document of the hashtag of notes and of that of shorts: `None` when it left the index.
async fn documents(app: &TestApp, tag: &str) -> (Option<i64>, Option<i64>) {
    let of = async |table: &str, field: &str| {
        let sql = format!("SELECT id FROM {table} WHERE tag = $1");
        let id: Uuid =
            sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(tag).fetch_one(&app.core.db).await.expect("a hashtag");
        let changes = app.events("search.changed").await;
        let last = changes.into_iter().rfind(|event| event.data["id"] == json!(id)).expect("indexed");
        last.data["doc"]["extra"][field].as_i64()
    };
    (of("hashtags", "note_count").await, of("short_hashtags", "short_count").await)
}

/// A hashtag in search is what its page is to whoever looks.
#[tokio::test]
async fn a_hashtag_only_something_for_adults_carries_is_found_by_adults_alone() {
    let (app, domains) = every_domain_with(|cfg| cfg.search.index_prefix = tokuly_testkit::search_index_prefix()).await;
    domains.search.setup().await.expect("indexes");
    let (author, channel) = poster(&app, "author", 30).await;
    let adult = app.user_aged("adult", Some(18)).await;
    let minor = app.user_aged("minor", Some(17)).await;
    let unknown = app.user_aged("unknown", None).await;
    let tag = unique("only");
    let index = async || {
        domains.shorts.run_ranking().await.unwrap();
        for event in app.events("search.changed").await {
            domains.search.handle_event(event).await.unwrap();
        }
        domains.search.flush().await.unwrap();
    };
    let others = [Some(&minor), Some(&unknown), None];
    let nothing = (0, None, None);

    // Marked and unmarked, the only post of its hashtag.
    let posted = note_and_short(&app, &author, &channel, &tag, false).await;
    index().await;
    assert_eq!(found(&app, None, &tag).await, (2, Some(1), Some(1)));
    for (adults_only, theirs) in [(true, nothing), (false, (2, Some(1), Some(1)))] {
        mark(&app, &author, &posted, &tag, adults_only).await;
        let open = i64::from(!adults_only);
        assert_eq!(documents(&app, &tag).await, (Some(open), Some(open)), "the documents are a visitor's");
        // Before the indexer caught up as well as after.
        for _ in 0..2 {
            for viewer in others {
                let who = viewer.map_or("a visitor", |viewer| viewer.handle.as_str());
                assert_eq!(found(&app, viewer, &tag).await, theirs, "{who}, marked: {adults_only}");
            }
            for viewer in [&author, &adult] {
                assert_eq!(found(&app, Some(viewer), &tag).await, (2, Some(1), Some(1)), "{}", viewer.handle);
            }
            index().await;
        }
    }

    // Beside one for adults: each their own number.
    note_and_short(&app, &author, &channel, &tag, true).await;
    index().await;
    assert_eq!(documents(&app, &tag).await, (Some(1), Some(1)));
    assert_eq!(found(&app, Some(&adult), &tag).await, (2, Some(2), Some(2)));
    for viewer in others {
        assert_eq!(found(&app, viewer, &tag).await, (2, Some(1), Some(1)));
    }

    // Marked by staff, it stays its author's, who is under 18 here.
    let (young, channel) = poster(&app, "young", 17).await;
    let tag = unique("theirs");
    let (note, short) = note_and_short(&app, &young, &channel, &tag, false).await;
    let mut tx = app.core.db.begin().await.unwrap();
    for (kind, id) in [(SUBJECT_TYPE_NOTE, &note), (SUBJECT_TYPE_SHORT, &short)] {
        let marks = app.core.subjects.marks(kind).unwrap();
        // Twice: it is marked already, and counted once.
        for _ in 0..2 {
            assert!(adults_only::mark_by_staff(&mut tx, marks, kind, id.parse().unwrap(), true).await.unwrap());
        }
    }
    tx.commit().await.unwrap();
    index().await;
    assert_eq!(documents(&app, &tag).await, (Some(0), Some(0)));
    assert_eq!(found(&app, Some(&young), &tag).await, (2, Some(1), Some(1)));
    for viewer in others {
        assert_eq!(found(&app, viewer, &tag).await, nothing);
    }
}

/// The counts of a hashtag, of its notes and of its shorts: all, and those for
/// adults only. What is stored is exactly what is there.
async fn counts(app: &TestApp, tag: &str) -> (i64, i64, i64, i64) {
    let stored: (i64, i64, i64, i64) = sqlx::query_as(
        "SELECT h.note_count, h.adults_only_count, s.use_count, s.adults_only_count
         FROM hashtags h JOIN short_hashtags s ON s.tag = h.tag WHERE h.tag = $1",
    )
    .bind(tag)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    let there: (i64, i64, i64, i64) = sqlx::query_as(
        "SELECT n.of_all, n.marked, s.of_all, s.marked
         FROM (SELECT count(*) AS of_all, count(*) FILTER (WHERE adults_only) AS marked
               FROM notes WHERE listed AND $1 = ANY(hashtags)) n,
              (SELECT count(*) AS of_all, count(*) FILTER (WHERE adults_only) AS marked
               FROM shorts WHERE listed AND $1 = ANY(hashtags)) s",
    )
    .bind(tag)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    assert_eq!(stored, there);
    stored
}

/// Everything that moves the count of a hashtag moves the count of what is for adults with it.
#[tokio::test]
async fn the_marked_posts_of_a_hashtag_stay_counted() {
    let (app, domains) = every_domain().await;
    let (author, channel) = poster(&app, "author", 30).await;
    let tag = unique("counted");
    let counts = async || counts(&app, &tag).await;
    let deliver = async |topic: &str, data: &Value| {
        let (id, occurred_at) = (Uuid::now_v7(), chrono::Utc::now());
        let event = Event { id, topic: topic.to_owned(), actor_id: None, occurred_at, data: data.clone() };
        domains.notes.handle_event(event.clone()).await.unwrap();
        domains.shorts.handle_event(event).await.unwrap();
    };
    let of_author = json!({ "user_id": author.id });

    note_and_short(&app, &author, &channel, &tag, false).await;
    let marked = note_and_short(&app, &author, &channel, &tag, true).await;
    assert_eq!(counts().await, (2, 1, 2, 1), "posted");
    // What the migrations count for the posts from before them.
    for (table, migration) in [
        ("hashtags", include_str!("../../../migrations/0715_notes_hashtags_adults_only_counted.sql")),
        ("short_hashtags", include_str!("../../../migrations/1009_shorts_hashtags_adults_only_counted.sql")),
    ] {
        let mut tx = app.core.db.begin().await.unwrap();
        // It counts the hashtags of the other tests too, which write meanwhile: locked in their order.
        let lock = format!("SELECT 1 FROM {table} ORDER BY tag FOR UPDATE");
        sqlx::query(sqlx::AssertSqlSafe(lock)).execute(&mut *tx).await.unwrap();
        let forget = format!("UPDATE {table} SET adults_only_count = 0 WHERE tag = $1");
        sqlx::query(sqlx::AssertSqlSafe(forget)).bind(&tag).execute(&mut *tx).await.unwrap();
        let backfill = &migration[migration.find("UPDATE ").expect("a backfill")..];
        sqlx::raw_sql(sqlx::AssertSqlSafe(backfill)).execute(&mut *tx).await.unwrap();
        tx.commit().await.unwrap();
    }
    assert_eq!(counts().await, (2, 1, 2, 1), "counted by the migrations");
    mark(&app, &author, &marked, &tag, false).await;
    assert_eq!(counts().await, (2, 0, 2, 0), "unmarked");
    // The hashtag goes from the words together with the mark coming on, and comes back with it.
    mark(&app, &author, &marked, "another", true).await;
    let caption = |words: &str| json!({ "shortId": marked.1, "caption": words });
    let update = "shorts.v1.ShortService/UpdateShort";
    ask(&app, Some(&author), update, &caption("#another")).await.expect("updated");
    assert_eq!(counts().await, (1, 0, 1, 0), "edited away");
    mark(&app, &author, &marked, &tag, true).await;
    ask(&app, Some(&author), update, &caption(&format!("#{tag}"))).await.expect("updated");
    assert_eq!(counts().await, (2, 1, 2, 1), "edited back");

    for (locked, expected) in [(true, (0, 0, 0, 0)), (false, (2, 1, 2, 1))] {
        let settings = json!({ "settings": { "locked": locked } });
        ask(&app, Some(&author), "social.v1.FollowService/UpdateFollowSettings", &settings).await.unwrap();
        deliver("social.follow.settings_changed", &of_author).await;
        assert_eq!(counts().await, expected, "locked: {locked}");
    }

    for (kind, id) in [(SUBJECT_TYPE_NOTE, &marked.0), (SUBJECT_TYPE_SHORT, &marked.1)] {
        let before = counts().await;
        let takedown = app.take_down(kind, id).await;
        deliver("admin.content.removed", &takedown.removed).await;
        assert_ne!(counts().await, before, "{kind:?} taken down");
        app.reverse_takedown(&takedown).await;
        deliver("admin.content.restored", &takedown.restored).await;
        assert_eq!(counts().await, before, "{kind:?} given back");
    }

    // What a suspended account posted leaves the pages of its hashtags.
    for (banned, expected) in [(true, (0, 0, 0, 0)), (false, (2, 1, 2, 1))] {
        sqlx::query("UPDATE users SET banned_at = CASE WHEN $2 THEN now() END WHERE id = $1")
            .bind(author.id)
            .bind(banned)
            .execute(&app.core.db)
            .await
            .unwrap();
        let topic = if banned { "identity.user.banned" } else { "identity.user.unbanned" };
        deliver(topic, &of_author).await;
        assert_eq!(counts().await, expected, "suspended: {banned}");
    }

    let note = json!({ "noteId": marked.0 });
    ask(&app, Some(&author), "notes.v1.NoteService/DeleteNote", &note).await.expect("deleted");
    let short = json!({ "shortId": marked.1 });
    ask(&app, Some(&author), "shorts.v1.ShortService/DeleteShort", &short).await.expect("deleted");
    assert_eq!(counts().await, (1, 0, 1, 0), "deleted");
}

/// Two writers at once leave the counts right, and none waits for the other in a circle.
#[tokio::test]
async fn the_marked_posts_of_a_hashtag_stay_counted_when_everything_happens_at_once() {
    let (app, _domains) = every_domain().await;
    let (author, channel) = poster(&app, "author", 30).await;
    let edit = async |(note, short): &(String, String), words: &str, adults_only: bool| {
        let of_note = json!({ "noteId": note, "text": words, "adultsOnly": adults_only });
        let of_short = json!({ "shortId": short, "caption": words, "adultsOnly": adults_only });
        tokio::join!(
            ask(&app, Some(&author), "notes.v1.NoteService/EditNote", &of_note),
            ask(&app, Some(&author), "shorts.v1.ShortService/UpdateShort", &of_short),
        )
    };
    for _ in 0..6 {
        // Each has the hashtag the other gets, and both are marked with it.
        let (one, two) = (unique("a"), unique("b"));
        let first = note_and_short(&app, &author, &channel, &one, false).await;
        let second = note_and_short(&app, &author, &channel, &two, false).await;
        let both = format!("#{one} #{two}");
        let ((a, b), (c, d)) = tokio::join!(edit(&first, &both, true), edit(&second, &both, true));
        for edited in [a, b, c, d] {
            edited.expect("edited");
        }
        for tag in [&one, &two] {
            assert_eq!(counts(&app, tag).await, (2, 2, 2, 2));
        }

        // Staff take the mark off while the author takes the hashtag away, and while they delete the post.
        let unmark = async |kind: SubjectType, id: &str| {
            let marks = app.core.subjects.marks(kind).unwrap();
            let mut tx = app.core.db.begin().await.unwrap();
            adults_only::mark_by_staff(&mut tx, marks, kind, id.parse().unwrap(), false).await.unwrap();
            tx.commit().await.unwrap();
        };
        let delete = async |(note, short): &(String, String)| {
            let (note, short) = (json!({ "noteId": note }), json!({ "shortId": short }));
            let (note, short) = tokio::join!(
                ask(&app, Some(&author), "notes.v1.NoteService/DeleteNote", &note),
                ask(&app, Some(&author), "shorts.v1.ShortService/DeleteShort", &short),
            );
            note.and(short).expect("deleted");
        };
        let only_one = format!("#{one}");
        let (_, _, _, _, (a, b), ()) = tokio::join!(
            unmark(SUBJECT_TYPE_NOTE, &first.0),
            unmark(SUBJECT_TYPE_SHORT, &first.1),
            unmark(SUBJECT_TYPE_NOTE, &second.0),
            unmark(SUBJECT_TYPE_SHORT, &second.1),
            edit(&first, &only_one, true),
            delete(&second),
        );
        a.and(b).expect("edited");
        let (notes, _, shorts, _) = counts(&app, &one).await;
        assert_eq!((notes, shorts), (1, 1));
        assert_eq!(counts(&app, &two).await, (0, 0, 0, 0));
    }
}

/// The number a search has is that of the page, whoever is in a block with whom.
#[tokio::test]
async fn a_hashtag_has_one_number_in_search_and_on_its_page() {
    let (app, domains) = every_domain_with(|cfg| cfg.search.index_prefix = tokuly_testkit::search_index_prefix()).await;
    domains.search.setup().await.expect("indexes");
    let (author, channel) = poster(&app, "author", 30).await;
    let (young, their_channel) = poster(&app, "young", 17).await;
    let tag = unique("number");
    note_and_short(&app, &author, &channel, &tag, false).await;
    note_and_short(&app, &author, &channel, &tag, true).await;
    note_and_short(&app, &young, &their_channel, &tag, false).await;
    let theirs = note_and_short(&app, &young, &their_channel, &tag, false).await;
    let mut tx = app.core.db.begin().await.unwrap();
    for (kind, id) in [(SUBJECT_TYPE_NOTE, &theirs.0), (SUBJECT_TYPE_SHORT, &theirs.1)] {
        let marks = app.core.subjects.marks(kind).unwrap();
        adults_only::mark_by_staff(&mut tx, marks, kind, id.parse().unwrap(), true).await.unwrap();
    }
    tx.commit().await.unwrap();
    let (adult, minor) = (app.user_aged("adult", Some(18)).await, app.user_aged("minor", Some(17)).await);
    let (adult_apart, minor_apart) = (app.user_aged("a", Some(18)).await, app.user_aged("b", Some(17)).await);
    for blocker in [&adult_apart, &minor_apart] {
        let block = json!({ "userId": author.id });
        ask(&app, Some(blocker), "social.v1.FriendService/BlockUser", &block).await.expect("blocked");
    }
    domains.shorts.run_ranking().await.unwrap();
    for event in app.events("search.changed").await {
        domains.search.handle_event(event).await.unwrap();
    }
    domains.search.flush().await.unwrap();

    let expected = [
        (Some(&adult), 4),
        (Some(&author), 4),
        (Some(&minor), 2),
        (None, 2),
        // Their own, which a moderator marked.
        (Some(&young), 3),
        (Some(&adult_apart), 2),
        (Some(&minor_apart), 1),
    ];
    for (viewer, shorts) in expected {
        let who = viewer.map_or("a visitor", |viewer| viewer.handle.as_str());
        let page = ask(&app, viewer, "shorts.v1.ShortDiscoveryService/GetHashtag", &json!({ "tag": tag })).await;
        let page = page.expect("a page");
        assert_eq!(page["hashtag"]["shortCount"], json!(shorts.to_string()), "{who}: {page}");
        let listed = json!({ "tag": tag, "sort": "HASHTAG_SORT_RECENT" });
        let listed = ask(&app, viewer, "shorts.v1.ShortDiscoveryService/ListHashtagShorts", &listed).await.unwrap();
        assert_eq!(listed["shorts"].as_array().map_or(0, Vec::len) as i64, shorts, "{who}: {listed}");
        let notes = ask(&app, viewer, "notes.v1.NoteService/GetHashtagTimeline", &json!({ "tag": tag })).await.unwrap();
        let notes = notes["hashtag"]["noteCount"].as_str().and_then(|text| text.parse().ok());
        assert_eq!(found(&app, viewer, &tag).await, (2, notes, Some(shorts)), "{who}");
    }
}

/// A hashtag that trends, and whose notes were all marked since the ranking was made.
#[tokio::test]
async fn a_trending_hashtag_goes_with_its_last_note_for_everybody() {
    let (app, _domains) = every_domain().await;
    let (author, channel) = poster(&app, "author", 30).await;
    let (adult, minor) = (app.user_aged("adult", Some(18)).await, app.user_aged("minor", Some(17)).await);
    let tag = unique("trend");
    let posted = note_and_short(&app, &author, &channel, &tag, false).await;
    sqlx::query(
        "INSERT INTO hashtag_trends (language, hashtag_id, rank, score, recent_note_count, computed_at)
         SELECT '', id, 1, 1, 1, now() FROM hashtags WHERE tag = $1",
    )
    .bind(&tag)
    .execute(&app.core.db)
    .await
    .unwrap();
    for adults_only in [false, true] {
        mark(&app, &author, &posted, &tag, adults_only).await;
        for (viewer, there) in [(Some(&adult), true), (Some(&minor), !adults_only), (None, !adults_only)] {
            let trends = ask(&app, viewer, "notes.v1.NoteService/ListTrendingHashtags", &json!({})).await.unwrap();
            assert_eq!(trends.to_string().contains(&tag), there, "marked: {adults_only}: {trends}");
        }
    }
}

/// The names of the hashtags in an answer, of those that start with `prefix`.
fn tags(answer: &Value, prefix: &str) -> Vec<String> {
    let listed = answer["hashtags"].as_array().cloned().unwrap_or_default();
    let tag = |listed: &Value| listed["tag"].as_str().or(listed["hashtag"]["tag"].as_str()).unwrap().to_owned();
    listed.iter().map(tag).filter(|tag| tag.starts_with(prefix)).collect()
}

/// A list of hashtags is as long as there are hashtags for whoever looks: what is not for them takes no place in it.
#[tokio::test]
async fn a_list_of_hashtags_is_full_without_what_is_for_adults() {
    let (app, _domains) = every_domain().await;
    let (author, channel) = poster(&app, "author", 30).await;
    let (young, their_channel) = poster(&app, "young", 17).await;
    let adult = app.user_aged("adult", Some(18)).await;
    let minor = app.user_aged("minor", Some(17)).await;
    let prefix = unique("full");
    let [first, second, third, fourth] = ["a", "b", "c", "d"].map(|end| format!("{prefix}{end}"));
    // The two most used are for adults only.
    for (tag, uses, adults_only) in [(&first, 4, true), (&second, 3, true), (&third, 2, false), (&fourth, 1, false)] {
        for _ in 0..uses {
            note_and_short(&app, &author, &channel, tag, adults_only).await;
        }
    }
    // A moderator marked these: to their author the hashtag is the one with the most.
    let own = format!("{prefix}e");
    for _ in 0..3 {
        let (note, short) = note_and_short(&app, &young, &their_channel, &own, false).await;
        let mut tx = app.core.db.begin().await.unwrap();
        for (kind, id) in [(SUBJECT_TYPE_NOTE, &note), (SUBJECT_TYPE_SHORT, &short)] {
            let marks = app.core.subjects.marks(kind).unwrap();
            adults_only::mark_by_staff(&mut tx, marks, kind, id.parse().unwrap(), true).await.unwrap();
        }
        tx.commit().await.unwrap();
    }
    let expected = [
        (Some(&adult), [&first, &second]),
        (Some(&minor), [&third, &fourth]),
        (None, [&third, &fourth]),
        (Some(&young), [&own, &third]),
    ];
    for (viewer, expected) in expected {
        for procedure in ["notes.v1.NoteService/SearchHashtags", "shorts.v1.ShortDiscoveryService/SuggestHashtags"] {
            let typed = json!({ "prefix": prefix, "limit": 2 });
            let answer = ask(&app, viewer, procedure, &typed).await.unwrap();
            assert_eq!(tags(&answer, &prefix).iter().collect::<Vec<_>>(), expected, "{procedure}: {answer}");
        }
    }

    sqlx::query(
        "INSERT INTO hashtag_trends (language, hashtag_id, rank, score, recent_note_count, computed_at)
         SELECT 'en', id, row_number() OVER (ORDER BY tag), 1, 1, now() FROM hashtags WHERE tag = ANY($1)",
    )
    .bind([&first, &second, &third, &fourth].map(String::as_str))
    .execute(&app.core.db)
    .await
    .unwrap();
    // The rankings that other tests run take a rank away that they did not give: held while the lists are read.
    let mut held = loop {
        let mut tx = app.core.db.begin().await.unwrap();
        let ranked = [&first, &second, &third, &fourth].map(String::as_str);
        sqlx::query("SELECT 1 FROM short_hashtags WHERE tag = ANY($1) ORDER BY tag FOR UPDATE")
            .bind(ranked)
            .execute(&mut *tx)
            .await
            .unwrap();
        let sql = "SELECT count(*) FROM short_hashtags WHERE tag = ANY($1) AND trend_rank > 0";
        let there: i64 = sqlx::query_scalar(sql).bind(ranked).fetch_one(&mut *tx).await.unwrap();
        if there == 4 {
            break tx;
        }
        sqlx::query(
            "UPDATE short_hashtags h SET trend_rank = r.rank
             FROM (SELECT id, row_number() OVER (ORDER BY tag) AS rank FROM short_hashtags WHERE tag = ANY($1)) r
             WHERE h.id = r.id",
        )
        .bind(ranked)
        .execute(&mut *tx)
        .await
        .unwrap();
        tx.commit().await.unwrap();
    };
    for (viewer, expected) in
        [(Some(&adult), [&first, &second]), (Some(&minor), [&third, &fourth]), (None, [&third, &fourth])]
    {
        for (procedure, request) in [
            ("notes.v1.NoteService/ListTrendingHashtags", json!({ "limit": 2, "language": "en" })),
            ("shorts.v1.ShortDiscoveryService/ListTrendingHashtags", json!({ "limit": 2 })),
        ] {
            let answer = ask(&app, viewer, procedure, &request).await.unwrap();
            assert_eq!(tags(&answer, &prefix).iter().collect::<Vec<_>>(), expected, "{procedure}: {answer}");
        }
    }
    sqlx::query("SELECT 1").execute(&mut *held).await.unwrap();
}

/// The views on the page of a hashtag are those of the shorts that are there for whoever looks.
#[tokio::test]
async fn the_views_of_a_hashtag_are_those_of_the_shorts_one_may_see() {
    let (app, domains) = every_domain().await;
    let (author, channel) = poster(&app, "author", 30).await;
    let (young, their_channel) = poster(&app, "young", 17).await;
    let adult = app.user_aged("adult", Some(18)).await;
    let minor = app.user_aged("minor", Some(17)).await;
    let apart = app.user_aged("apart", Some(17)).await;
    let block = json!({ "userId": author.id });
    ask(&app, Some(&apart), "social.v1.FriendService/BlockUser", &block).await.expect("blocked");
    let tag = unique("views");
    let open = note_and_short(&app, &author, &channel, &tag, false).await;
    let marked = note_and_short(&app, &author, &channel, &tag, true).await;
    let theirs = note_and_short(&app, &young, &their_channel, &tag, false).await;
    let mut tx = app.core.db.begin().await.unwrap();
    let marks = app.core.subjects.marks(SUBJECT_TYPE_SHORT).unwrap();
    adults_only::mark_by_staff(&mut tx, marks, SUBJECT_TYPE_SHORT, theirs.1.parse().unwrap(), true).await.unwrap();
    tx.commit().await.unwrap();
    for ((_, short), views) in [(&open, 1_i64), (&marked, 20), (&theirs, 300)] {
        let short: Uuid = short.parse().unwrap();
        for sql in [
            "INSERT INTO short_hourly_stats (short_id, hour, views) VALUES ($1, date_trunc('hour', now()), $2)",
            "UPDATE shorts SET view_count = $2 WHERE id = $1",
        ] {
            sqlx::query(sql).bind(short).bind(views).execute(&app.core.db).await.unwrap();
        }
    }
    domains.shorts.run_ranking().await.unwrap();

    let expect = async |when: &str, of_minor: i64, of_young: i64, of_apart: i64| {
        let viewers = [
            (Some(&adult), 321),
            (Some(&author), 321),
            (Some(&minor), of_minor),
            (None, of_minor),
            (Some(&young), of_young),
            (Some(&apart), of_apart),
        ];
        for (viewer, views) in viewers {
            let who = viewer.map_or("a visitor", |viewer| viewer.handle.as_str());
            let page = ask(&app, viewer, "shorts.v1.ShortDiscoveryService/GetHashtag", &json!({ "tag": tag })).await;
            match page {
                Ok(page) => assert_eq!(page["hashtag"]["viewCount"], json!(views.to_string()), "{when}, {who}: {page}"),
                Err(reason) => assert_eq!((reason.as_str(), views), ("HASHTAG_NOT_FOUND", 0), "{when}, {who}"),
            }
        }
    };
    expect("counted by the ranking", 1, 301, 0).await;
    // The marks move them at once, without a ranking.
    mark(&app, &author, &marked, &tag, false).await;
    expect("unmarked", 21, 321, 0).await;
    mark(&app, &author, &marked, &tag, true).await;
    expect("marked", 1, 301, 0).await;

    // What the migration counts for the shorts from before it.
    let migration = include_str!("../../../migrations/1012_shorts_hashtags_adults_only_views_counted.sql");
    let mut tx = app.core.db.begin().await.unwrap();
    sqlx::query("SELECT 1 FROM short_hashtags ORDER BY tag FOR UPDATE").execute(&mut *tx).await.unwrap();
    let forget = "UPDATE short_hashtags SET adults_only_view_count = 0 WHERE tag = $1";
    sqlx::query(forget).bind(&tag).execute(&mut *tx).await.unwrap();
    let backfill = &migration[migration.find("UPDATE ").expect("a backfill")..];
    sqlx::raw_sql(sqlx::AssertSqlSafe(backfill)).execute(&mut *tx).await.unwrap();
    tx.commit().await.unwrap();
    expect("counted by the migration", 1, 301, 0).await;
}

/// A notification about something for adults is in no inbox of anybody else,
/// and no webhook of theirs hears of it either.
#[tokio::test]
async fn nobody_else_is_told_of_what_is_for_adults() {
    let (app, domains) = every_domain().await;
    let author = app.user_aged("author", Some(30)).await;
    let moderator = app.user_with_roles("moderator", &["moderator"]).await;
    app.aged(&moderator, Some(30)).await;
    let adult = app.user_aged("adult", Some(18)).await;
    let minor = app.user_aged("minor", Some(17)).await;
    for person in [&adult, &minor] {
        sqlx::query(
            "INSERT INTO dev_webhooks (account_id, url, description, event_types, secret_sealed, secret_hint)
             VALUES ($1, 'https://hooks.example/tokuly', '', ARRAY['notification.created'], '', '')",
        )
        .bind(person.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    }
    for thing in post_everything(&app, &author, &moderator).await {
        if thing.kind == SUBJECT_TYPE_UNSPECIFIED {
            continue;
        }
        for (person, told) in [(&adult, true), (&minor, false)] {
            let title = unique("title");
            let request = NotificationRequest::new(
                person.id,
                "video.published",
                Localized::same(title.clone()),
                Localized::same("body"),
                "/watch/1",
            )
            .actor(author.id)
            .subject(thing.kind, Uuid::parse_str(&thing.id).unwrap());
            let event = Event {
                id: Uuid::now_v7(),
                topic: NOTIFY_TOPIC.to_owned(),
                actor_id: Some(author.id),
                occurred_at: chrono::Utc::now(),
                data: serde_json::to_value(&request).unwrap(),
            };
            domains.notify.handle_request(&event).await.unwrap();
            let inbox = ask(&app, Some(person), "notify.v1.InboxService/ListNotifications", &json!({})).await.unwrap();
            assert_eq!(inbox.to_string().contains(&title), told, "{:?} in the inbox: {inbox}", thing.kind);
            let sent = domains.dev.fan_out(&event).await.unwrap();
            assert_eq!(sent == 1, told, "{:?} to a webhook", thing.kind);
        }
    }
}

/// Runs the case about `subject` that a report opened.
async fn resolve(app: &TestApp, domains: &Domains, moderator: &TestUser, owner: &TestUser, action: &str) {
    for event in app.events("engagement.report.created").await {
        domains.admin.handle_event(event).await.unwrap();
    }
    let cases = json!({ "ownerId": owner.id });
    let case = make(app, moderator, "admin.v1.ModerationService/ListCases", "/cases/0/id", cases).await;
    let request = json!({ "caseId": case, "action": action, "reason": "おとな向けの内容" });
    ask(app, Some(moderator), "admin.v1.ModerationService/ResolveCase", &request).await.expect("resolved");
}

#[tokio::test]
async fn a_moderators_mark_stays_until_an_appeal_is_won() {
    let (app, domains) = every_domain().await;
    let author = app.user_aged("author", Some(30)).await;
    let moderator = app.user_with_roles("moderator", &["moderator"]).await;
    let second = app.user_with_roles("second", &["moderator"]).await;
    let minor = app.user_aged("minor", Some(17)).await;
    let request = json!({ "handle": unique("v"), "name": "チャンネル" });
    let channel = make(&app, &author, "video.v1.ChannelService/CreateChannel", "/channel/summary/id", request).await;
    let asset = tokuly_media::testing::ready_video(&app.core, author.id, AssetPurpose::ASSET_PURPOSE_VIDEO);
    let asset = asset.await.unwrap().id;
    let request = json!({ "channelId": channel, "title": "動画", "visibility": "VISIBILITY_PUBLIC", "assetId": asset });
    let id = make(&app, &author, "video.v1.VideoService/CreateVideo", "/video/summary/id", request).await;
    let of_video = json!({ "videoId": id });
    ask(&app, Some(&author), "video.v1.VideoService/PublishVideo", &of_video).await.unwrap();
    let open = async || ask(&app, Some(&minor), "video.v1.VideoService/GetVideo", &of_video).await.map(|_| ());
    open().await.expect("unmarked");

    let report = json!({
        "subject": { "type": "SUBJECT_TYPE_VIDEO", "id": id }, "category": "REPORT_CATEGORY_SEXUAL", "text": "おとな向け",
    });
    ask(&app, Some(&minor), "engagement.v1.ReportService/CreateReport", &report).await.unwrap();
    resolve(&app, &domains, &moderator, &author, "MODERATION_ACTION_KIND_MARK_ADULTS_ONLY").await;
    assert_eq!(open().await.unwrap_err(), adults_only::REASON);
    let unmark = json!({ "videoId": id, "adultsOnly": false });
    let refused = ask(&app, Some(&author), "video.v1.VideoService/UpdateVideo", &unmark).await.unwrap_err();
    assert_eq!(refused, "ADULTS_ONLY_BY_STAFF");

    let decision = make(&app, &author, "admin.v1.DecisionService/ListMyDecisions", "/decisions/0/id", json!({})).await;
    let request = json!({ "decisionId": decision, "text": "ふつうの動画" });
    ask(&app, Some(&author), "admin.v1.DecisionService/AppealDecision", &request).await.expect("appealed");
    let appeal = make(&app, &second, "admin.v1.AppealService/ListAppeals", "/appeals/0/id", json!({})).await;
    let request = json!({ "appealId": appeal, "outcome": "APPEAL_OUTCOME_REVERSED", "answer": "ふつうの動画" });
    ask(&app, Some(&second), "admin.v1.AppealService/AnswerAppeal", &request).await.expect("answered");
    open().await.expect("the mark is off again");
}
