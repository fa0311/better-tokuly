//! Migrations 1209 and 1403 take the buyer out of what a creator was told of
//! the stamp sales made before. They run here on temporary tables of the same
//! names, which come first in the search path.
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

#[tokio::test]
async fn stored_sales_no_longer_name_the_buyer() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    // Ids say which row is meant: 1x a sale and its refund, 2x one whose buyer left, 3x a gift, 4x an official pack.
    sqlx::raw_sql(
        "CREATE TEMP TABLE wallet_entries (id uuid PRIMARY KEY, kind text, reason text, from_user_id uuid,
             to_user_id uuid, refund_of uuid, hidden_user_id uuid);
         CREATE TEMP TABLE notifications (id uuid PRIMARY KEY, kind text, actor_id uuid, collapse_key text,
             body_ja text, body_en text, data jsonb);
         CREATE FUNCTION pg_temp.u(n int) RETURNS uuid LANGUAGE sql AS
             $$ SELECT ('00000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid $$;
         INSERT INTO wallet_entries VALUES
             (pg_temp.u(11), 'transfer', 'stamp.pack', pg_temp.u(1), pg_temp.u(2), NULL, NULL),
             (pg_temp.u(12), 'refund', 'stamp.pack.refund', pg_temp.u(2), pg_temp.u(1), pg_temp.u(11), NULL),
             (pg_temp.u(21), 'transfer', 'stamp.pack', NULL, pg_temp.u(2), NULL, NULL),
             (pg_temp.u(22), 'refund', 'stamp.pack.refund', pg_temp.u(2), NULL, pg_temp.u(21), NULL),
             (pg_temp.u(31), 'transfer', 'live.gift', pg_temp.u(1), pg_temp.u(2), NULL, pg_temp.u(2)),
             (pg_temp.u(32), 'refund', 'live.gift.returned', pg_temp.u(2), pg_temp.u(1), pg_temp.u(31), pg_temp.u(2)),
             (pg_temp.u(41), 'spend', 'stamp.pack', pg_temp.u(1), NULL, NULL, NULL),
             (pg_temp.u(42), 'refund', 'stamp.pack.refund', NULL, pg_temp.u(1), pg_temp.u(41), NULL);
         INSERT INTO notifications VALUES
             (pg_temp.u(51), 'wallet.received', pg_temp.u(1), 'wallet.received:stamp.pack:u1', 'かいてさんから', 'from buyer',
              '{\"reason\": \"stamp.pack\", \"coins\": 1400}'),
             (pg_temp.u(52), 'wallet.received', pg_temp.u(1), 'wallet.received:live.gift:u1', 'ファンさんから', 'from fan',
              '{\"reason\": \"live.gift\", \"coins\": 70}'),
             (pg_temp.u(53), 'stamp.pack.sold', pg_temp.u(1), 'stamp.pack.sold:p', '購入されたよ', 'Someone', 'null');",
    )
    .execute(&mut conn)
    .await
    .unwrap();
    let migrations = [
        include_str!("../../../../migrations/1209_notify_sales_name_nobody.sql"),
        include_str!("../../../../migrations/1403_wallet_sales_hide_buyer.sql"),
    ];
    // Twice: one that was stopped in the middle runs again.
    for migration in migrations.into_iter().chain(migrations) {
        sqlx::raw_sql(migration).execute(&mut conn).await.unwrap();
    }

    let mut read =
        async |select: &'static str| -> Vec<String> { sqlx::query_scalar(select).fetch_all(&mut conn).await.unwrap() };
    assert_eq!(
        read(
            "SELECT right(id::text, 2) || ' ' || COALESCE(right(hidden_user_id::text, 1), '-') FROM wallet_entries ORDER BY id"
        )
        .await,
        ["11 1", "12 1", "21 0", "22 0", "31 2", "32 2", "41 -", "42 -"]
    );
    assert_eq!(
        read(
            "SELECT concat_ws(' ', right(id::text, 2), COALESCE(right(actor_id::text, 1), '-'), COALESCE(collapse_key, '-'), body_ja, body_en)
             FROM notifications ORDER BY id"
        )
        .await,
        [
            "51 - - +1,400コイン（スタンプパックが売れたよ） +1,400 coins (Sold a stamp pack)",
            "52 1 wallet.received:live.gift:u1 ファンさんから from fan",
            "53 1 stamp.pack.sold:p 購入されたよ Someone",
        ]
    );
}
