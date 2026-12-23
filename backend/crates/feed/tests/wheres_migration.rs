//! Migrations 1302 and 2506: what was stored before `Where` existed moves
//! onto it. A test binary of its own: they touch every account and change
//! tables of the database the tests of a binary share.
use serde_json::{Value, json};
use tokuly_testkit::TestApp;
use uuid::Uuid;

#[tokio::test]
async fn what_was_stored_before_moves_over() {
    let app = TestApp::start(&["0001", "0100", "0200", "0300", "0400", "1300", "2500"], |_, identity, router| {
        identity.register(router)
    })
    .await;
    let db = &app.core.db;
    // The columns as they were.
    sqlx::raw_sql(
        "DROP INDEX activities_where;
         ALTER TABLE activities DROP COLUMN where_id, DROP COLUMN needs_where,
             ADD COLUMN lat double precision, ADD COLUMN lng double precision;
         CREATE INDEX activities_located ON activities (user_id, occurred_at DESC) WHERE lat IS NOT NULL;
         ALTER TABLE moments ADD COLUMN lat double precision, ADD COLUMN lng double precision;
         ALTER TABLE moment_vlogs ADD COLUMN lat double precision, ADD COLUMN lng double precision;
         ALTER TABLE moment_settings ADD COLUMN share_location boolean NOT NULL DEFAULT false,
             ADD COLUMN location_chosen boolean NOT NULL DEFAULT false;",
    )
    .execute(db)
    .await
    .unwrap();

    let author = app.user("author").await;
    let subject = Uuid::now_v7();
    for (kind, lat) in [
        ("note.posted", Some(1.0)),
        ("community.event_attended", Some(2.0)),
        ("geo.place_visited", Some(3.0)),
        ("note.replied", None),
    ] {
        sqlx::query(
            "INSERT INTO activities (user_id, kind, audience, subject_type, subject_id, summary_ja, summary_en, lat, lng, data, occurred_at)
             VALUES ($1, $2, 2, 1, $3, 'あ', 'a', $4, $4, '{\"place_name\": \"公園\"}', now() - interval '1 day')",
        )
        .bind(author.id)
        .bind(kind)
        .bind(subject)
        .bind(lat)
        .execute(db)
        .await
        .unwrap();
    }
    let vlog = Uuid::now_v7();
    for (id, lat, deleted) in
        [(vlog, Some(4.0), false), (Uuid::now_v7(), Some(5.0), true), (Uuid::now_v7(), None, false)]
    {
        sqlx::query(
            "INSERT INTO moment_vlogs (id, user_id, asset_id, audience, date, hour, lat, lng, deleted_at)
             VALUES ($1, $2, $1, 1, current_date, 1, $3, $3, CASE WHEN $4 THEN now() END)",
        )
        .bind(id)
        .bind(author.id)
        .bind(lat)
        .bind(deleted)
        .execute(db)
        .await
        .unwrap();
    }

    // (who, age, their switch, privacy settings stored) -> on afterwards.
    let people = [
        ("grown", Some(30), None, "{}", true),
        ("chose_off", Some(30), Some(false), "{}", false),
        ("young", Some(15), None, "{}", false),
        ("chose_on", Some(15), Some(true), r#"{"shareBattery":true}"#, true),
        ("ageless", None, None, "{}", false),
        ("stored_off", Some(30), Some(false), r#"{"shareBattery":true}"#, false),
        ("stored_on", Some(30), Some(true), r#"{"shareBattery":true}"#, true),
    ];
    let mut users = Vec::new();
    for (name, age, switch, privacy, _) in people {
        let user = app.user(name).await;
        sqlx::query(
            "UPDATE users SET birthdate = (current_date - make_interval(years => $2))::date, privacy = $3::text::jsonb WHERE id = $1",
        )
        .bind(user.id)
        .bind(age)
        .bind(privacy)
        .execute(db)
        .await
        .unwrap();
        if let Some(on) = switch {
            sqlx::query(
                "INSERT INTO moment_settings (user_id, share_location, location_chosen) VALUES ($1, $2, true)
                         ON CONFLICT (user_id) DO UPDATE SET share_location = $2, location_chosen = true",
            )
            .bind(user.id)
            .bind(on)
            .execute(db)
            .await
            .unwrap();
        }
        users.push(user);
    }

    for migration in [
        include_str!("../../../migrations/1302_feed_wheres.sql"),
        include_str!("../../../migrations/2506_moments_where.sql"),
    ] {
        sqlx::raw_sql(migration).execute(db).await.unwrap();
    }

    type Moved = (f64, i16, Option<i32>, Option<Uuid>, String, i16);
    let moved: Vec<Moved> = sqlx::query_as(
        "SELECT lat, source, subject_type, subject_id, place_name, audience FROM geo_wheres WHERE owner_id = $1 ORDER BY lat",
    )
    .bind(author.id)
    .fetch_all(db)
    .await
    .unwrap();
    assert_eq!(
        moved,
        [
            (1.0, 2, Some(1), Some(subject), "公園".to_owned(), 0),
            (2.0, 2, None, None, "公園".to_owned(), 0),
            (3.0, 1, None, None, "公園".to_owned(), 0),
            (4.0, 1, Some(30), Some(vlog), String::new(), 0),
        ]
    );
    let linked: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM activities a JOIN geo_wheres w ON w.id = a.where_id AND w.at = a.occurred_at WHERE a.user_id = $1",
    )
    .bind(author.id)
    .fetch_one(db)
    .await
    .unwrap();
    assert_eq!(linked, 3);

    for (user, (name, _, _, stored, on)) in users.iter().zip(people) {
        let privacy: Value = app
            .call("tokuly.identity.v1.AccountService/GetSettings", Some(user), &json!({}))
            .await
            .unwrap_or_else(|error| panic!("{name}: {error}"));
        let privacy = &privacy["settings"]["privacy"];
        assert_eq!(privacy["sharePostsOnMap"].as_bool().unwrap_or(false), on, "{name}: {privacy}");
        assert_eq!(privacy["shareBattery"], true, "{name}: the other settings stay");
        // Everything else of the defaults is as it was, too.
        assert_eq!(privacy["recordHistory"].as_bool().unwrap_or(false), stored == "{}", "{name}");
    }
}
