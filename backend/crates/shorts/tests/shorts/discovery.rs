//! `ShortDiscoveryService`: hashtag pages, trending hashtags, sound pages
//! and the creator grid; and what a block does and does not give away.
use crate::common;

use common::*;
use tokuly_proto::{common::Visibility, shorts::*};
use tokuly_testkit::TestUser;

async fn hashtag(ctx: &Ctx, viewer: Option<&TestUser>, tag: &str) -> Result<Hashtag, tokuly_testkit::RpcError> {
    let request = GetHashtagRequest { tag: tag.to_owned(), ..Default::default() };
    let response: GetHashtagResponse = ctx.call(DISCOVERY, "GetHashtag", viewer, &request).await?;
    Ok(response.hashtag.as_option().cloned().expect("the hashtag"))
}

async fn tagged(
    ctx: &Ctx,
    viewer: Option<&TestUser>,
    tag: &str,
    sort: HashtagSort,
    limit: i32,
    cursor: &str,
) -> ListHashtagShortsResponse {
    let request = ListHashtagShortsRequest {
        tag: tag.to_owned(),
        sort: sort.into(),
        page: page(limit, cursor),
        ..Default::default()
    };
    ctx.call(DISCOVERY, "ListHashtagShorts", viewer, &request).await.expect("hashtag page")
}

async fn trending(ctx: &Ctx) -> Vec<Hashtag> {
    let request = ListTrendingHashtagsRequest { limit: 50, ..Default::default() };
    let response: ListTrendingHashtagsResponse =
        ctx.call(DISCOVERY, "ListTrendingHashtags", None, &request).await.unwrap();
    response.hashtags
}

async fn ctx_hashtag_id(ctx: &Ctx, tag: &str) -> uuid::Uuid {
    sqlx::query_scalar("SELECT id FROM short_hashtags WHERE tag = $1")
        .bind(tag)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap()
}

/// Gives a short `views` in the current hour, through the buffer and its flush.
async fn engagement(ctx: &Ctx, short_id: &str, views: i64) {
    let _lock = playback_lock().await;
    let prefix = tokuly_testkit::test_run_prefix();
    let short = id(short_id).simple().to_string();
    let _: () = redis::pipe()
        .cmd("HINCRBY")
        .arg(format!("{prefix}:shorts:pending:{short}"))
        .arg("views")
        .arg(views)
        .ignore()
        .cmd("SADD")
        .arg(format!("{prefix}:shorts:pending"))
        .arg(&short)
        .ignore()
        .query_async(&mut ctx.app.core.cache.conn())
        .await
        .unwrap();
    ctx.flush().await;
}

#[tokio::test]
async fn hashtag_pages_list_public_shorts_by_rank_or_by_age() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let carol = ctx.app.user("carol").await;
    let a = ctx.channel(&alice, "a").await;
    let b = ctx.channel(&bob, "b").await;
    let c = ctx.channel(&carol, "c").await;
    let tag = unique("お祭り");
    let first = ctx.short(&alice, &a, &format!("一番目 #{tag}")).await;
    let second = ctx.short(&bob, &b, &format!("二番目 ＃{}", tag.to_uppercase())).await;
    ctx.short(&carol, &c, &format!("三番目 #{tag} #ほかのタグ")).await;
    ctx.short_with(&alice, &a, &format!("フレンド限定 #{tag}"), |request| {
        request.visibility = Visibility::VISIBILITY_FRIENDS.into()
    })
    .await;

    // Named with or without the sign, in any case and width.
    for name in [tag.clone(), format!("#{tag}"), format!("＃{}", tag.to_uppercase())] {
        let found = hashtag(&ctx, None, &name).await.unwrap();
        assert_eq!((found.tag.as_str(), found.short_count), (tag.as_str(), 3));
    }
    let recent = tagged(&ctx, None, &tag, HashtagSort::HASHTAG_SORT_RECENT, 0, "").await;
    assert_eq!(captions(&recent.shorts).iter().map(|c| &c[..9]).collect::<Vec<_>>(), ["三番目", "二番目", "一番目"]);

    // RECENT pages hold while shorts are posted.
    let page_one = tagged(&ctx, None, &tag, HashtagSort::HASHTAG_SORT_RECENT, 2, "").await;
    assert_eq!(page_one.shorts.len(), 2);
    let cursor = page_one.page.as_option().unwrap().next_cursor.clone();
    ctx.short(&bob, &b, &format!("四番目 #{tag}")).await;
    let page_two = tagged(&ctx, None, &tag, HashtagSort::HASHTAG_SORT_RECENT, 2, &cursor).await;
    assert_eq!(page_two.shorts.iter().map(|short| short.id.as_str()).collect::<Vec<_>>(), [first.id.as_str()]);
    assert!(!page_two.page.as_option().unwrap().has_more);

    // TOP follows the ranking: the short people watch comes first.
    engagement(&ctx, &second.id, 500).await;
    let _ranking = ranking_lock().await;
    ctx.shorts.run_ranking().await.unwrap();
    let top = tagged(&ctx, None, &tag, HashtagSort::HASHTAG_SORT_TOP, 2, "").await;
    assert_eq!(top.shorts[0].id, second.id);
    let rest =
        tagged(&ctx, None, &tag, HashtagSort::HASHTAG_SORT_UNSPECIFIED, 2, &top.page.as_option().unwrap().next_cursor)
            .await;
    let mut all: Vec<String> = top.shorts.iter().chain(&rest.shorts).map(|short| short.id.clone()).collect();
    assert_eq!(all.len(), 4, "every short once across the pages");
    all.sort();
    all.dedup();
    assert_eq!(all.len(), 4);
    assert_eq!(hashtag(&ctx, None, &tag).await.unwrap().view_count, 500);
    // The order a reader pages through does not move under them: scores
    // change between two pages (another short overtakes), and the pages
    // still hold every short exactly once.
    tokuly_shorts::snapshot::forget(&ctx.app.core, &tokuly_shorts::hashtags::top_key(ctx_hashtag_id(&ctx, &tag).await))
        .await
        .unwrap();
    let page_one = tagged(&ctx, None, &tag, HashtagSort::HASHTAG_SORT_TOP, 2, "").await;
    engagement(&ctx, &first.id, 90_000).await;
    ctx.shorts.run_ranking().await.unwrap();
    let page_two =
        tagged(&ctx, None, &tag, HashtagSort::HASHTAG_SORT_TOP, 2, &page_one.page.as_option().unwrap().next_cursor)
            .await;
    let mut paged: Vec<String> = page_one.shorts.iter().chain(&page_two.shorts).map(|short| short.id.clone()).collect();
    assert_eq!(paged.len(), 4);
    paged.sort();
    paged.dedup();
    assert_eq!(paged.len(), 4, "nothing twice, nothing skipped");

    // Completion while typing a caption.
    let typed = SuggestHashtagsRequest { prefix: format!("#{}", &tag[..tag.len() - 4]), ..Default::default() };
    let suggested: SuggestHashtagsResponse =
        ctx.call(DISCOVERY, "SuggestHashtags", Some(&alice), &typed).await.unwrap();
    assert!(suggested.hashtags.iter().any(|found| found.tag == tag && found.short_count == 4));
    let nothing = SuggestHashtagsRequest { prefix: "% _".into(), ..Default::default() };
    let suggested: SuggestHashtagsResponse = ctx.call(DISCOVERY, "SuggestHashtags", None, &nothing).await.unwrap();
    assert!(suggested.hashtags.is_empty());

    // What is not a hashtag, and what nobody uses.
    assert_eq!(hashtag(&ctx, None, "two words").await.unwrap_err().reason, "HASHTAG_INVALID");
    assert_eq!(hashtag(&ctx, None, &unique("誰も使わない")).await.unwrap_err().reason, "HASHTAG_NOT_FOUND");
    assert!(tagged(&ctx, None, &unique("誰も使わない"), HashtagSort::HASHTAG_SORT_TOP, 0, "").await.shorts.is_empty());
    let bad = ListHashtagShortsRequest { tag: tag.clone(), page: page(2, "garbage"), ..Default::default() };
    assert_eq!(ctx.reason(DISCOVERY, "ListHashtagShorts", None, &bad).await, "INVALID_CURSOR");
    let bad = ListHashtagShortsRequest { tag: "two words".into(), ..Default::default() };
    assert_eq!(ctx.reason(DISCOVERY, "ListHashtagShorts", None, &bad).await, "HASHTAG_INVALID");
}

#[tokio::test]
async fn a_block_shows_in_no_count() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let vera = ctx.app.user("vera").await;
    let a = ctx.channel(&alice, "a").await;
    let b = ctx.channel(&bob, "b").await;
    let (shared, hers) = (unique("みんなの"), unique("ありすだけの"));
    let original = ctx.short(&alice, &a, &format!("元 #{shared} #{hers}")).await;
    engagement(&ctx, &original.id, 40).await;
    let sound_id = original.sound.as_option().unwrap().id.clone();
    let remix_of = |short_id: &str| RemixInput {
        short_id: short_id.to_owned(),
        kind: RemixKind::REMIX_KIND_REMIX.into(),
        ..Default::default()
    };
    let bobs = ctx.short(&bob, &b, &format!("ボブの #{shared}")).await;
    let alices_remix_of_bobs = ctx
        .short_with(&alice, &a, "ありすのリミックス", |request| {
            request.remix = buffa::MessageField::some(remix_of(&bobs.id))
        })
        .await;
    let bobs_use = ctx
        .short_with(&bob, &b, "ボブが音を使う", |request| {
            let alices_sound =
                SoundInput { sound: Some(sound_input::Sound::SoundId(sound_id.clone())), ..Default::default() };
            request.sound = buffa::MessageField::some(alices_sound);
            request.remix = buffa::MessageField::some(remix_of(&original.id));
        })
        .await;
    let _ranking = ranking_lock().await;
    ctx.shorts.run_ranking().await.unwrap();

    let sound = |viewer: Option<&TestUser>| {
        let ctx = &ctx;
        let sound_id = sound_id.clone();
        let viewer = viewer.cloned();
        async move {
            let request = GetSoundRequest { sound_id, ..Default::default() };
            let response: GetSoundResponse = ctx.call(DISCOVERY, "GetSound", viewer.as_ref(), &request).await.unwrap();
            response.sound.as_option().cloned().unwrap()
        }
    };
    // Before: vera sees what everyone sees.
    assert_eq!(hashtag(&ctx, Some(&vera), &shared).await.unwrap().short_count, 2);
    assert_eq!(hashtag(&ctx, Some(&vera), &hers).await.unwrap().short_count, 1);
    assert_eq!(
        (sound(Some(&vera)).await.use_count, sound(Some(&vera)).await.origin_short_id.as_str()),
        (2, original.short_id.as_str())
    );
    assert_eq!(ctx.get(Some(&vera), &bobs.id).await.unwrap().remix_count, 1);

    // Alice blocks vera. For vera, alice's shorts are gone, and every number
    // agrees with the lists she can still get: nothing says "hidden from you".
    ctx.block(&alice, &vera).await;
    assert_eq!(ctx.get(Some(&vera), &original.id).await.unwrap_err().reason, "SHORT_NOT_FOUND");
    let tag_for_vera = hashtag(&ctx, Some(&vera), &shared).await.unwrap();
    let page_for_vera = tagged(&ctx, Some(&vera), &shared, HashtagSort::HASHTAG_SORT_RECENT, 0, "").await;
    assert_eq!((tag_for_vera.short_count, page_for_vera.shorts.len()), (1, 1));
    assert_eq!(tag_for_vera.view_count, 0, "the views of the hidden short are not hers to add up");
    // A hashtag only alice used does not exist for vera, as if alice had deleted the short.
    assert_eq!(hashtag(&ctx, Some(&vera), &hers).await.unwrap_err().reason, "HASHTAG_NOT_FOUND");
    let typed = SuggestHashtagsRequest { prefix: hers.clone(), ..Default::default() };
    let suggested: SuggestHashtagsResponse = ctx.call(DISCOVERY, "SuggestHashtags", Some(&vera), &typed).await.unwrap();
    assert!(suggested.hashtags.is_empty());
    // The sound is still a page (bob's short uses it), without its origin.
    let for_vera = sound(Some(&vera)).await;
    assert_eq!((for_vera.use_count, for_vera.origin_short_id.as_str(), for_vera.reusable), (1, "", false));
    assert!(for_vera.channel.as_option().is_none() && for_vera.cover.as_option().is_none());
    let list = ListSoundShortsRequest { sound_id: sound_id.clone(), ..Default::default() };
    let using: ListSoundShortsResponse = ctx.call(DISCOVERY, "ListSoundShorts", Some(&vera), &list).await.unwrap();
    assert_eq!(captions(&using.shorts), ["ボブが音を使う"]);
    // On bob's shorts: the sound and the remix source without alice, the remix count without hers.
    let seen = ctx.get(Some(&vera), &bobs_use.id).await.unwrap();
    assert_eq!(seen.sound.as_option().unwrap().use_count, 1);
    assert!(seen.remix_of.as_option().unwrap().short_id.is_empty());
    assert_eq!(ctx.get(Some(&vera), &bobs.id).await.unwrap().remix_count, 0);
    let remixes = ListRemixesRequest { short_id: bobs.id.clone(), ..Default::default() };
    let listed: ListRemixesResponse = ctx.call(SHORTS, "ListRemixes", Some(&vera), &remixes).await.unwrap();
    assert!(listed.shorts.is_empty());

    // Everyone else is unaffected.
    assert_eq!(hashtag(&ctx, Some(&bob), &shared).await.unwrap().short_count, 2);
    assert_eq!(hashtag(&ctx, None, &shared).await.unwrap().view_count, 40);
    assert_eq!(sound(None).await.use_count, 2);
    assert_eq!(ctx.get(Some(&bob), &bobs.id).await.unwrap().remix_count, 1);

    // Had alice deleted her shorts instead, vera would see exactly the same.
    let blocked_view =
        (tag_for_vera.short_count, for_vera.use_count, for_vera.origin_short_id.clone(), for_vera.reusable);
    ctx.delete(&alice, &original.id).await;
    ctx.delete(&alice, &alices_remix_of_bobs.id).await;
    let after = sound(None).await;
    let deleted_view = (
        hashtag(&ctx, None, &shared).await.unwrap().short_count,
        after.use_count,
        after.origin_short_id.clone(),
        after.reusable,
    );
    assert_eq!(blocked_view, deleted_view);
    assert_eq!(hashtag(&ctx, None, &hers).await.unwrap_err().reason, "HASHTAG_NOT_FOUND");
}

/// The stored counts of a hashtag, a sound or a short, and what they are when the rows are counted again.
async fn stored_and_counted(ctx: &Ctx, sql: &str, key: &str) -> (Vec<i64>, Vec<i64>) {
    sqlx::query_as(sqlx::AssertSqlSafe(sql.to_owned())).bind(key).fetch_one(&ctx.app.core.db).await.unwrap()
}

/// The views of a hashtag leave with a short and come back with it, whatever takes it off the page, and also when it
/// was the only one there and the ranking never runs.
#[tokio::test]
async fn the_views_of_a_hashtag_go_with_its_last_short() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let (a, b) = (ctx.channel(&alice, "a").await, ctx.channel(&bob, "b").await);
    let banned = async |banned: bool| {
        sqlx::query("UPDATE users SET banned_at = CASE WHEN $2 THEN now() END WHERE id = $1")
            .bind(alice.id)
            .bind(banned)
            .execute(&ctx.app.core.db)
            .await
            .unwrap();
        let topic = if banned { "identity.user.banned" } else { "identity.user.unbanned" };
        ctx.deliver_event(topic, None, serde_json::json!({ "user_id": alice.id })).await;
    };
    let locked = async |locked: bool| {
        ctx.set_locked(&alice, locked).await;
        ctx.deliver_lock_change(&alice).await;
    };
    let caption = async |short_id: &str, caption: &str| {
        let request = UpdateShortRequest {
            short_id: short_id.to_owned(),
            caption: Some(caption.to_owned()),
            ..Default::default()
        };
        ctx.update(&alice, &request).await.unwrap();
    };
    for way in ["hidden", "retagged", "locked", "suspended", "deleted"] {
        let tag = unique("last");
        let last = ctx.short(&alice, &a, &format!("最後の一本 #{tag}")).await;
        engagement(&ctx, &last.id, 50).await;
        assert_eq!(hashtag(&ctx, None, &tag).await.unwrap().view_count, 50, "{way}: as they are counted");
        match way {
            "hidden" => drop(ctx.set_visibility(&alice, &last.id, Visibility::VISIBILITY_PRIVATE).await),
            "retagged" => caption(&last.id, "タグなし").await,
            "locked" => locked(true).await,
            "suspended" => banned(true).await,
            _ => ctx.delete(&alice, &last.id).await,
        }
        assert_eq!(hashtag(&ctx, None, &tag).await.unwrap_err().reason, "HASHTAG_NOT_FOUND", "{way}");
        // Views that were still on their way count for the short, not for a page it is no longer on.
        if way != "deleted" {
            engagement(&ctx, &last.id, 7).await;
        }
        // The next to use the tag starts from nothing.
        ctx.short(&bob, &b, &format!("つぎの一本 #{tag}")).await;
        let page = hashtag(&ctx, None, &tag).await.unwrap();
        assert_eq!((page.short_count, page.view_count), (1, 0), "{way}");
        match way {
            "hidden" => drop(ctx.set_visibility(&alice, &last.id, Visibility::VISIBILITY_PUBLIC).await),
            "retagged" => caption(&last.id, &format!("またタグ #{tag}")).await,
            "locked" => locked(false).await,
            "suspended" => banned(false).await,
            _ => continue,
        }
        let page = hashtag(&ctx, None, &tag).await.unwrap();
        assert_eq!((page.short_count, page.view_count), (2, 57), "{way}, and back");
    }
}

/// The uses of a sound and the remixes of a short are what is on the page behind the number, for everybody who
/// looks, however the shorts were marked, hidden and deleted.
#[tokio::test]
async fn uses_and_remixes_count_what_the_viewer_finds() {
    let ctx = start().await;
    let author = ctx.app.user_aged("author", Some(30)).await;
    let young = ctx.app.user_aged("young", Some(17)).await;
    let adult = ctx.app.user_aged("adult", Some(18)).await;
    let minor = ctx.app.user_aged("minor", Some(17)).await;
    let apart = ctx.app.user_aged("apart", Some(30)).await;
    let (a, y) = (ctx.channel(&author, "a").await, ctx.channel(&young, "y").await);
    ctx.block(&apart, &author).await;
    let original = ctx.short(&young, &y, "元").await;
    let sound_id = original.sound.as_option().unwrap().id.clone();
    let using = |request: &mut CreateShortRequest| {
        let sound = SoundInput { sound: Some(sound_input::Sound::SoundId(sound_id.clone())), ..Default::default() };
        request.sound = buffa::MessageField::some(sound);
        request.remix = buffa::MessageField::some(RemixInput {
            short_id: original.id.clone(),
            kind: RemixKind::REMIX_KIND_REMIX.into(),
            ..Default::default()
        });
    };
    let open = ctx.short_with(&author, &a, "だれでも", using).await;
    let marked = ctx
        .short_with(&author, &a, "おとな向け", |request| {
            using(request);
            request.adults_only = true;
        })
        .await;
    let theirs = ctx.short_with(&young, &y, "若い人の", using).await;
    let staff = async |short_id: &str, mark: bool| {
        let core = &ctx.app.core;
        let kind = tokuly_proto::common::SubjectType::SUBJECT_TYPE_SHORT;
        let mut tx = core.db.begin().await.unwrap();
        let marks = core.subjects.marks(kind).unwrap();
        tokuly_core::adults_only::mark_by_staff(&mut tx, marks, kind, id(short_id), mark).await.unwrap();
        tx.commit().await.unwrap();
    };
    let agree = async |when: &str, remixes: [usize; 6]| {
        let viewers = [Some(&adult), Some(&author), Some(&minor), None, Some(&young), Some(&apart)];
        for (viewer, remixes) in viewers.into_iter().zip(remixes) {
            let who = viewer.map_or("a visitor", |viewer| viewer.handle.as_str());
            let sound = GetSoundRequest { sound_id: sound_id.clone(), ..Default::default() };
            let sound: GetSoundResponse = ctx.call(DISCOVERY, "GetSound", viewer, &sound).await.unwrap();
            let list = ListSoundShortsRequest { sound_id: sound_id.clone(), ..Default::default() };
            let uses: ListSoundShortsResponse = ctx.call(DISCOVERY, "ListSoundShorts", viewer, &list).await.unwrap();
            // The original is a use as well.
            let count = sound.sound.as_option().unwrap().use_count;
            assert_eq!((count as usize, uses.shorts.len()), (remixes + 1, remixes + 1), "{when}, {who}: uses");
            let list = ListRemixesRequest { short_id: original.id.clone(), ..Default::default() };
            let listed: ListRemixesResponse = ctx.call(SHORTS, "ListRemixes", viewer, &list).await.unwrap();
            let seen = ctx.get(viewer, &original.id).await.unwrap();
            assert_eq!((seen.remix_count as usize, listed.shorts.len()), (remixes, remixes), "{when}, {who}: remixes");
            assert_eq!(seen.sound.as_option().unwrap().use_count, count, "{when}, {who}: the sound on a short");
        }
        let marks = "FILTER (WHERE s.adults_only)";
        let (stored, counted) = stored_and_counted(
            &ctx,
            &format!(
                "SELECT ARRAY[use_count, adults_only_count],
                        (SELECT ARRAY[count(*), count(*) {marks}] FROM shorts s WHERE s.sound_id = d.id AND s.listed)
                 FROM short_sounds d WHERE id = $1::uuid"
            ),
            &sound_id,
        )
        .await;
        assert_eq!(stored, counted, "{when}: the sound");
        let (stored, counted) = stored_and_counted(
            &ctx,
            &format!(
                "SELECT ARRAY[remix_count, adults_only_remix_count],
                        (SELECT ARRAY[count(*), count(*) {marks}] FROM shorts s WHERE s.remix_of_id = o.id AND s.listed)
                 FROM shorts o WHERE id = $1::uuid"
            ),
            &original.id,
        )
        .await;
        assert_eq!(stored, counted, "{when}: the original");
    };
    // In the order adult, author, minor, a visitor, young, apart.
    agree("one marked", [3, 3, 2, 2, 2, 1]).await;
    staff(&theirs.id, true).await;
    agree("the short of an underage account marked by staff", [3, 3, 1, 1, 2, 1]).await;
    ctx.set_visibility(&author, &marked.id, Visibility::VISIBILITY_PRIVATE).await;
    agree("a marked one hidden", [2, 2, 1, 1, 2, 1]).await;
    let mark = |short_id: &str, adults_only: bool| UpdateShortRequest {
        short_id: short_id.to_owned(),
        adults_only: Some(adults_only),
        ..Default::default()
    };
    ctx.update(&author, &mark(&marked.id, false)).await.unwrap();
    agree("a hidden one unmarked", [2, 2, 1, 1, 2, 1]).await;
    ctx.set_visibility(&author, &marked.id, Visibility::VISIBILITY_PUBLIC).await;
    ctx.update(&author, &mark(&open.id, true)).await.unwrap();
    agree("the marks the other way round", [3, 3, 1, 1, 2, 1]).await;
    ctx.delete(&author, &open.id).await;
    agree("a marked one deleted", [2, 2, 1, 1, 2, 1]).await;
    staff(&theirs.id, false).await;
    agree("the mark of staff taken off", [2, 2, 2, 2, 2, 1]).await;
}

#[tokio::test]
async fn nobody_trends_a_hashtag_alone() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let a = ctx.channel(&alice, "a").await;
    let b = ctx.channel(&bob, "b").await;
    let (together, alone) = (unique("流行"), unique("ひとりで"));
    let one = ctx.short(&alice, &a, &format!("#{together}")).await;
    let two = ctx.short(&bob, &b, &format!("#{together}")).await;
    let solo = ctx.short(&alice, &a, &format!("#{alone}")).await;
    let solo_again = ctx.short(&alice, &a, &format!("もう一本 #{alone}")).await;
    engagement(&ctx, &one.id, 30).await;
    engagement(&ctx, &two.id, 20).await;
    engagement(&ctx, &solo.id, 10_000).await;
    engagement(&ctx, &solo_again.id, 10_000).await;
    let _ranking = ranking_lock().await;
    ctx.shorts.run_ranking().await.unwrap();

    let now_trending = trending(&ctx).await;
    let found = now_trending.iter().find(|tag| tag.tag == together).expect("two channels make a trend");
    assert!(found.trending_rank >= 1 && found.short_count == 2 && found.view_count == 50);
    assert!(now_trending.iter().all(|tag| tag.tag != alone), "one channel, however loud, does not");
    assert!(now_trending.windows(2).all(|pair| pair[0].trending_rank < pair[1].trending_rank), "strongest first");
    assert_eq!(hashtag(&ctx, None, &alone).await.unwrap().trending_rank, 0);
    assert_eq!(hashtag(&ctx, None, &together).await.unwrap().trending_rank, found.trending_rank);

    // The hashtag is searchable with its count...
    let documents = |tag: String| {
        let ctx = &ctx;
        async move {
            ctx.app
                .events("search.changed")
                .await
                .into_iter()
                .filter(|event| event.data["kind"] == "hashtag" && event.data["doc"]["title"] == format!("#{tag}"))
                .map(|event| event.data["doc"]["score"].as_f64().unwrap_or(-1.0))
                .collect::<Vec<f64>>()
        }
    };
    // (Other tests run the ranking worker too, so a document may have been
    // written while the hashtag had one short; the latest is what counts.)
    let written = documents(together.clone()).await;
    assert_eq!(written.last(), Some(&2.0), "{written:?}");
    // ...which follows its use, and is not rewritten while nothing changes.
    ctx.short(&alice, &a, &format!("三本目 #{together}")).await;
    ctx.shorts.run_ranking().await.unwrap();
    ctx.shorts.run_ranking().await.unwrap();
    let written = documents(together.clone()).await;
    assert_eq!(written.last(), Some(&3.0), "{written:?}");
    assert!(written.windows(2).all(|pair| pair[0] < pair[1]), "one document per count: {written:?}");

    // When the shorts go quiet the trend ends; when they are gone, so is the hashtag.
    sqlx::query("DELETE FROM short_hourly_stats WHERE short_id = ANY($1)")
        .bind(vec![id(&one.id), id(&two.id)])
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.shorts.run_ranking().await.unwrap();
    assert!(trending(&ctx).await.iter().all(|tag| tag.tag != together));
    assert_eq!(hashtag(&ctx, None, &together).await.unwrap().trending_rank, 0);
    ctx.delete(&alice, &solo.id).await;
    ctx.delete(&alice, &solo_again.id).await;
    ctx.shorts.run_ranking().await.unwrap();
    let removed = ctx
        .app
        .events("search.changed")
        .await
        .into_iter()
        .filter(|event| event.data["kind"] == "hashtag" && event.data["doc"].is_null())
        .count();
    assert!(removed >= 1, "a hashtag nothing public carries leaves the index");
}

#[tokio::test]
async fn the_grid_can_be_sorted_by_views() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let bob = ctx.app.user("bob").await;
    let channel = ctx.channel(&alice, "ch").await;
    let quiet = ctx.short(&alice, &channel, "あまり見られない").await;
    let popular = ctx.short(&alice, &channel, "よく見られる").await;
    let middling = ctx.short(&alice, &channel, "そこそこ").await;
    engagement(&ctx, &popular.id, 900).await;
    engagement(&ctx, &middling.id, 90).await;
    engagement(&ctx, &quiet.id, 9).await;

    let grid = |sort: ChannelShortSort, limit: i32, cursor: String| {
        let ctx = &ctx;
        let bob = &bob;
        let channel_id = format!("@{}", channel.summary.handle);
        async move {
            let request = ListChannelShortsRequest {
                channel_id,
                sort: sort.into(),
                page: page(limit, &cursor),
                ..Default::default()
            };
            ctx.call::<_, ListChannelShortsResponse>(DISCOVERY, "ListChannelShorts", Some(bob), &request).await
        }
    };
    let latest = grid(ChannelShortSort::CHANNEL_SHORT_SORT_UNSPECIFIED, 0, String::new()).await.unwrap();
    assert_eq!(captions(&latest.shorts), ["そこそこ", "よく見られる", "あまり見られない"]);
    let by_views = grid(ChannelShortSort::CHANNEL_SHORT_SORT_POPULAR, 2, String::new()).await.unwrap();
    assert_eq!(captions(&by_views.shorts), ["よく見られる", "そこそこ"]);
    let cursor = by_views.page.as_option().unwrap().next_cursor.clone();
    let rest = grid(ChannelShortSort::CHANNEL_SHORT_SORT_POPULAR, 2, cursor).await.unwrap();
    assert_eq!(captions(&rest.shorts), ["あまり見られない"]);
    assert_eq!(
        grid(ChannelShortSort::CHANNEL_SHORT_SORT_LATEST, 2, "garbage".into()).await.unwrap_err().reason,
        "INVALID_CURSOR"
    );
    let nowhere = ListChannelShortsRequest { channel_id: unique("nochannel"), ..Default::default() };
    assert_eq!(ctx.reason(DISCOVERY, "ListChannelShorts", None, &nowhere).await, "CHANNEL_NOT_FOUND");
}

#[tokio::test]
async fn a_profile_lists_a_persons_shorts_as_the_viewer_may_see_them() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let friend = ctx.app.user("friend").await;
    let stranger = ctx.app.user("stranger").await;
    let blocker = ctx.app.user("blocker").await;
    ctx.befriend(&alice, &friend).await;
    let games = ctx.channel(&alice, "ゲームch").await;
    let daily = ctx.channel(&alice, "日常ch").await;
    ctx.short(&alice, &games, "はじめての").await;
    let for_friends = ctx.short(&alice, &daily, "ともだちだけ").await;
    ctx.set_visibility(&alice, &for_friends.id, Visibility::VISIBILITY_FRIENDS).await;
    let private = ctx.short(&alice, &daily, "ないしょ").await;
    ctx.set_visibility(&alice, &private.id, Visibility::VISIBILITY_PRIVATE).await;
    let unlisted = ctx.short(&alice, &games, "限定公開").await;
    ctx.set_visibility(&alice, &unlisted.id, Visibility::VISIBILITY_UNLISTED).await;
    ctx.short(&alice, &games, "さいしん").await;
    let elsewhere = ctx.channel(&stranger, "べつの人").await;
    ctx.short(&stranger, &elsewhere, "ほかの人の").await;

    let list = |viewer: Option<&TestUser>, user_id: String, limit: i32, cursor: String| {
        let ctx = &ctx;
        let viewer = viewer.cloned();
        async move {
            let request = ListUserShortsRequest { user_id, page: page(limit, &cursor), ..Default::default() };
            ctx.call::<_, ListUserShortsResponse>(DISCOVERY, "ListUserShorts", viewer.as_ref(), &request).await
        }
    };
    let of_alice = alice.id.to_string();
    // Across both channels, newest first; friends-only for friends; everything for herself.
    let seen = list(None, of_alice.clone(), 0, String::new()).await.unwrap();
    assert_eq!(captions(&seen.shorts), ["さいしん", "はじめての"]);
    let seen = list(Some(&stranger), of_alice.clone(), 0, String::new()).await.unwrap();
    assert_eq!(captions(&seen.shorts), ["さいしん", "はじめての"]);
    let seen = list(Some(&friend), of_alice.clone(), 0, String::new()).await.unwrap();
    assert_eq!(captions(&seen.shorts), ["さいしん", "ともだちだけ", "はじめての"]);
    let seen = list(Some(&alice), of_alice.clone(), 0, String::new()).await.unwrap();
    assert_eq!(captions(&seen.shorts), ["さいしん", "限定公開", "ないしょ", "ともだちだけ", "はじめての"]);

    // Paged.
    let one = list(Some(&friend), of_alice.clone(), 2, String::new()).await.unwrap();
    assert_eq!(captions(&one.shorts), ["さいしん", "ともだちだけ"]);
    let cursor = one.page.as_option().unwrap().next_cursor.clone();
    let two = list(Some(&friend), of_alice.clone(), 2, cursor).await.unwrap();
    assert_eq!(captions(&two.shorts), ["はじめての"]);
    assert!(two.page.as_option().unwrap().next_cursor.is_empty());
    assert_eq!(list(None, of_alice.clone(), 2, "garbage".into()).await.unwrap_err().reason, "INVALID_CURSOR");

    // A block either way hides the person, as an unknown one.
    ctx.block(&blocker, &alice).await;
    assert_eq!(list(Some(&blocker), of_alice.clone(), 0, String::new()).await.unwrap_err().reason, "USER_NOT_FOUND");
    let of_blocker = blocker.id.to_string();
    assert_eq!(list(Some(&alice), of_blocker, 0, String::new()).await.unwrap_err().reason, "USER_NOT_FOUND");
    for nobody in [uuid::Uuid::now_v7().to_string(), "not-a-uuid".to_owned()] {
        assert_eq!(list(None, nobody, 0, String::new()).await.unwrap_err().reason, "USER_NOT_FOUND");
    }
}

/// A ranking made before the pass over a locked account's shorts counts none of them.
#[tokio::test]
async fn a_just_locked_account_trends_nothing() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    let (a, b) = (ctx.channel(&alice, "a").await, ctx.channel(&bob, "b").await);
    let tag = unique("流行");
    let one = ctx.short(&alice, &a, &format!("#{tag}")).await;
    let two = ctx.short(&bob, &b, &format!("#{tag}")).await;
    engagement(&ctx, &one.id, 30).await;
    engagement(&ctx, &two.id, 20).await;
    let _ranking = ranking_lock().await;
    let trends = async || {
        ctx.shorts.run_ranking().await.unwrap();
        trending(&ctx).await.iter().any(|hashtag| hashtag.tag == tag)
    };
    assert!(trends().await);
    ctx.set_locked(&alice, true).await;
    assert!(!trends().await, "one channel is left");
    ctx.set_locked(&alice, false).await;
    assert!(trends().await, "unlocked");
}
