//! Notifications that quote what is gone later: the devices that show one are
//! told to take it down, and only while it is what they show.
use std::sync::Arc;

use chrono::{Duration, Utc};
use tokuly_core::{jobs::Kind as _, outbound::NotificationRequest};
use tokuly_notify::{config::NotifyConfig, delivery::PushJob, ended::TakeDownPush};
use tokuly_proto::notify::{RegisterDeviceRequest, register_device_request::Token};
use tokuly_testkit::TestUser;

use crate::{
    channels::{fcm, google},
    common::*,
};

struct Phone {
    ctx: Ctx,
    google: Stub,
    ren: TestUser,
    aoi: TestUser,
}

/// Ren with an Android phone.
async fn phone() -> Phone {
    let google = google(|_| (200, "{}".into())).await;
    let ctx = start_with_channels(NotifyConfig::default(), vec![Arc::new(fcm(&google))]).await;
    let (ren, aoi) = (ctx.app.user("ren").await, ctx.app.user("aoi").await);
    let request =
        RegisterDeviceRequest { token: Some(Token::FcmToken(format!("token-{}", ren.id))), ..Default::default() };
    ctx.register(&ren, &request).await;
    Phone { ctx, google, ren, aoi }
}

impl Phone {
    async fn push(&self, request: NotificationRequest) -> PushJob {
        let job = self.ctx.deliver_for_push(&request).await;
        assert_eq!(self.ctx.notify.deliver_push(&job).await.unwrap().delivered, 1);
        job
    }

    fn message(&self) -> NotificationRequest {
        chat_message(&self.ren, &self.aoi).collapse("chat:1")
    }

    /// The clock goes on by `seconds`, as far as what stands on the phone goes.
    async fn later(&self, seconds: i64) {
        sqlx::query("UPDATE notify_shown SET ends_at = ends_at - make_interval(secs => $2) WHERE user_id = $1")
            .bind(self.ren.id)
            .bind(seconds as f64)
            .execute(&self.ctx.app.core.db)
            .await
            .unwrap();
        self.ctx.notify.queue_ended().await.unwrap();
        // The jobs of the others are not this test's to do.
        let jobs: Vec<serde_json::Value> = sqlx::query_scalar(
            "DELETE FROM graphile_worker._private_jobs j USING graphile_worker._private_tasks t
                 WHERE t.id = j.task_id AND t.identifier = $1 AND j.payload::text LIKE '%' || $2 || '%'
                 RETURNING j.payload::jsonb",
        )
        .bind(TakeDownPush::KIND.name())
        .bind(self.ren.id.to_string())
        .fetch_all(&self.ctx.app.core.db)
        .await
        .unwrap();
        for job in jobs {
            self.ctx.notify.take_down(&serde_json::from_value(job).unwrap()).await.unwrap();
        }
    }

    /// What the phone was sent, in order.
    fn sent(&self) -> Vec<serde_json::Value> {
        self.google
            .requests_to("/v1/projects/tokuly-test/messages:send")
            .iter()
            .map(|request| serde_json::from_slice::<serde_json::Value>(&request.body).unwrap()["message"].take())
            .collect()
    }
}

#[tokio::test]
async fn a_push_with_an_end_is_taken_down_then() {
    let phone = phone().await;
    let end = Utc::now() + Duration::seconds(60);
    let job = phone.push(phone.message().shown_until(end)).await;
    let shown = phone.sent().remove(0);
    let place = shown["android"]["notification"]["tag"].clone();
    assert_eq!(shown["data"]["shown_until"], end.timestamp().to_string());
    assert_eq!(shown["data"]["tag"], place, "the app shows it under the same name while it is open");
    assert!(job.shown_until.is_some());

    phone.later(30).await;
    assert_eq!(phone.sent().len(), 1, "its time is not over");
    phone.later(31).await;
    let sent = phone.sent();
    assert_eq!(sent.len(), 2);
    assert_eq!(sent[1]["data"]["take_down"], place);
    assert!(sent[1].get("notification").is_none(), "nothing is shown for it: {}", sent[1]);
    assert!(sent[1]["data"]["sent_at"].as_str().unwrap().parse::<i64>().unwrap() >= end.timestamp() - 61);
    phone.later(1000).await;
    assert_eq!(phone.sent().len(), 2, "once");
}

#[tokio::test]
async fn what_took_its_place_on_the_screen_stays() {
    let phone = phone().await;
    phone.push(phone.message().shown_until(Utc::now() + Duration::seconds(60))).await;
    // The timer was switched off: this one stays for good, in the same place.
    phone.push(phone.message()).await;
    phone.later(100).await;
    assert_eq!(phone.sent().len(), 2);

    // One with a later end: taken down at its own.
    phone.push(phone.message().shown_until(Utc::now() + Duration::seconds(60))).await;
    phone.push(phone.message().shown_until(Utc::now() + Duration::seconds(200))).await;
    phone.later(100).await;
    assert_eq!(phone.sent().len(), 4);
    phone.later(101).await;
    assert_eq!(phone.sent().len(), 5);
}
