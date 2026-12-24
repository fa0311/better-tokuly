//! Migrations 0712 and 2613 give every other server its one name, without the
//! root's trailing dot. They run here on temporary tables of the same names,
//! which come first in the search path.
use sqlx::Connection as _;
use tokuly_testkit::TestApp;

#[tokio::test]
async fn a_server_known_with_and_without_the_dot_becomes_one() {
    let app = TestApp::start(&["0001"], |_, _, router| router).await;
    let mut conn = sqlx::PgConnection::connect(&app.core.cfg.database_url).await.unwrap();
    sqlx::raw_sql(
        "CREATE TEMP TABLE federation_remote_actors (uri text PRIMARY KEY, host text NOT NULL);
         CREATE TEMP TABLE federation_instances (host text PRIMARY KEY, policy text, reason text,
             first_seen_at timestamptz, last_seen_at timestamptz, policy_changed_at timestamptz);
         CREATE TEMP TABLE federation_note_mentions (note_id int, address text, actor_uri text, PRIMARY KEY (note_id, address));
         CREATE TEMP TABLE note_remote_authors (address text NOT NULL);
         INSERT INTO federation_remote_actors VALUES
             ('a', 'xn--w8j2f.com.'), ('b', 'xn--w8j2f.com'), ('c', 'm.example.:8443'), ('d', 'm.example:8443');
         INSERT INTO federation_instances VALUES
             ('xn--w8j2f.com', 'limit', 'spam', '2026-02-01', '2026-03-01', '2026-02-02'),
             ('xn--w8j2f.com.', 'none', '', '2026-01-01', '2026-04-01', NULL),
             ('alone.example.', 'none', '', '2026-01-01', '2026-01-02', NULL);
         INSERT INTO federation_note_mentions VALUES
             (1, '@bob@xn--w8j2f.com.', 'a'), (1, '@bob@xn--w8j2f.com', 'a'), (2, '@mei@m.example.:8443', 'c');
         INSERT INTO note_remote_authors VALUES ('@bob@xn--w8j2f.com.'), ('@mei@m.example');",
    )
    .execute(&mut conn)
    .await
    .unwrap();
    for migration in [
        include_str!("../../../../migrations/0712_notes_remote_address_spelling.sql"),
        include_str!("../../../../migrations/2613_federation_host_spelling.sql"),
    ] {
        sqlx::raw_sql(migration).execute(&mut conn).await.unwrap();
    }

    let mut read =
        async |select: &'static str| -> Vec<String> { sqlx::query_scalar(select).fetch_all(&mut conn).await.unwrap() };
    assert_eq!(
        read("SELECT host FROM federation_remote_actors ORDER BY uri").await,
        ["xn--w8j2f.com", "xn--w8j2f.com", "m.example:8443", "m.example:8443"]
    );
    assert_eq!(
        read(
            "SELECT concat_ws(' ', host, policy, first_seen_at::date, last_seen_at::date)
             FROM federation_instances ORDER BY host"
        )
        .await,
        ["alone.example none 2026-01-01 2026-01-02", "xn--w8j2f.com limit 2026-01-01 2026-04-01"]
    );
    assert_eq!(
        read("SELECT note_id || address FROM federation_note_mentions ORDER BY 1").await,
        ["1@bob@xn--w8j2f.com", "2@mei@m.example:8443"]
    );
    assert_eq!(
        read("SELECT address FROM note_remote_authors ORDER BY 1").await,
        ["@bob@xn--w8j2f.com", "@mei@m.example"]
    );
}
