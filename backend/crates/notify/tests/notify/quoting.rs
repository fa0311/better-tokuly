//! Pushes that quote something which may not be kept as long as they are (a
//! message that disappears): the words are read when the push is sent.
use std::sync::{Arc, Mutex};

use async_trait::async_trait;
use tokuly_core::{
    AppResult,
    outbound::{Localized, NotificationRequest},
    subject::{SubjectInfo, SubjectResolver, SubjectWords},
};
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::common::*;

/// Stands in for the chat domain: what the message says, while it is there,
/// and to whom.
#[derive(Default, Clone)]
struct Said(Arc<Mutex<Option<(Uuid, String)>>>);

#[async_trait]
impl SubjectResolver for Said {
    async fn resolve(&self, _: &str, _: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        Ok(None)
    }

    async fn words(&self, _: Uuid, viewer: Uuid) -> AppResult<Option<SubjectWords>> {
        let said = self.0.lock().unwrap().clone().filter(|(to, _)| *to == viewer);
        Ok(said.map(|(_, text)| SubjectWords { text: Localized::same(text), image_url: None }))
    }
}

#[tokio::test]
async fn a_quoted_message_is_in_the_push_and_in_nothing_that_is_kept() {
    let ctx = start_insecure().await;
    let said = Said::default();
    ctx.app.core.subjects.register(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, Arc::new(said.clone()));
    let (ren, aoi) = (ctx.app.user("ren").await, ctx.app.user("aoi").await);
    let stub = Stub::accepting().await;
    let subscription = Subscription::new(&format!("{}/push/ren", stub.url));
    ctx.register(&ren, &subscription.request()).await;
    let quoting = NotificationRequest::new(
        ren.id,
        "chat.message",
        Localized::same("放課後"),
        Localized::same("There is a message"),
        tokuly_core::pages::chat_conversation("1"),
    )
    .actor(aoi.id)
    .subject(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, Uuid::now_v7())
    .quoting_subject(Localized::same("Aoi: "));

    *said.0.lock().unwrap() = Some((ren.id, "ひみつ".into()));
    let job = ctx.deliver_for_push(&quoting).await;
    assert!(!serde_json::to_string(&job).unwrap().contains("ひみつ"), "the job is kept for days when it fails");
    // Edited while the push waited: it says what the message says now.
    *said.0.lock().unwrap() = Some((ren.id, "なおした".into()));
    assert_eq!(ctx.notify.deliver_push(&job).await.unwrap().delivered, 1);
    let sent = subscription.decrypt(&stub.requests_to("/push/ren").last().unwrap().body).to_string();
    assert!(sent.contains("Aoi: なおした") && !sent.contains("There is a message"), "{sent}");
    assert!(ctx.inbox(&ren).await.notifications.is_empty(), "an inbox entry would be a copy");

    // Gone before the push is sent, or not theirs to read any more: nothing is sent.
    let job = ctx.deliver_for_push(&quoting).await;
    for now in [None, Some((aoi.id, "ひみつ".to_owned()))] {
        *said.0.lock().unwrap() = now;
        assert_eq!(ctx.notify.deliver_push(&job).await.unwrap().delivered, 0);
    }
    assert_eq!(stub.requests_to("/push/ren").len(), 1);
}
