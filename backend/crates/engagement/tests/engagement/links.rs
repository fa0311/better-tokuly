//! `EngagementService.ResolveLinks`: what a link to this instance names,
//! for the one who asks.
use crate::common;

use common::*;
use tokuly_core::subject::SubjectState as State;
use tokuly_proto::{common::SubjectType, engagement::*};
use tokuly_testkit::TestUser;

impl Ctx {
    /// An address of this instance.
    fn url(&self, path: &str) -> String {
        format!("{}{path}", self.app.core.cfg.public_url())
    }

    async fn resolve(&self, viewer: Option<&TestUser>, urls: &[String]) -> Vec<LinkTarget> {
        let request = ResolveLinksRequest { urls: urls.to_vec(), ..Default::default() };
        let response: ResolveLinksResponse =
            self.call("EngagementService", "ResolveLinks", viewer, &request).await.unwrap();
        response.targets
    }

    async fn resolve_one(&self, viewer: Option<&TestUser>, url: &str) -> LinkTarget {
        self.resolve(viewer, &[url.to_owned()]).await.pop().expect("one target per URL")
    }
}

/// Nothing of the thing came back: no title, picture, path, ID, owner or state.
fn assert_hidden(target: &LinkTarget, kind: SubjectType, why: &str) {
    let subject = target.subject.as_option().unwrap_or_else(|| panic!("{why}: the link names a thing"));
    assert!(!subject.available, "{why}");
    assert_eq!(subject.subject.r#type, kind, "{why}");
    assert_eq!(
        (subject.subject.id.as_str(), subject.title.as_str(), subject.path.as_str(), subject.image_url.as_str()),
        ("", "", "", ""),
        "{why}"
    );
    assert!(target.owner.as_option().is_none(), "{why}");
    assert_eq!(target.state, SubjectState::SUBJECT_STATE_UNSPECIFIED, "{why}");
    assert!(target.asked_dates.as_option().is_none(), "{why}");
}

#[tokio::test]
async fn a_link_resolves_to_the_thing_it_names() {
    let ctx = start().await;
    let (owner, bob) = (ctx.app.user("Owner").await, ctx.app.user("Bob").await);
    let video = ctx.video(&owner, "夏の思い出");
    let note = ctx.note(&owner, "きょうのノート");
    let thread = ctx.thread(&owner, "ねこの話");

    let urls = [
        ctx.url(&format!("/watch/{}?t=10", video.short_id)),
        ctx.url(&format!("/notes/{}", note.id)),
        "https://elsewhere.example/watch/abc".to_owned(),
        ctx.url(&format!("/g/neko/t/{}", thread.short_id)),
        ctx.url("/settings"),
        ctx.url(&format!("/u/{}", owner.handle)),
    ];
    let targets = ctx.resolve(Some(&bob), &urls).await;
    assert_eq!(targets.iter().map(|target| target.url.as_str()).collect::<Vec<_>>(), urls, "in request order");

    let seen = &targets[0].subject;
    assert!(seen.available);
    assert_eq!(seen.subject.r#type, SubjectType::SUBJECT_TYPE_VIDEO);
    assert_eq!(seen.subject.id, video.id.to_string(), "always the UUID");
    assert_eq!((seen.title.as_str(), seen.path.as_str()), ("夏の思い出", video.path.as_str()));
    assert!(!seen.image_url.is_empty());
    assert!(targets[0].owner.as_option().is_none(), "a video may be a channel's: its card names nobody");

    assert_eq!(targets[1].subject.title, "きょうのノート");
    assert_eq!(targets[1].owner.handle, owner.handle, "a note carries its author");
    assert!(targets[2].subject.as_option().is_none(), "another site is a plain link");
    assert_eq!(targets[3].subject.subject.r#type, SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD);
    assert!(targets[3].owner.as_option().is_none(), "a thread may be anonymous");
    assert!(targets[4].subject.as_option().is_none(), "a page that is not one thing is a plain link");
    assert_eq!(targets[5].subject.subject.r#type, SubjectType::SUBJECT_TYPE_USER);
    assert_eq!(targets[5].owner.id, owner.id.to_string());

    // A kind no domain of this build serves is a plain link, not an error.
    assert!(ctx.resolve_one(Some(&bob), &ctx.url("/places/abc")).await.subject.as_option().is_none());
    // Guests resolve what is public.
    assert!(ctx.resolve_one(None, &urls[0]).await.subject.available);
}

#[tokio::test]
async fn what_the_viewer_may_not_see_says_nothing() {
    let ctx = start().await;
    let (owner, friend, stranger) =
        (ctx.app.user("Owner").await, ctx.app.user("Friend").await, ctx.app.user("Stranger").await);
    let note = ctx.note(&owner, "ともだちだけのひみつ");
    ctx.notes.update(note.id, |note| note.audience = Audience::Only(vec![friend.id]));
    let url = ctx.url(&format!("/notes/{}", note.id));

    // The sender and whoever is in the audience see it.
    for viewer in [&owner, &friend] {
        let target = ctx.resolve_one(Some(viewer), &url).await;
        assert!(target.subject.available);
        assert_eq!(target.subject.title, "ともだちだけのひみつ");
    }
    // Someone outside it, and a guest, learn nothing: the card depends on
    // who looks, not on who sent the link.
    assert_hidden(
        &ctx.resolve_one(Some(&stranger), &url).await,
        SubjectType::SUBJECT_TYPE_NOTE,
        "outside the audience",
    );
    assert_hidden(&ctx.resolve_one(None, &url).await, SubjectType::SUBJECT_TYPE_NOTE, "a guest");

    // Hidden, deleted and never there are one answer.
    let hidden = ctx.resolve_one(Some(&stranger), &url).await;
    ctx.notes.remove(note.id);
    let deleted = ctx.resolve_one(Some(&stranger), &url).await;
    let never = ctx.resolve_one(Some(&stranger), &ctx.url(&format!("/notes/{}", uuid::Uuid::now_v7()))).await;
    let malformed = ctx.resolve_one(Some(&stranger), &ctx.url("/notes/not-an-id")).await;
    for (other, why) in [(&deleted, "deleted"), (&never, "never existed"), (&malformed, "no such ID")] {
        assert_eq!(other.subject, hidden.subject, "{why} looks like hidden");
        assert_hidden(other, SubjectType::SUBJECT_TYPE_NOTE, why);
    }
    // The owner too sees that it is gone.
    assert_hidden(&ctx.resolve_one(Some(&owner), &url).await, SubjectType::SUBJECT_TYPE_NOTE, "deleted, for its owner");
}

#[tokio::test]
async fn a_block_hides_the_thing_in_both_directions() {
    let ctx = start().await;
    let (owner, bob, carol) = (ctx.app.user("Owner").await, ctx.app.user("Bob").await, ctx.app.user("Carol").await);
    let video = ctx.video(&owner, "公開の動画");
    let urls = [ctx.url(&format!("/watch/{}", video.short_id)), ctx.url(&format!("/u/{}", owner.handle))];

    // Bob blocked the owner; the owner blocked Carol.
    ctx.block(&bob, &owner).await;
    ctx.block(&owner, &carol).await;
    for (viewer, why) in [(&bob, "the viewer blocked the owner"), (&carol, "the owner blocked the viewer")] {
        let targets = ctx.resolve(Some(viewer), &urls).await;
        assert_hidden(&targets[0], SubjectType::SUBJECT_TYPE_VIDEO, why);
        assert_hidden(&targets[1], SubjectType::SUBJECT_TYPE_USER, why);
    }
    // The owner still sees their own, and so does anyone else.
    assert!(ctx.resolve_one(Some(&owner), &urls[0]).await.subject.available);
    let dave = ctx.app.user("Dave").await;
    assert!(ctx.resolve_one(Some(&dave), &urls[0]).await.subject.available);
}

#[tokio::test]
async fn the_state_follows_the_thing_and_a_removed_one_is_gone() {
    let ctx = start().await;
    let (owner, bob) = (ctx.app.user("Owner").await, ctx.app.user("Bob").await);
    let stream = ctx.video(&owner, "配信");
    let url = ctx.url(&format!("/watch/{}", stream.short_id));
    for (state, expected) in [
        (State::Timeless, SubjectState::SUBJECT_STATE_UNSPECIFIED),
        (State::Upcoming, SubjectState::SUBJECT_STATE_UPCOMING),
        (State::OnAir, SubjectState::SUBJECT_STATE_ON_AIR),
        (State::Ended, SubjectState::SUBJECT_STATE_ENDED),
    ] {
        ctx.videos.update(stream.id, |subject| subject.state = state);
        let target = ctx.resolve_one(Some(&bob), &url).await;
        assert!(target.subject.available);
        assert_eq!(target.state, expected);
    }
    // Removed, but kept so that it can be reported: a card shows nothing of it.
    ctx.videos.update(stream.id, |subject| subject.state = State::Removed);
    assert_hidden(&ctx.resolve_one(Some(&bob), &url).await, SubjectType::SUBJECT_TYPE_VIDEO, "removed");
}

#[tokio::test]
async fn a_banned_account_has_no_card_for_anyone() {
    let ctx = start().await;
    let (banned, bob) = (ctx.app.user("Banned").await, ctx.app.user("Bob").await);
    let note = ctx.note(&banned, "のこっていたノート");
    let urls = [ctx.url(&format!("/u/{}", banned.handle)), ctx.url(&format!("/notes/{}", note.id))];
    assert!(ctx.resolve(Some(&bob), &urls).await.iter().all(|target| target.subject.available));

    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(banned.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    for viewer in [Some(&bob), None] {
        let targets = ctx.resolve(viewer, &urls).await;
        assert_hidden(&targets[0], SubjectType::SUBJECT_TYPE_USER, "the profile says the user does not exist");
        assert_hidden(&targets[1], SubjectType::SUBJECT_TYPE_NOTE, "a note carries its author's name and picture");
    }
    // The answer is the one for a handle nobody has.
    let nobody = ctx.resolve_one(None, &ctx.url("/u/nobody_has_this_handle")).await;
    assert_hidden(&nobody, SubjectType::SUBJECT_TYPE_USER, "no such account");
}

#[tokio::test]
async fn a_guest_gets_a_profile_only_where_a_strangers_search_would_find_it() {
    let ctx = start().await;
    let (open, private, bob) = (ctx.app.user("Open").await, ctx.app.user("Private").await, ctx.app.user("Bob").await);
    sqlx::query("UPDATE users SET privacy = jsonb_build_object('discoverableTo', 'AUDIENCE_FRIENDS') WHERE id = $1")
        .bind(private.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    let url = |user: &TestUser| ctx.url(&format!("/u/{}", user.handle));
    let urls = [url(&open), url(&private), ctx.url("/u/nobody_has_this_handle")];

    let guest = ctx.resolve(None, &urls).await;
    assert!(guest[0].subject.available, "anyone may find them");
    assert_eq!(guest[0].owner.handle, open.handle);
    assert_hidden(&guest[1], SubjectType::SUBJECT_TYPE_USER, "found by friends only");
    // Nothing tells a hidden profile from a handle nobody has.
    assert_eq!(guest[1].subject, guest[2].subject);

    // Someone with an account opens the profile by its link, as the app lets them: the card follows.
    let signed_in = ctx.resolve(Some(&bob), &urls).await;
    assert!(signed_in[..2].iter().all(|target| target.subject.available));
}

#[tokio::test]
async fn the_number_of_links_and_calls_is_bounded() {
    let ctx = start().await;
    let bob = ctx.app.user("Bob").await;
    let many: Vec<String> = (0..21).map(|n| ctx.url(&format!("/watch/{n}"))).collect();
    let request = ResolveLinksRequest { urls: many, ..Default::default() };
    assert_eq!(ctx.reason("EngagementService", "ResolveLinks", Some(&bob), &request).await, "TOO_MANY_LINKS");

    let one = ResolveLinksRequest { urls: vec![ctx.url("/settings")], ..Default::default() };
    for _ in 0..120 {
        let _: ResolveLinksResponse = ctx.call("EngagementService", "ResolveLinks", Some(&bob), &one).await.unwrap();
    }
    assert_eq!(ctx.reason("EngagementService", "ResolveLinks", Some(&bob), &one).await, "RATE_LIMITED");
}

#[tokio::test]
async fn a_line_of_text_says_what_the_card_shows() {
    let ctx = start().await;
    let (owner, friend, stranger, banned) = (
        ctx.app.user("Owner").await,
        ctx.app.user("Friend").await,
        ctx.app.user("Stranger").await,
        ctx.app.user("Banned").await,
    );
    let (secret, gone, theirs) =
        (ctx.note(&owner, "ともだちだけのひみつ"), ctx.note(&owner, "けしたノート"), ctx.note(&banned, "のこり"));
    ctx.notes.update(secret.id, |note| note.audience = Audience::Only(vec![friend.id, stranger.id]));
    ctx.notes.remove(gone.id);
    sqlx::query("UPDATE users SET banned_at = now() WHERE id = $1")
        .bind(banned.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.block(&stranger, &owner).await;

    let core = &ctx.app.core;
    let line = async |viewer: Option<&TestUser>, path: &str, locale: &str| {
        let text = format!("みて {}", ctx.url(path));
        let viewer = viewer.map(|user| user.id);
        core.link_names.read(core.cfg.public_url(), viewer, [text.as_str()]).await.in_line(&text, locale)
    };
    let path = format!("/notes/{}", secret.id);
    assert_eq!(line(Some(&friend), &path, "ja").await, "みて 📝 ノート: ともだちだけのひみつ");
    assert_eq!(line(Some(&friend), &path, "en").await, "みて 📝 Note: ともだちだけのひみつ");
    let unavailable = "みて 🫥 ここからは見られないよ";
    assert_eq!(line(Some(&stranger), &path, "ja").await, unavailable, "across a block");
    assert_eq!(line(None, &path, "ja").await, unavailable, "outside the audience");
    for (path, why) in [
        (format!("/notes/{}", gone.id), "deleted"),
        (format!("/notes/{}", uuid::Uuid::now_v7()), "never there"),
        (format!("/notes/{}", theirs.id), "of a banned account"),
        (format!("/u/{}", banned.handle), "a banned account"),
    ] {
        assert_eq!(line(Some(&friend), &path, "ja").await, unavailable, "{why}");
    }
    assert_eq!(line(Some(&friend), "/settings", "ja").await, format!("みて {}", ctx.url("/settings")), "no thing");
}

#[tokio::test]
async fn people_are_named_by_id_or_handle_in_one_question() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("Alice").await, ctx.app.user("Bob").await);
    let user = SubjectType::SUBJECT_TYPE_USER;
    let (alice_id, shouted) = (alice.id.to_string(), bob.handle.to_uppercase());
    let titles = ctx.app.card_titles(user, &[&alice_id, &alice.handle, &shouted, "nobody-here"], None).await;
    assert_eq!(titles.len(), 3);
    assert_eq!(titles[&alice_id], titles[&alice.handle]);
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(bob.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.app.card_titles(user, &[&alice_id, &shouted], None).await.len(), 1);
}

#[tokio::test]
async fn a_title_that_is_a_link_says_what_it_leads_to() {
    let ctx = start().await;
    let (owner, bob) = (ctx.app.user("Owner").await, ctx.app.user("Bob").await);
    let video = ctx.video(&owner, "夏の思い出");
    let note = ctx.note(&owner, &ctx.url(&format!("/watch/{}", video.short_id)));
    let url = ctx.url(&format!("/notes/{}", note.id));

    let title = async |viewer: &TestUser| ctx.resolve_one(Some(viewer), &url).await.subject.title.clone();
    assert_eq!(title(&bob).await, "🎬 動画: 夏の思い出");
    let save = AddBookmarkRequest { subject: note.subject_ref().into(), ..Default::default() };
    let _: AddBookmarkResponse = ctx.call("BookmarkService", "AddBookmark", Some(&bob), &save).await.unwrap();
    let saved = async || {
        let list: ListBookmarksResponse =
            ctx.call("BookmarkService", "ListBookmarks", Some(&bob), &ListBookmarksRequest::default()).await.unwrap();
        list.bookmarks[0].subject.title.clone()
    };
    assert_eq!(saved().await, "🎬 動画: 夏の思い出");

    // The note stays in sight; the video it shares does not.
    ctx.videos.update(video.id, |video| video.audience = Audience::Nobody);
    assert_eq!(title(&bob).await, "🫥 ここからは見られないよ");
    assert_eq!(saved().await, "🫥 ここからは見られないよ");
    assert_eq!(title(&owner).await, "🎬 動画: 夏の思い出");

    // Two notes that link to each other end at the second.
    let other = ctx.note(&owner, &url);
    ctx.notes.update(note.id, |note| note.title = ctx.url(&format!("/notes/{}", other.id)));
    assert_eq!(title(&bob).await, "📝 ノート: 🔗 リンク");
}

#[tokio::test]
async fn a_link_to_a_date_poll_says_what_it_asks_and_how_many_answered() {
    let ctx = start().await;
    let (owner, friend, stranger) =
        (ctx.app.user("Owner").await, ctx.app.user("Friend").await, ctx.app.user("Stranger").await);
    let kind = SubjectType::SUBJECT_TYPE_DATE_POLL;
    let polls = FakeDomain::new(kind);
    ctx.app.core.subjects.register(kind, polls.clone());
    let poll = polls.add(owner.id, "忘年会いつにする？");
    polls.update(poll.id, |poll| poll.audience = Audience::Only(vec![friend.id]));
    let note = ctx.note(&owner, "きょうのノート");
    let urls = [ctx.url(&format!("/plans/polls/{}", poll.short_id)), ctx.url(&format!("/notes/{}", note.id))];

    let seen = ctx.resolve(Some(&friend), &urls).await;
    assert_eq!((seen[0].subject.title.as_str(), seen[0].subject.available), ("忘年会いつにする？", true));
    assert!(seen[0].owner.as_option().is_none(), "whom it is by is for its page to say");
    let asked = seen[0].asked_dates.as_option().expect("what it asks");
    assert_eq!((asked.participant_count, asked.answered_count), (5, 2));
    let evening: tokuly_core::time::Time = "2027-01-09T09:00:00Z".parse().unwrap();
    assert_eq!(
        asked.dates.iter().map(|date| date.start.clone().unwrap()).collect::<Vec<_>>(),
        [asked_date::Start::Date("2027-01-04".into()), asked_date::Start::StartAt(Box::new(evening.into()))]
    );
    assert!(seen[1].asked_dates.as_option().is_none(), "nothing else asks for dates");

    let hidden = ctx.resolve_one(Some(&stranger), &urls[0]).await;
    assert_hidden(&hidden, kind, "a poll the viewer is not in");
}
