//! Migration 1404 gives the refunds made before it the memo of what they
//! reverse. It runs here on a temporary table of the same name, which comes
//! first in the search path.
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

#[tokio::test]
async fn stored_refunds_take_over_what_was_paid_for() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    // 1x a payment and its refund, 2x a payout hold and its return, 3x what never had a memo, 4x a refund that has its own.
    sqlx::raw_sql(
        "CREATE TEMP TABLE wallet_entries (id uuid PRIMARY KEY, kind text, refund_of uuid, memo jsonb);
         CREATE FUNCTION pg_temp.u(n int) RETURNS uuid LANGUAGE sql AS
             $$ SELECT ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid $$;
         INSERT INTO wallet_entries VALUES
             (pg_temp.u(11), 'transfer', NULL, '{\"title\": \"Lives\"}'),
             (pg_temp.u(12), 'refund', pg_temp.u(11), '{}'),
             (pg_temp.u(21), 'payout', NULL, '{\"payout_id\": \"p\"}'),
             (pg_temp.u(22), 'refund', pg_temp.u(21), '{}'),
             (pg_temp.u(31), 'spend', NULL, '{}'),
             (pg_temp.u(32), 'refund', pg_temp.u(31), '{}'),
             (pg_temp.u(41), 'transfer', NULL, '{\"title\": \"Lives\"}'),
             (pg_temp.u(42), 'refund', pg_temp.u(41), '{\"own\": 1}');",
    )
    .execute(&mut conn)
    .await
    .unwrap();
    // More entries than one step takes, and the last refund behind them.
    sqlx::raw_sql(
        "INSERT INTO wallet_entries SELECT pg_temp.u(n), 'grant', NULL, '{}' FROM generate_series(1000, 5000) n;
         INSERT INTO wallet_entries VALUES (pg_temp.u(9002), 'refund', pg_temp.u(11), '{}');",
    )
    .execute(&mut conn)
    .await
    .unwrap();
    // Twice: one that was stopped in the middle runs again.
    for _ in 0..2 {
        sqlx::raw_sql(include_str!("../../../../migrations/1404_wallet_refunds_say_what.sql"))
            .execute(&mut conn)
            .await
            .unwrap();
    }
    let read: Vec<String> = sqlx::query_scalar(
        "SELECT right(id::text, 4) || ' ' || memo::text FROM wallet_entries WHERE kind <> 'grant' ORDER BY id",
    )
    .fetch_all(&mut conn)
    .await
    .unwrap();
    assert_eq!(
        read,
        [
            "0011 {\"title\": \"Lives\"}",
            "0012 {\"title\": \"Lives\"}",
            "0021 {\"payout_id\": \"p\"}",
            "0022 {\"payout_id\": \"p\"}",
            "0031 {}",
            "0032 {}",
            "0041 {\"title\": \"Lives\"}",
            "0042 {\"own\": 1}",
            "9002 {\"title\": \"Lives\"}",
        ]
    );
}
