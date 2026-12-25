//! The card of the first link in every text people write: the same one, from
//! the same lookup, wherever the text stands.
use serde_json::{Value, json};
use tokuly_core::{egress::Policy, prelude::*};
use tokuly_media::{
    Looks,
    link_preview::Previews,
    text_links::{self, LookUpJob},
};
use tokuly_testkit::{TestApp, TestUser};

use crate::testing::every_domain;

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    let answer = app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await;
    answer.unwrap_or_else(|error| panic!("{procedure}: {}", error.reason))
}

/// One place texts are written at: its table, and how it is written, changed and read.
struct Place {
    table: &'static str,
    write: (&'static str, Value),
    change: &'static str,
    /// The field of the text, and that of its ID in `change` and `read` (none: the account itself).
    field: &'static str,
    id_field: Option<&'static str>,
    /// Where an answer has the thing.
    thing: &'static str,
}

impl Place {
    async fn put(&self, app: &TestApp, user: &TestUser, id: Option<&str>, text: &str) -> Value {
        let (procedure, mut request) = match id {
            None => self.write.clone(),
            Some(id) => (self.change, self.id_field.map_or(json!({}), |field| json!({ field: id }))),
        };
        request[self.field] = json!(text);
        done(app, user, procedure, request).await[self.thing].clone()
    }
}

/// The site has been read: what the lookup finds of `url`.
async fn answers(app: &TestApp, url: &str, title: &str) {
    sqlx::query("INSERT INTO link_previews (url_hash, url, preview) VALUES (encode(sha256($1::bytea), 'hex'), $1, $2)")
        .bind(url)
        .bind(json!({ "url": url, "title": title, "siteName": "Example" }))
        .execute(&app.core.db)
        .await
        .unwrap();
}

#[tokio::test]
async fn every_text_has_the_card_of_its_first_link() {
    let (app, _domains) = every_domain().await;
    let core = &app.core;
    let previews = Previews::new(Policy::default(), core.cfg.public_url()).unwrap();
    let nora = app.user("nora").await;
    let board = done(
        &app,
        &nora,
        "community.v1.CommunityService/CreateCommunity",
        json!({ "name": "リンク部", "handle": format!("l{}", tokuly_core::ids::random_base62(10).to_lowercase()), "category": "COMMUNITY_CATEGORY_CLUB", "visibility": "COMMUNITY_VISIBILITY_PUBLIC" }),
    )
    .await["community"]["id"]
        .clone();
    let channels =
        done(&app, &nora, "community.v1.CommunityBoardService/ListChannels", json!({ "communityId": board })).await;
    let channel = channels["channels"][0]["id"].clone();
    let thread = done(
        &app,
        &nora,
        "community.v1.CommunityBoardService/CreateThread",
        json!({ "channelId": channel, "title": "題", "body": "本文" }),
    )
    .await["thread"]["id"]
        .clone();
    let plan = json!({ "title": "花火", "time": { "startAt": (now() + chrono::Duration::days(3)).to_rfc3339(), "timeZone": "Asia/Tokyo" } });
    let shown = done(&app, &nora, "plans.v1.PlanService/CreatePlan", plan.clone()).await;
    let subject = json!({ "type": "SUBJECT_TYPE_PLAN", "id": shown["plan"]["id"] });
    let places = [
        Place {
            table: "users",
            write: ("identity.v1.AccountService/UpdateProfile", json!({})),
            change: "identity.v1.AccountService/UpdateProfile",
            field: "bio",
            id_field: None,
            thing: "me",
        },
        Place {
            table: "comments",
            write: ("engagement.v1.CommentService/CreateComment", json!({ "subject": subject })),
            change: "engagement.v1.CommentService/UpdateComment",
            field: "text",
            id_field: Some("commentId"),
            thing: "comment",
        },
        Place {
            table: "plans",
            write: ("plans.v1.PlanService/CreatePlan", plan),
            change: "plans.v1.PlanService/UpdatePlan",
            field: "description",
            id_field: Some("planId"),
            thing: "plan",
        },
        Place {
            table: "community_threads",
            write: (
                "community.v1.CommunityBoardService/CreateThread",
                json!({ "channelId": channel, "title": "リンク" }),
            ),
            change: "community.v1.CommunityBoardService/UpdateThread",
            field: "body",
            id_field: Some("threadId"),
            thing: "thread",
        },
        Place {
            table: "community_replies",
            write: ("community.v1.CommunityBoardService/CreateReply", json!({ "threadId": thread })),
            change: "community.v1.CommunityBoardService/UpdateReply",
            field: "body",
            id_field: Some("replyId"),
            thing: "reply",
        },
        Place {
            table: "community_events",
            write: (
                "community.v1.CommunityEventService/CreateEvent",
                json!({ "communityId": board, "title": "オフ会", "startsAt": (now() + chrono::Duration::days(3)).to_rfc3339(), "place": { "name": "カフェ" } }),
            ),
            change: "community.v1.CommunityEventService/UpdateEvent",
            field: "description",
            id_field: Some("eventId"),
            thing: "event",
        },
    ];

    let mut earlier = Vec::new();
    for place in &places {
        let table = place.table;
        let site = |name: &str| format!("https://{name}.{}.invalid/news", Uuid::now_v7().simple());
        // The first of two links, under a Japanese name; it is known from the first moment, and looked at next.
        let first = site("日本語");
        let stored = text_links::first_url(&first).expect("a link");
        assert!(stored.starts_with("https://xn--wgv71a119e."), "{stored}");
        answers(&app, &stored, "ひとつめ").await;
        let written = place.put(&app, &nora, None, &format!("見て {first} と {}", site("two"))).await;
        let id = written["id"].as_str().map_or_else(|| nora.id.to_string(), str::to_owned);
        let read = async || {
            let profile = json!({ "userId": nora.id });
            match table {
                "users" => done(&app, &nora, "identity.v1.ProfileService/GetProfile", profile).await["profile"].clone(),
                // Nothing but the text changes: an answer to a change is read.
                _ => place.put(&app, &nora, Some(&id), &format!("もういちど {first}")).await,
            }
        };
        let shown = read().await["linkPreview"].clone();
        assert_eq!(shown["state"], "LINK_PREVIEW_STATE_PENDING", "{table}: {shown}");
        assert!(shown["siteName"].as_str().unwrap().starts_with("日本語."), "{table}: {shown}");
        let look = || LookUpJob { table: table.to_owned(), id: id.parse().unwrap(), before: Looks::default() };
        text_links::look(core, &previews, look()).await.unwrap();
        let shown = read().await["linkPreview"].clone();
        assert_eq!(
            (&shown["state"], &shown["title"]),
            (&json!("LINK_PREVIEW_STATE_CARD"), &json!("ひとつめ")),
            "{table}"
        );

        // Another link is another lookup; without a link there is no card.
        place.put(&app, &nora, Some(&id), "http://10.0.0.1/router").await;
        text_links::look(core, &previews, look()).await.unwrap();
        let state = |sql: &'static str| {
            let (db, id) = (core.db.clone(), id.clone());
            async move {
                let row = format!("SELECT {sql} FROM {table} WHERE id = $1::uuid");
                sqlx::query_scalar::<_, bool>(sqlx::AssertSqlSafe(row)).bind(id).fetch_one(&db).await.unwrap()
            }
        };
        assert!(state("link_checked_at IS NOT NULL AND link_preview->>'title' IS NULL").await, "{table}: not reached");
        place.put(&app, &nora, Some(&id), "リンクなし").await;
        assert!(state("link_url IS NULL AND link_preview IS NULL AND link_checked_at IS NULL").await, "{table}");

        // As it stood before the table had cards.
        let old = site("old");
        answers(&app, &text_links::first_url(&old).unwrap(), "むかし").await;
        let sql = format!("UPDATE {table} SET {} = $2 WHERE id = $1::uuid", place.field);
        sqlx::query(sqlx::AssertSqlSafe(sql)).bind(&id).bind(&old).execute(&core.db).await.unwrap();
        earlier.push((table, id));
    }
    // One walk sees them all.
    text_links::walk(core, &previews).await.unwrap();
    for (table, id) in earlier {
        let sql = format!("SELECT link_preview->>'title' FROM {table} WHERE id = $1::uuid");
        let title: Option<String> =
            sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(id).fetch_one(&core.db).await.unwrap();
        assert_eq!(title.as_deref(), Some("むかし"), "{table}");
    }
}

/// The sweep asks each table every five minutes for the few rows that wait.
#[tokio::test]
async fn every_table_of_texts_finds_what_waits_by_an_index() {
    let (app, _domains) = every_domain().await;
    let tables = app.core.text_tables.all();
    assert_eq!(tables.len(), 8, "{:?}", tables.iter().map(|table| table.table).collect::<Vec<_>>());
    for table in tables {
        let indexed: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM pg_index WHERE indrelid = $1::regclass AND indisvalid
                 AND pg_get_expr(indpred, indrelid) LIKE '%link_url IS NOT NULL%link_checked_at IS NULL%')",
        )
        .bind(table.table)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
        assert!(indexed, "{}", table.table);
    }
    text_links::sweep(&app.core).await.unwrap();
}
