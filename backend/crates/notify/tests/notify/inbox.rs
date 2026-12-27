//! `InboxService`: reading the inbox (list, filters, unread counts).
use std::{
    collections::HashSet,
    sync::{
        Arc,
        atomic::{AtomicBool, Ordering},
    },
    time::Duration,
};

use tokuly_core::{
    AppResult,
    outbound::{Localized, NotificationRequest},
    subject::{SubjectInfo, SubjectResolver},
};
use tokuly_notify::consumer::{PushDecision, PushSkip, RequestOutcome};
use tokuly_proto::{
    common::{PageRequest, SubjectType},
    notify::{mark_read_request::Target, *},
};
use tokuly_testkit::{TestUser, Warned};
use uuid::Uuid;

use crate::common::*;

const WAIT: Duration = Duration::from_secs(2);

async fn list(ctx: &Ctx, user: &TestUser, request: ListNotificationsRequest) -> ListNotificationsResponse {
    ctx.app.call(INBOX_LIST, Some(user), &request).await.unwrap()
}

#[tokio::test]
async fn every_inbox_rpc_requires_sign_in() {
    let ctx = start().await;
    let app = &ctx.app;
    let reasons = [
        app.call::<_, ListNotificationsResponse>(INBOX_LIST, None, &ListNotificationsRequest::default())
            .await
            .unwrap_err(),
        app.call::<_, GetUnreadCountResponse>(INBOX_UNREAD, None, &GetUnreadCountRequest::default()).await.unwrap_err(),
        app.call::<_, MarkReadResponse>(
            INBOX_MARK_READ,
            None,
            &MarkReadRequest { target: Some(Target::All(true)), ..Default::default() },
        )
        .await
        .unwrap_err(),
        app.call::<_, DeleteNotificationsResponse>(
            INBOX_DELETE,
            None,
            &DeleteNotificationsRequest { notification_ids: vec![Uuid::now_v7().to_string()], ..Default::default() },
        )
        .await
        .unwrap_err(),
        app.call::<_, ClearNotificationsResponse>(INBOX_CLEAR, None, &ClearNotificationsRequest::default())
            .await
            .unwrap_err(),
    ];
    for err in reasons {
        assert_eq!((err.status, err.reason.as_str()), (401, "SIGN_IN_REQUIRED"));
    }
}

#[tokio::test]
async fn list_is_newest_first_and_paginates_with_a_cursor() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    fill(
        &ctx,
        &alice,
        &[
            ("chat.message", "1"),
            ("live.started", "2"),
            ("chat.message", "3"),
            ("social.buzz", "4"),
            ("chat.message", "5"),
        ],
    )
    .await;

    let page = |cursor: &str| PageRequest { limit: 2, cursor: cursor.to_owned(), ..Default::default() };
    let first = list(&ctx, &alice, ListNotificationsRequest { page: page("").into(), ..Default::default() }).await;
    assert_eq!(titles(&first), ["5", "4"]);
    let info = first.page.as_option().unwrap();
    assert!(info.has_more && !info.next_cursor.is_empty());
    assert_eq!(unread_of(&first), 5, "the unread count is about the whole inbox, not the page");

    let second =
        list(&ctx, &alice, ListNotificationsRequest { page: page(&info.next_cursor).into(), ..Default::default() })
            .await;
    assert_eq!(titles(&second), ["3", "2"]);
    let third = list(
        &ctx,
        &alice,
        ListNotificationsRequest {
            page: page(&second.page.as_option().unwrap().next_cursor).into(),
            ..Default::default()
        },
    )
    .await;
    assert_eq!(titles(&third), ["1"]);
    let info = third.page.as_option().unwrap();
    assert!(!info.has_more && info.next_cursor.is_empty());

    let err = ctx
        .app
        .call::<_, ListNotificationsResponse>(
            INBOX_LIST,
            Some(&alice),
            &ListNotificationsRequest { page: page("garbage!").into(), ..Default::default() },
        )
        .await
        .unwrap_err();
    assert_eq!(err.reason, "INVALID_CURSOR");
}

#[tokio::test]
async fn list_filters_by_category_and_unread() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    let ids_ = fill(
        &ctx,
        &alice,
        &[("chat.message", "c1"), ("live.started", "l1"), ("chat.message", "c2"), ("note.reply", "n1")],
    )
    .await;
    mark_read(&ctx, &alice, ids(&[&ids_[0]]), "").await;

    let chat = list(&ctx, &alice, ListNotificationsRequest { category: "chat".into(), ..Default::default() }).await;
    assert_eq!(titles(&chat), ["c2", "c1"]);
    let notes = list(&ctx, &alice, ListNotificationsRequest { category: "notes".into(), ..Default::default() }).await;
    assert_eq!(titles(&notes), ["n1"], "`note.*` kinds belong to the notes category");
    let unread_only = list(&ctx, &alice, ListNotificationsRequest { unread_only: true, ..Default::default() }).await;
    assert_eq!(titles(&unread_only), ["n1", "c2", "l1"]);
    let unread_chat = list(
        &ctx,
        &alice,
        ListNotificationsRequest { category: "chat".into(), unread_only: true, ..Default::default() },
    )
    .await;
    assert_eq!(titles(&unread_chat), ["c2"]);
    let read_entry = chat.notifications.iter().find(|n| n.title == "c1").unwrap();
    assert!(read_entry.read && read_entry.read_at.as_option().is_some());

    let err = ctx
        .app
        .call::<_, ListNotificationsResponse>(
            INBOX_LIST,
            Some(&alice),
            &ListNotificationsRequest { category: "nope".into(), ..Default::default() },
        )
        .await
        .unwrap_err();
    assert_eq!((err.code.as_str(), err.reason.as_str()), ("invalid_argument", "CATEGORY_UNKNOWN"));
}

#[tokio::test]
async fn unread_count_is_total_and_per_category() {
    let ctx = start().await;
    let (alice, bob) = (ctx.app.user("alice").await, ctx.app.user("bob").await);
    assert_eq!(unread(&ctx, &alice).await.total, 0);
    let ids_ = fill(
        &ctx,
        &alice,
        &[("chat.message", "a"), ("chat.message", "b"), ("live.started", "c"), ("wallet.gift", "d")],
    )
    .await;

    let count = unread(&ctx, &alice).await;
    assert_eq!(count.total, 4);
    assert_eq!(
        (count.by_category.get("chat"), count.by_category.get("live"), count.by_category.get("wallet")),
        (Some(&2), Some(&1), Some(&1))
    );
    assert_eq!(count.by_category.len(), 3, "categories without unread entries are absent");

    mark_read(&ctx, &alice, ids(&[&ids_[0], &ids_[2]]), "").await;
    let count = unread(&ctx, &alice).await;
    assert_eq!((count.total, count.by_category.get("chat"), count.by_category.get("live")), (2, Some(&1), None));
    assert_eq!(unread(&ctx, &bob).await.total, 0, "counts are per user");
}

#[tokio::test]
async fn bulk_changes_tell_other_devices_to_refetch() {
    let ctx = start().await;
    let alice = ctx.app.user("alice").await;
    // More entries than one realtime event lists.
    sqlx::query(
        "INSERT INTO notifications (user_id, kind, category, title_ja, title_en, body_ja, body_en, path)
         SELECT $1, 'feed.news', 'feed', 'ニュース', 'News', '', '', '/news' FROM generate_series(1, 230)",
    )
    .bind(alice.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let mut frames = ctx.app.listen_user(alice.id).await;

    let response = mark_read(&ctx, &alice, Target::All(true), "").await;
    assert_eq!(response.marked_count, 230);
    let Some(event) = frames.next(WAIT).await.unwrap().event::<NotifyEvent>() else {
        panic!("expected a notify frame")
    };
    let Some(notify_event::Event::Read(read)) = event.event else { panic!("expected `read`") };
    assert!(read.bulk && read.notification_ids.is_empty());

    // The page size is capped.
    let big = list(
        &ctx,
        &alice,
        ListNotificationsRequest {
            page: PageRequest { limit: 1000, ..Default::default() }.into(),
            ..Default::default()
        },
    )
    .await;
    assert_eq!(big.notifications.len(), 100);
}

/// A content warning put over a note after people were told about it: the
/// stored entries, and a push that still waits, show the warning.
#[tokio::test]
async fn what_an_entry_quotes_goes_behind_the_warning_it_has_today() {
    let ctx = start_insecure().await;
    let alice = ctx.app.user("alice").await;
    let notes = Arc::new(Warned::default());
    ctx.app.core.subjects.register(SubjectType::SUBJECT_TYPE_NOTE, notes.clone());
    let stub = Stub::accepting().await;
    let device = Subscription::new(&format!("{}/push/alice", stub.url));
    ctx.register(&alice, &device.request()).await;
    let (note, open) = (Uuid::now_v7(), Uuid::now_v7());
    let quoting = |kind: &str, note: Uuid, words: &str| {
        NotificationRequest::new(
            alice.id,
            kind,
            Localized::same("だれか"),
            Localized::same(words),
            tokuly_core::pages::NOTE.path("1"),
        )
        .data(serde_json::json!({ "note_id": note }))
        .image("https://media.example/cover.webp")
    };
    ctx.deliver_to_inbox(&quoting("notes.reply", note, "犯人はヤス")).await;
    ctx.deliver_to_inbox(&quoting("notes.post", open, "ふつうのノート")).await;
    ctx.deliver_to_inbox(&quoting("engagement.like", note, "犯人はヤス").subject(SubjectType::SUBJECT_TYPE_NOTE, note))
        .await;
    ctx.deliver_to_inbox(
        &NotificationRequest::new(
            alice.id,
            "engagement.comment",
            Localized::same("「犯人はヤス」にコメントがついたよ！"),
            Localized::same("ほんと？"),
            tokuly_core::pages::NOTE.path("1"),
        )
        .subject(SubjectType::SUBJECT_TYPE_NOTE, note),
    )
    .await;
    let waiting = ctx.deliver_for_push(&quoting("notes.mention", note, "犯人はヤス")).await;
    let bodies = async || -> Vec<String> {
        ctx.inbox(&alice).await.notifications.into_iter().map(|notification| notification.body).collect()
    };
    assert_eq!(bodies().await, ["犯人はヤス", "ほんと？", "犯人はヤス", "ふつうのノート", "犯人はヤス"]);

    notes.put(note, "⚠️ ネタバレ");
    assert_eq!(bodies().await, ["⚠️ ネタバレ", "ほんと？", "⚠️ ネタバレ", "ふつうのノート", "⚠️ ネタバレ"]);
    let inbox = ctx.inbox(&alice).await;
    assert_eq!(inbox.notifications[1].title, "コメントがついたよ！");
    assert_eq!(inbox.notifications[2].image_url, "", "the picture of the note is behind it too");
    assert!(!inbox.notifications[3].image_url.is_empty());
    assert_eq!(ctx.notify.deliver_push(&waiting).await.unwrap().delivered, 1);
    let sent = stub.requests_to("/push/alice");
    assert_eq!(device.decrypt(&sent[0].body)["notification"]["body"], "⚠️ ネタバレ");
    let exporters = ctx.app.core.exporters.all();
    let archive =
        exporters.iter().find(|exporter| exporter.name() == "notify").unwrap().export(alice.id).await.unwrap();
    assert_eq!(archive["notifications"].as_array().unwrap().len(), 5);
    assert!(!archive.to_string().contains("ヤス"), "{archive}");
}

/// Stands in for the shorts domain: while `kept`, every short is kept from one account.
pub struct KeptFrom {
    pub user: Uuid,
    pub kept: AtomicBool,
}

#[async_trait::async_trait]
impl SubjectResolver for KeptFrom {
    async fn resolve(&self, _id: &str, _viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        Ok(None)
    }

    fn follows_a_source(&self) -> bool {
        true
    }

    async fn withheld_by_source(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashSet<Uuid>> {
        let kept = self.kept.load(Ordering::Relaxed) && viewer == Some(self.user);
        Ok(ids.iter().filter(|_| kept).copied().collect())
    }
}

/// A short from a clip shows the clip's source: once that is kept from someone,
/// what they were told about the short is nowhere, as if it had never come, and
/// it is back when the source opens.
#[tokio::test]
async fn an_entry_about_what_is_kept_from_the_recipient_today_is_nowhere() {
    let ctx = start().await;
    let (adult, minor) = (ctx.app.user("adult").await, ctx.app.user("minor").await);
    let shorts = Arc::new(KeptFrom { user: minor.id, kept: AtomicBool::new(false) });
    ctx.app.core.subjects.register(SubjectType::SUBJECT_TYPE_SHORT, shorts.clone());
    let short = Uuid::now_v7();
    let about = |user: &TestUser| {
        notice(user, "shorts.mention", "チャンネル")
            .subject(SubjectType::SUBJECT_TYPE_SHORT, short)
            .image("https://media.example/cover.webp")
    };
    let mut entries = Vec::new();
    for user in [&adult, &minor] {
        ctx.deliver_to_inbox(&notice(user, "notes.mention", "ノート")).await;
        entries.push(ctx.deliver_to_inbox(&about(user)).await);
    }
    let hidden = entries[1].clone();
    let seen = async |user: &TestUser| {
        let inbox = ctx.inbox(user).await;
        let count: GetUnreadCountResponse =
            ctx.app.call(INBOX_UNREAD, Some(user), &GetUnreadCountRequest::default()).await.unwrap();
        assert_eq!(count.unread.as_option(), inbox.unread.as_option());
        let exporters = ctx.app.core.exporters.all();
        let export =
            exporters.iter().find(|exporter| exporter.name() == "notify").unwrap().export(user.id).await.unwrap();
        assert_eq!(export["notifications"].as_array().unwrap().len(), inbox.notifications.len());
        (titles(&inbox).into_iter().map(str::to_owned).collect::<Vec<_>>(), inbox.unread.total)
    };
    let both = (vec!["チャンネル".to_owned(), "ノート".to_owned()], 2);
    assert_eq!(seen(&minor).await, both);

    shorts.kept.store(true, Ordering::Relaxed);
    assert_eq!(seen(&minor).await, (vec!["ノート".to_owned()], 1));
    assert_eq!(seen(&adult).await, both);

    // What names it finds nothing, as for an entry that never was; what acts on
    // the whole inbox neither touches nor counts it.
    let mark = async |target: Target| {
        let request = MarkReadRequest { target: Some(target), ..Default::default() };
        ctx.app.call::<_, MarkReadResponse>(INBOX_MARK_READ, Some(&minor), &request).await
    };
    let ids = |id: &str| Target::from(NotificationIds { ids: vec![id.to_owned()], ..Default::default() });
    let unknown = Uuid::now_v7().to_string();
    assert_eq!(mark(ids(&hidden)).await.unwrap(), mark(ids(&unknown)).await.unwrap());
    let (named, never) = (mark(Target::UpToId(hidden.clone())).await, mark(Target::UpToId(unknown.clone())).await);
    assert_eq!(named.unwrap_err().reason, never.unwrap_err().reason);
    let delete = async |id: &str| {
        let request = DeleteNotificationsRequest { notification_ids: vec![id.to_owned()], ..Default::default() };
        let done: DeleteNotificationsResponse = ctx.app.call(INBOX_DELETE, Some(&minor), &request).await.unwrap();
        done
    };
    assert_eq!(delete(&hidden).await, delete(&unknown).await);
    assert_eq!(mark(Target::All(true)).await.unwrap().marked_count, 1);
    let cleared: ClearNotificationsResponse =
        ctx.app.call(INBOX_CLEAR, Some(&minor), &ClearNotificationsRequest::default()).await.unwrap();
    assert_eq!((cleared.deleted_count, cleared.unread.total), (1, 0));

    // One that comes in meanwhile waits unseen as well, and pushes nothing.
    match ctx.deliver(&about(&minor).collapse("another")).await {
        RequestOutcome::Handled { notification_id: Some(_), push: PushDecision::Skipped(skip) } => {
            assert!(matches!(skip, PushSkip::Withheld | PushSkip::NoDevices), "{skip:?}");
        }
        other => panic!("{other:?}"),
    }
    assert_eq!(seen(&minor).await, (Vec::new(), 0));

    shorts.kept.store(false, Ordering::Relaxed);
    assert_eq!(seen(&minor).await, (vec!["チャンネル".to_owned(), "チャンネル".to_owned()], 2));
}
