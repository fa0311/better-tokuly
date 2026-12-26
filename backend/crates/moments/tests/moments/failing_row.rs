//! The purge, when something cannot be removed. A module of its own: the purge looks at every row of the database, and
//! here it fails.
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::common::*;

/// The moment and the vlog that were deleted first cannot be removed: the others go, and the job fails.
#[tokio::test]
async fn what_cannot_be_removed_keeps_nothing_else() {
    let ctx = start().await;
    let users = ctx.circle_of(&["あや", "べに"]).await;
    let region = ctx.region(&[&users[0], &users[1]]).await;
    ctx.prompt(&region).await;
    let db = &ctx.app.core.db;
    let (mut moments, mut vlogs) = (Vec::new(), Vec::new());
    for (user, days) in [(&users[0], 41), (&users[1], 40)] {
        let (moment, vlog) = (id(&ctx.post(user).await.id), id(&ctx.vlog(user, "きのう").await.id));
        for (table, row) in [("moments", moment), ("moment_vlogs", vlog)] {
            let sql = format!("UPDATE {table} SET deleted_at = now() - make_interval(days => $2) WHERE id = $1");
            sqlx::query(sqlx::AssertSqlSafe(sql)).bind(row).bind(days).execute(db).await.unwrap();
        }
        moments.push(moment);
        vlogs.push(vlog);
    }
    ctx.app.refuse_deletion("moments", "id", moments[0]).await;
    ctx.app.refuse_deletion("moment_vlogs", "id", vlogs[0]).await;

    ctx.moments.purge().await.unwrap_err();
    ctx.moments.purge_vlogs().await.unwrap_err();
    for (table, kind, ids) in [
        ("moments", SubjectType::SUBJECT_TYPE_MOMENT, &moments),
        ("moment_vlogs", SubjectType::SUBJECT_TYPE_VLOG, &vlogs),
    ] {
        let left: Vec<Uuid> =
            sqlx::query_scalar(sqlx::AssertSqlSafe(format!("SELECT id FROM {table}"))).fetch_all(db).await.unwrap();
        assert_eq!(left, [ids[0]], "{table}");
        assert!(ctx.app.subject_deleted(kind, &ids[1].to_string()).await, "{table}");
        assert!(!ctx.app.subject_deleted(kind, &ids[0].to_string()).await, "{table}");
    }
}
