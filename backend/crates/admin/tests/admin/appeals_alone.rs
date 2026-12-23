//! A deployment with one moderator: nobody else can answer, so they may. Its
//! own database, because any moderator of another test would be somebody else.
use tokuly_proto::admin::*;

use crate::common::*;

#[tokio::test]
async fn the_only_moderator_answers_an_appeal_against_their_own_decision_until_there_is_another() {
    let (app, _admin) = start().await;
    let (moderator, user) = (app.user_with_roles("mod", &["moderator"]).await, app.user("user").await);
    let warning = warn_user(&app, &moderator, &user).await;
    appeal(&app, &user, &warning).await.unwrap();
    let id = appeal_id(&app, &warning).await;
    let seen = get_appeal(&app, &moderator, &id).await;
    assert_eq!(seen.block, AppealBlock::APPEAL_BLOCK_UNSPECIFIED);
    assert!(seen.own_decision);

    // Somebody suspended could not answer; somebody else who can has to.
    let colleague = app.user_with_roles("colleague", &["moderator"]).await;
    let request = answer(&id, AppealOutcome::APPEAL_OUTCOME_REVERSED);
    let refused = answer_appeal(&app, &moderator, &request).await.unwrap_err();
    assert_eq!(refused.reason, "OTHER_MODERATOR_REQUIRED");
    app.identity.set_banned(colleague.id, Some("テスト")).await.unwrap();

    let answered = answer_appeal(&app, &moderator, &request).await.unwrap();
    assert_eq!(answered.outcome, AppealOutcome::APPEAL_OUTCOME_REVERSED);
    // On record as what it is.
    let own: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM admin_audit_log WHERE action = 'appeal.own_decision' AND actor_id = $1 AND target_id = $2",
    )
    .bind(moderator.id)
    .bind(&id)
    .fetch_one(&app.core.db)
    .await
    .unwrap();
    assert_eq!(own, 1);

    // About a staff account only admins answer, so a moderator is nobody else.
    let admin = app.user_with_roles("admin", &["admin"]).await;
    let staff = app.user_with_roles("staff", &["moderator"]).await;
    let warning = warn_user(&app, &admin, &staff).await;
    appeal(&app, &staff, &warning).await.unwrap();
    let id = appeal_id(&app, &warning).await;
    assert_eq!(get_appeal(&app, &moderator, &id).await.block, AppealBlock::APPEAL_BLOCK_TARGET_IS_STAFF);
    let request = answer(&id, AppealOutcome::APPEAL_OUTCOME_UPHELD);
    assert_eq!(answer_appeal(&app, &moderator, &request).await.unwrap_err().reason, "TARGET_IS_STAFF");
    assert!(answer_appeal(&app, &admin, &request).await.is_ok());
}
