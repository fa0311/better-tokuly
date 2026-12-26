//! Migrations 1102, 1212 and 1617 carry stored addresses of pages that never
//! existed over to the pages there are, and leave every other address alone.
//! They run here on temporary tables of the same names, which come first in
//! the search path.
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

const ID: &str = "0198c0de-0000-7000-8000-00000000abcd";

/// What `migration` makes of each of `stored`, in the same order.
async fn carried_over(
    conn: &mut sqlx::PgConnection,
    (table, column): (&str, &str),
    migration: &'static str,
    stored: &[String],
) -> Vec<String> {
    let run = |sql: String| sqlx::AssertSqlSafe(sql);
    sqlx::raw_sql(run(format!("CREATE TEMP TABLE {table} (n int, {column} text NOT NULL)")))
        .execute(&mut *conn)
        .await
        .unwrap();
    sqlx::query(run(format!("INSERT INTO {table} SELECT n, p FROM unnest($1::text[]) WITH ORDINALITY AS t (p, n)")))
        .bind(stored)
        .execute(&mut *conn)
        .await
        .unwrap();
    // Twice: what it wrote is nothing it would write again.
    for _ in 0..2 {
        sqlx::raw_sql(migration).execute(&mut *conn).await.unwrap();
    }
    sqlx::query_scalar(run(format!("SELECT {column} FROM {table} ORDER BY n"))).fetch_all(&mut *conn).await.unwrap()
}

#[tokio::test]
async fn stored_addresses_of_missing_pages_lead_to_the_pages_there_are() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();

    let moved = [
        ("/safety/alerts".to_owned(), "/map?panel=safety".to_owned()),
        ("/quest/seasons".into(), "/quest/ranking".into()),
        ("/studio/shorts/aB3x".into(), "/shorts/studio/aB3x".into()),
        (format!("/settings/developer/apps/{ID}"), format!("/developers/apps/{ID}")),
        (format!("/settings/developer/webhooks/{ID}"), format!("/developers/webhooks/{ID}")),
        ("/settings/developer/tokens".into(), "/developers/tokens".into()),
        ("/settings/apps".into(), "/developers/authorized".into()),
    ];
    let kept = [
        "",
        "/settings",
        "/settings/developer",
        "/settings/developer/apps",
        "/settings/apps/x",
        "/settings/comments",
        "/studio/shorts",
        "/studio/shorts/a/b",
        "/studio/shorts/a-b",
        "/shorts/studio/aB3x",
        "/quest/seasons/1",
        "/safety/alerts?x=1",
        "/map?panel=safety",
    ]
    .map(str::to_owned);
    let stored: Vec<String> = moved.iter().map(|(old, _)| old).chain(&kept).cloned().collect();
    let expected: Vec<String> = moved.iter().map(|(_, new)| new).chain(&kept).cloned().collect();
    let sql = include_str!("../../../../migrations/1212_notify_corrected_paths.sql");
    assert_eq!(carried_over(&mut conn, ("notifications", "path"), sql, &stored).await, expected);

    let stored = [format!("/apps/{ID}"), "/apps".into(), "/apps/x".into(), format!("/miniapps/{ID}"), String::new()];
    let mut expected = stored.clone();
    expected[0] = format!("/miniapps/{ID}");
    for (table, sql) in [
        ("reports", include_str!("../../../../migrations/1102_engagement_app_report_paths.sql")),
        ("moderation_cases", include_str!("../../../../migrations/1617_admin_app_case_paths.sql")),
    ] {
        assert_eq!(carried_over(&mut conn, (table, "subject_path"), sql, &stored).await, expected, "{table}");
    }
}
