//! Migrations 0305, 0306, 1205 and 1307 to 1309: the check-ins stored before
//! they followed the rule of every other `Where` move onto it. A module
//! of its own: they change tables of the database the tests of a module share.
use serde_json::json;
use tokuly_testkit::TestApp;
use uuid::Uuid;

const NOBODY: (i16, Vec<Uuid>) = (2, vec![]);

struct Old {
    /// What it is about.
    name: &'static str,
    /// Of the visit: a stay with a check-in in it, or a check-in alone.
    stay: bool,
    visit_audience: (i16, Vec<Uuid>),
    /// The entry in the log, by its audience; `None`: deleted from it.
    entry: Option<i16>,
    /// The `Where` the entry had.
    had: Option<(i16, Vec<Uuid>)>,
    /// Who may have it afterwards; `None`: nothing is recorded.
    has: Option<(i16, Vec<Uuid>)>,
}

#[tokio::test]
async fn older_check_ins_move_onto_the_one_rule() {
    let app = TestApp::start(&["0001", "0100", "0200", "0300", "0400", "1200", "1300"], |_, identity, router| {
        identity.register(router)
    })
    .await;
    let db = &app.core.db;
    // The tables as they were.
    sqlx::raw_sql(include_str!("audiences_as_they_were.sql")).execute(db).await.unwrap();
    sqlx::raw_sql(
        "ALTER TABLE geo_wheres DROP COLUMN visit_id;
         ALTER TABLE notifications DROP COLUMN where_id, DROP COLUMN without_where_ja,
             DROP COLUMN without_where_en, DROP COLUMN without_where_path;",
    )
    .execute(db)
    .await
    .unwrap();

    let (aoi, ren) = (app.user("aoi").await, app.user("ren").await);
    let (all, only_ren) = ((0, vec![]), (2, vec![ren.id]));
    let old = [
        Old {
            name: "for every friend",
            stay: false,
            visit_audience: all.clone(),
            entry: Some(2),
            had: Some(all.clone()),
            has: Some(all.clone()),
        },
        Old {
            name: "some friends saw it: the visit says who",
            stay: false,
            visit_audience: only_ren.clone(),
            entry: Some(1),
            had: None,
            has: Some(only_ren.clone()),
        },
        Old {
            name: "the same, its Where moved from a private entry",
            stay: false,
            visit_audience: only_ren.clone(),
            entry: Some(1),
            had: Some(NOBODY),
            has: Some(only_ren.clone()),
        },
        Old {
            name: "deleted from the log",
            stay: false,
            visit_audience: only_ren.clone(),
            entry: None,
            had: None,
            has: Some(only_ren.clone()),
        },
        Old {
            name: "during a stay, for every friend",
            stay: true,
            visit_audience: only_ren.clone(),
            entry: Some(2),
            had: Some(all.clone()),
            has: Some(all.clone()),
        },
        Old {
            name: "during a stay, kept from some: nothing says from whom",
            stay: true,
            visit_audience: all.clone(),
            entry: Some(1),
            had: None,
            has: None,
        },
    ];
    let mut visits = Vec::new();
    for case in &old {
        let visit = Uuid::now_v7();
        sqlx::query(
            "INSERT INTO geo_visits (id, user_id, place_name, lat, lng, arrived_at, departed_at, check_in, audience, audience_ids)
             VALUES ($1, $2, '公園', 1, 2, now() - interval '2 days', now() - interval '2 days' + make_interval(hours => $3), true, $4, $5)",
        )
        .bind(visit)
        .bind(aoi.id)
        .bind(i32::from(case.stay))
        .bind(case.visit_audience.0)
        .bind(&case.visit_audience.1)
        .execute(db)
        .await
        .unwrap();
        let mut where_id = None;
        if let Some((audience, ids)) = &case.had {
            where_id = Some(
                sqlx::query_scalar::<_, Uuid>(
                    "INSERT INTO geo_wheres (owner_id, source, lat, lng, south, west, north, east, at, audience, audience_ids)
                     VALUES ($1, 1, 1, 2, 1, 2, 1, 2, now() - interval '2 days', $2, $3) RETURNING id",
                )
                .bind(aoi.id)
                .bind(audience)
                .bind(ids)
                .fetch_one(db)
                .await
                .unwrap(),
            );
        }
        if let Some(audience) = case.entry {
            sqlx::query(
                "INSERT INTO activities (user_id, kind, audience, summary_ja, summary_en, data, where_id, occurred_at)
                 VALUES ($1, 'geo.visit', $2, 'あ', 'a', $3, $4, now() - interval '2 days')",
            )
            .bind(aoi.id)
            .bind(audience)
            .bind(json!({ "visit_id": visit, "check_in": true }))
            .bind(where_id)
            .execute(db)
            .await
            .unwrap();
        }
        visits.push(visit);
    }
    // A stay nobody checked in to, and an entry whose data is nonsense.
    let stay: Uuid = sqlx::query_scalar(
        "INSERT INTO geo_visits (user_id, place_name, lat, lng, arrived_at, departed_at, audience, audience_ids)
         VALUES ($1, '', 1, 2, now(), now(), 2, $2) RETURNING id",
    )
    .bind(aoi.id)
    .bind([ren.id])
    .fetch_one(db)
    .await
    .unwrap();
    sqlx::query(
        "INSERT INTO activities (user_id, kind, audience, summary_ja, summary_en, data, occurred_at)
         VALUES ($1, 'geo.visit', 2, 'あ', 'a', '{\"visit_id\": \"?\"}', now()), ($1, 'note.posted', 2, 'あ', 'a', '{}', now())",
    )
    .bind(aoi.id)
    .execute(db)
    .await
    .unwrap();
    for (kind, ja, en, visit) in [
        ("geo.checkin", "あおいさんが公園にチェックインしたよ！", "Aoi checked in at Park", Some(visits[0])),
        (
            "geo.checkin_tagged",
            "あおいさんがあなたと一緒に公園にチェックインしたよ！",
            "Aoi checked in at Park with you",
            None,
        ),
        ("note.liked", "公園", "Park", None),
    ] {
        sqlx::query(
            "INSERT INTO notifications (user_id, kind, category, actor_id, title_ja, title_en, body_ja, body_en, path, data, occurred_at)
             VALUES ($1, $2, 1, $3, $4, $5, '', '', '/map?place=x', $6, now() - interval '1 day')",
        )
        .bind(ren.id)
        .bind(kind)
        .bind(aoi.id)
        .bind(ja)
        .bind(en)
        .bind(json!({ "visit_id": visit }))
        .execute(db)
        .await
        .unwrap();
    }

    // The steps in between run twice: one that was stopped starts over.
    let mut after_once = None;
    for migration in [
        include_str!("../../../../migrations/0305_geo_check_in_wheres.sql"),
        include_str!("../../../../migrations/0306_geo_check_in_wheres_index.sql"),
        include_str!("../../../../migrations/1205_notify_tells_where.sql"),
        include_str!("../../../../migrations/1307_feed_check_ins.sql"),
        include_str!("../../../../migrations/1308_feed_check_ins_carry_over.sql"),
        include_str!("../../../../migrations/1308_feed_check_ins_carry_over.sql"),
        include_str!("../../../../migrations/1309_feed_check_ins_settled.sql"),
    ] {
        sqlx::raw_sql(migration).execute(db).await.unwrap();
        if migration.contains("LOOP") && migration.contains("COMMIT") {
            let wheres: i64 = sqlx::query_scalar("SELECT count(*) FROM geo_wheres").fetch_one(db).await.unwrap();
            assert_eq!(*after_once.get_or_insert(wheres), wheres, "a second run adds nothing");
        }
    }

    for (case, visit) in old.iter().zip(&visits) {
        let wheres: Vec<(Uuid, i16, Vec<Uuid>)> =
            sqlx::query_as("SELECT id, audience, audience_ids FROM geo_wheres WHERE visit_id = $1")
                .bind(visit)
                .fetch_all(db)
                .await
                .unwrap();
        let has: Vec<_> = wheres.iter().map(|(_, audience, ids)| (*audience, ids.clone())).collect();
        assert_eq!(has, case.has.iter().cloned().collect::<Vec<_>>(), "{}", case.name);
        let on_visit: (i16, Vec<Uuid>) = sqlx::query_as("SELECT audience, audience_ids FROM geo_visits WHERE id = $1")
            .bind(visit)
            .fetch_one(db)
            .await
            .unwrap();
        assert_eq!(on_visit, if case.stay { case.visit_audience.clone() } else { NOBODY }, "{}", case.name);
        let entries: Vec<(bool, Option<Uuid>, i16)> =
            sqlx::query_as("SELECT needs_where, where_id, audience FROM activities WHERE data ->> 'visit_id' = $1")
                .bind(visit.to_string())
                .fetch_all(db)
                .await
                .unwrap();
        let expected: Vec<_> =
            case.entry.iter().map(|audience| (true, wheres.first().map(|(id, ..)| *id), *audience)).collect();
        assert_eq!(entries, expected, "{}", case.name);
    }
    let untouched: (i16, Vec<Uuid>) = sqlx::query_as("SELECT audience, audience_ids FROM geo_visits WHERE id = $1")
        .bind(stay)
        .fetch_one(db)
        .await
        .unwrap();
    assert_eq!(untouched, only_ren, "a stay is no check-in");
    let others: Vec<(String, bool)> = sqlx::query_as(
        "SELECT kind, needs_where FROM activities WHERE where_id IS NULL AND data ->> 'check_in' IS NULL ORDER BY kind",
    )
    .fetch_all(db)
    .await
    .unwrap();
    assert_eq!(others, [("geo.visit".to_owned(), true), ("note.posted".to_owned(), false)]);

    type Told = (String, Option<String>, Option<String>, Option<String>, bool);
    let told: Vec<Told> = sqlx::query_as(
        "SELECT kind, without_where_ja, without_where_en, without_where_path,
                where_id IS NOT NULL AND where_id = (SELECT id FROM geo_wheres WHERE visit_id = $1)
         FROM notifications ORDER BY kind",
    )
    .bind(visits[0])
    .fetch_all(db)
    .await
    .unwrap();
    let friend = Some(format!("/map?friend={}", aoi.id));
    let told_as = |ja: &str, en: &str| (Some(ja.to_owned()), Some(en.to_owned()));
    let (first, second) = (
        told_as("あおいさんがチェックインしたよ！", "Aoi checked in"),
        told_as("あおいさんがあなたと一緒にチェックインしたよ！", "Aoi checked in with you"),
    );
    assert_eq!(
        told,
        [
            ("geo.checkin".to_owned(), first.0, first.1, friend.clone(), true),
            ("geo.checkin_tagged".to_owned(), second.0, second.1, friend, false),
            ("note.liked".to_owned(), None, None, None, false),
        ]
    );
}
