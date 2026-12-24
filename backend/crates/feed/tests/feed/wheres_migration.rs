//! Migrations 1303 to 1306 and 2506 to 2509: what was stored before `Where` existed moves
//! onto it, and 1310: a place belongs to its thing. A module of its own: they touch every
//! account and change tables of the database the tests of a module share.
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
    sqlx::raw_sql(include_str!("audiences_as_they_were.sql")).execute(db).await.unwrap();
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
        ("geo.new_region", Some(3.5)),
        ("note.replied", None),
    ] {
        // The last one of the geo domain was for its author alone.
        let audience = if kind == "geo.new_region" { 1 } else { 2 };
        sqlx::query(
            "INSERT INTO activities (user_id, kind, audience, subject_type, subject_id, summary_ja, summary_en, lat, lng, data, occurred_at)
             VALUES ($1, $2, $5, 1, $3, 'あ', 'a', $4, $4, '{\"place_name\": \"公園\"}', now() - interval '1 day')",
        )
        .bind(author.id)
        .bind(kind)
        .bind(subject)
        .bind(lat)
        .bind(audience)
        .execute(db)
        .await
        .unwrap();
    }
    let grown_up = "UPDATE users SET birthdate = current_date - interval '30 years' WHERE id = $1";
    sqlx::query(grown_up).bind(author.id).execute(db).await.unwrap();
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

    // Posted by people whose ghost rules hid them at the time:
    // (default for everyone, for one friend, their mode) -> who may have it.
    // A rule is (mode, hours it has hidden them); the vlog is an hour old.
    let (friend, everyone) = (Uuid::now_v7(), Uuid::nil());
    let mut hiders = Vec::new();
    for (name, age, rules, seen_by) in [
        ("open", 30, vec![], (0, vec![])),
        ("one_frozen", 30, vec![(friend, 3, 2)], (1, vec![friend])),
        ("one_blurred_since", 30, vec![(friend, 2, 0)], (0, vec![])),
        ("all_frozen", 30, vec![(everyone, 3, 2)], (2, vec![])),
        ("all_but_one", 30, vec![(everyone, 2, 2), (friend, 1, 2)], (2, vec![friend])),
        ("minor_unsettled", 15, vec![], (2, vec![])),
        ("minor_sharing", 15, vec![(everyone, 1, 2), (friend, 3, 2)], (1, vec![friend])),
    ] {
        let user = app.user(name).await;
        sqlx::query("UPDATE users SET birthdate = (current_date - make_interval(years => $2))::date WHERE id = $1")
            .bind(user.id)
            .bind(age)
            .execute(db)
            .await
            .unwrap();
        sqlx::query("DELETE FROM geo_ghost_rules WHERE owner_id = $1").bind(user.id).execute(db).await.unwrap();
        for (viewer, mode, hours) in rules {
            sqlx::query(
                "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, hidden_since)
                 VALUES ($1, $2, $3, now() - make_interval(hours => $4), now() - make_interval(hours => $4))",
            )
            .bind(user.id)
            .bind(viewer)
            .bind(mode)
            .bind(hours)
            .execute(db)
            .await
            .unwrap();
        }
        sqlx::query(
            "INSERT INTO moment_vlogs (id, user_id, asset_id, audience, date, hour, lat, lng, posted_at)
             VALUES ($1, $2, $1, 1, current_date, 1, 6, 6, now() - interval '1 hour')",
        )
        .bind(Uuid::now_v7())
        .bind(user.id)
        .execute(db)
        .await
        .unwrap();
        hiders.push((name, user, seen_by));
    }

    // (who, age, their switch, privacy settings stored) -> on afterwards.
    let people = [
        ("grown", Some(30), None, "{}", true),
        ("chose_off", Some(30), Some(false), "{}", false),
        ("young", Some(15), None, "{}", false),
        ("chose_on", Some(15), Some(true), r#"{"shareBattery":true}"#, false),
        ("chose_on_first", Some(17), Some(true), "{}", false),
        ("of_age_today", Some(18), None, r#"{"shareBattery":true}"#, true),
        ("ageless", None, None, "{}", false),
        ("ageless_on", None, Some(true), r#"{"shareBattery":true}"#, false),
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

    // The steps in between run twice: one that was stopped starts over.
    for migration in [
        include_str!("../../../../migrations/1303_feed_wheres.sql"),
        include_str!("../../../../migrations/1304_feed_wheres_carry_over.sql"),
        include_str!("../../../../migrations/1304_feed_wheres_carry_over.sql"),
        include_str!("../../../../migrations/1305_feed_wheres_index.sql"),
        include_str!("../../../../migrations/1305_feed_wheres_index.sql"),
        include_str!("../../../../migrations/1306_feed_wheres_only.sql"),
        include_str!("../../../../migrations/2506_moments_where.sql"),
        include_str!("../../../../migrations/2507_moments_where_carry_over.sql"),
        include_str!("../../../../migrations/2507_moments_where_carry_over.sql"),
        include_str!("../../../../migrations/2508_moments_setting_carry_over.sql"),
        include_str!("../../../../migrations/2508_moments_setting_carry_over.sql"),
        include_str!("../../../../migrations/2509_moments_where_only.sql"),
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
            (3.5, 1, None, None, "公園".to_owned(), 2),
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
    assert_eq!(linked, 4);
    for (name, user, seen_by) in &hiders {
        let audience: Vec<(i16, Vec<Uuid>)> =
            sqlx::query_as("SELECT audience, audience_ids FROM geo_wheres WHERE owner_id = $1")
                .bind(user.id)
                .fetch_all(db)
                .await
                .unwrap();
        assert_eq!(audience, std::slice::from_ref(seen_by), "{name}");
    }

    // A trip's recap for friends, and one that was its traveller's alone.
    for ids in [vec![author.id], vec![]] {
        sqlx::query(
            "INSERT INTO geo_wheres (owner_id, source, lat, lng, south, west, north, east, at, recap, audience, audience_ids)
             VALUES ($1, 1, $2, 5, 5, 5, 5, 5, now(), true, 2, $3)",
        )
        .bind(author.id)
        .bind(if ids.is_empty() { 6.0 } else { 5.0 })
        .bind(ids)
        .execute(db)
        .await
        .unwrap();
    }
    sqlx::raw_sql(include_str!("../../../../migrations/1310_feed_wheres_belong_to_things.sql"))
        .execute(db)
        .await
        .unwrap();
    let kinds: Vec<(f64, bool, bool)> =
        sqlx::query_as("SELECT lat, automatic, own_only FROM geo_wheres WHERE owner_id = $1 ORDER BY lat")
            .bind(author.id)
            .fetch_all(db)
            .await
            .unwrap();
    let of_things = [1.0_f64, 2.0, 3.0, 4.0].map(|lat| (lat, false, false));
    let mut expected: Vec<(f64, bool, bool)> = of_things.to_vec();
    expected.extend([(3.5, true, false), (5.0, true, false), (6.0, true, true)]);
    expected.sort_by(|one, other| one.0.total_cmp(&other.0));
    assert_eq!(kinds, expected);
    let need: Vec<String> = sqlx::query_scalar("SELECT kind FROM activities WHERE user_id = $1 AND needs_where")
        .bind(author.id)
        .fetch_all(db)
        .await
        .unwrap();
    assert_eq!(need, ["geo.new_region"]);

    for (user, (name, _, _, stored, on)) in users.iter().zip(people) {
        let privacy: Value = app
            .call("tokuly.identity.v1.AccountService/GetSettings", Some(user), &json!({}))
            .await
            .unwrap_or_else(|error| panic!("{name}: {error}"));
        let privacy = &privacy["settings"]["privacy"];
        assert_eq!(privacy["sharePostsOnMap"].as_bool().unwrap_or(false), on, "{name}: {privacy}");
        assert_eq!(privacy["shareBattery"], true, "{name}: the other settings stay");
        let told: i64 = sqlx::query_scalar(
            "SELECT count(*) FROM outbox WHERE topic = 'identity.user.privacy_changed' AND key = $1",
        )
        .bind(user.id)
        .fetch_one(db)
        .await
        .unwrap();
        assert!(told <= 1, "{name}: told {told} times");
        // Everything else of the defaults is as it was, too.
        assert_eq!(privacy["recordHistory"].as_bool().unwrap_or(false), stored == "{}", "{name}");
    }
}
