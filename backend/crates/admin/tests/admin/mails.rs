//! What a suspended person is mailed, as they can read nothing else: queued in
//! the transaction of the decision, so a server that is away loses none of it.
use tokio_util::sync::CancellationToken;
use tokuly_admin::AdminConfig;
use tokuly_core::jobs::JobKind;
use tokuly_proto::admin::*;
use tokuly_testkit::mail::MailServer;

use crate::common::*;

#[tokio::test(flavor = "multi_thread")]
async fn each_decision_about_a_suspension_is_mailed_once() {
    let server = MailServer::start().await;
    let url = server.url();
    let (app, admin) = start_configured(AdminConfig::default(), |cfg| cfg.smtp_url = url).await;
    let first = app.user_with_roles("first", &["moderator"]).await;
    let second = app.user_with_roles("second", &["moderator"]).await;
    let user = app.user("user").await;
    let email = format!("{}@test.tokuly.localhost", user.handle);
    let stop = CancellationToken::new();
    app.core.jobs.start_kind(JobKind::worker("core.mail"), &stop);

    // Suspended, and the appeal against it reversed: one mail each, and none about the lift beside the answer.
    let decision = suspend_user(&app, &first, &user, 0).await;
    server.wait_for(&email, 1).await;
    let user = app.sign_in(user.id).await;
    let mut tx = app.core.db.begin().await.unwrap();
    // The appeal itself, as `AppealDecision` files it for somebody signed out.
    sqlx::query("INSERT INTO moderation_appeals (action_id, appellant_id, text) VALUES ($1::uuid, $2, '誤解です')")
        .bind(&decision)
        .bind(user.id)
        .execute(&mut *tx)
        .await
        .unwrap();
    tx.commit().await.unwrap();
    let appeal = appeal_id(&app, &decision).await;
    answer_appeal(&app, &second, &answer(&appeal, AppealOutcome::APPEAL_OUTCOME_REVERSED)).await.unwrap();
    server.wait_for(&email, 2).await;

    // Suspended for a while that runs out.
    suspend_user(&app, &first, &user, 86_400).await;
    sqlx::query("UPDATE user_suspensions SET expires_at = now() WHERE user_id = $1 AND ended_at IS NULL")
        .bind(user.id)
        .execute(&app.core.db)
        .await
        .unwrap();
    assert_eq!(admin.expire_due_suspensions().await.unwrap(), 1);
    server.wait_for(&email, 4).await;

    // Refused: nothing is changed, and nobody is told.
    let again = format!("{USERS}/UnsuspendUser");
    let request = UnsuspendUserRequest { user_id: user.id.to_string(), ..Default::default() };
    let refused = app.call::<_, UnsuspendUserResponse>(&again, Some(&first), &request).await.unwrap_err();
    assert_eq!(refused.reason, "USER_NOT_SUSPENDED");
    let left = "SELECT count(*) FROM graphile_worker._private_jobs WHERE payload->>'user_id' = $1";
    let left = || sqlx::query_scalar::<_, i64>(left).bind(user.id.to_string()).fetch_one(&app.core.db);
    while left().await.unwrap() > 0 {
        tokio::time::sleep(std::time::Duration::from_millis(20)).await;
    }
    assert_eq!(server.sent_to(&email).len(), 4, "no fifth");
    stop.cancel();
}
