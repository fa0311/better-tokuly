//! The card of the first link in every text people write: the same one, from
//! the same lookup, wherever the text stands.
use serde_json::{Value, json};
use tokuly_core::{
    egress::Policy,
    jobs::{self, EnqueueOptions, JobKind, Kind as _},
    prelude::*,
};
use tokuly_media::{
    Looks,
    link_preview::Previews,
    text_links::{self, LookUp, LookUpJob},
};
use tokuly_proto::media::AssetPurpose;
use tokuly_testkit::{TestApp, TestUser};

use crate::testing::every_domain;

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    let answer = app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await;
    answer.unwrap_or_else(|error| panic!("{procedure}: {}", error.reason))
}

/// One place texts are written at: its table, and how it is written, changed and read.
struct Place {
    table: &'static str,
    /// The column of its ID, and that of the text.
    columns: (&'static str, &'static str),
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
    let handle = || format!("l{}", tokuly_core::ids::random_base62(10).to_lowercase());
    let board = done(
        &app,
        &nora,
        "community.v1.CommunityService/CreateCommunity",
        json!({ "name": "リンク部", "handle": handle(), "category": "COMMUNITY_CATEGORY_CLUB", "visibility": "COMMUNITY_VISIBILITY_PUBLIC" }),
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
    let emma = app.user("emma").await;
    let open = json!({ "boxOpen": true, "audience": "ASKER_AUDIENCE_SIGNED_IN" });
    done(&app, &nora, "ask.v1.QuestionBoxService/UpdateSettings", open).await;
    done(&app, &emma, "ask.v1.QuestionBoxService/AskQuestion", json!({ "user": nora.id, "text": "好きなサイトは？" }))
        .await;
    // The worker that brings a question to its owner does not run here.
    let question: Uuid =
        sqlx::query_scalar("UPDATE ask_questions SET delivered_at = now() WHERE owner_id = $1 RETURNING id")
            .bind(nora.id)
            .fetch_one(&core.db)
            .await
            .unwrap();
    let film = tokuly_media::testing::ready_video(core, nora.id, AssetPurpose::ASSET_PURPOSE_VIDEO).await.unwrap().id;
    let places = [
        Place {
            table: "users",
            columns: ("id", "bio"),
            write: ("identity.v1.AccountService/UpdateProfile", json!({})),
            change: "identity.v1.AccountService/UpdateProfile",
            field: "bio",
            id_field: None,
            thing: "me",
        },
        Place {
            table: "comments",
            columns: ("id", "text"),
            write: ("engagement.v1.CommentService/CreateComment", json!({ "subject": subject })),
            change: "engagement.v1.CommentService/UpdateComment",
            field: "text",
            id_field: Some("commentId"),
            thing: "comment",
        },
        Place {
            table: "plans",
            columns: ("id", "description"),
            write: ("plans.v1.PlanService/CreatePlan", plan),
            change: "plans.v1.PlanService/UpdatePlan",
            field: "description",
            id_field: Some("planId"),
            thing: "plan",
        },
        Place {
            table: "community_threads",
            columns: ("id", "body"),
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
            columns: ("id", "body"),
            write: ("community.v1.CommunityBoardService/CreateReply", json!({ "threadId": thread })),
            change: "community.v1.CommunityBoardService/UpdateReply",
            field: "body",
            id_field: Some("replyId"),
            thing: "reply",
        },
        Place {
            table: "community_events",
            columns: ("id", "description"),
            write: (
                "community.v1.CommunityEventService/CreateEvent",
                json!({ "communityId": board, "title": "オフ会", "startsAt": (now() + chrono::Duration::days(3)).to_rfc3339(), "place": { "name": "カフェ" } }),
            ),
            change: "community.v1.CommunityEventService/UpdateEvent",
            field: "description",
            id_field: Some("eventId"),
            thing: "event",
        },
        Place {
            table: "communities",
            columns: ("id", "description"),
            write: (
                "community.v1.CommunityService/CreateCommunity",
                json!({ "name": "しらせ部", "handle": handle(), "category": "COMMUNITY_CATEGORY_CLUB", "visibility": "COMMUNITY_VISIBILITY_PUBLIC" }),
            ),
            change: "community.v1.CommunityService/UpdateCommunity",
            field: "description",
            id_field: Some("communityId"),
            thing: "community",
        },
        Place {
            table: "date_polls",
            columns: ("id", "description"),
            write: (
                "plans.v1.PollService/CreatePoll",
                json!({ "title": "いつにする？", "slots": [{ "startAt": (now() + chrono::Duration::days(3)).to_rfc3339() }] }),
            ),
            change: "plans.v1.PollService/UpdatePoll",
            field: "description",
            id_field: Some("pollId"),
            thing: "poll",
        },
        Place {
            table: "ask_questions",
            columns: ("id", "answer_text"),
            write: ("ask.v1.QuestionBoxService/AnswerQuestion", json!({ "questionId": question })),
            change: "ask.v1.QuestionBoxService/UpdateAnswer",
            field: "text",
            id_field: Some("questionId"),
            thing: "question",
        },
        Place {
            table: "profile_extras",
            columns: ("user_id", "long_bio"),
            write: ("identity.v1.AccountService/UpdateProfileExtras", json!({})),
            change: "identity.v1.AccountService/UpdateProfileExtras",
            field: "longBio",
            id_field: None,
            thing: "extras",
        },
        Place {
            table: "channels",
            columns: ("id", "description"),
            write: ("video.v1.ChannelService/CreateChannel", json!({ "name": "ノラ", "handle": handle() })),
            change: "video.v1.ChannelService/UpdateChannel",
            field: "description",
            id_field: Some("channelId"),
            thing: "channel",
        },
        Place {
            table: "videos",
            columns: ("id", "description"),
            write: ("video.v1.VideoService/CreateVideo", json!({ "assetId": film, "title": "動画" })),
            change: "video.v1.VideoService/UpdateVideo",
            field: "description",
            id_field: Some("videoId"),
            thing: "video",
        },
        Place {
            table: "live_streams",
            columns: ("id", "description"),
            write: ("live.v1.LiveStreamService/CreateStream", json!({ "title": "配信" })),
            change: "live.v1.LiveStreamService/UpdateStream",
            field: "description",
            id_field: Some("streamId"),
            thing: "stream",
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
        let id = [&written, &written["summary"]].into_iter().find_map(|thing| thing["id"].as_str());
        let id = id.map_or_else(|| nora.id.to_string(), str::to_owned);
        let read = async || {
            let profile = json!({ "userId": nora.id });
            match table {
                "users" => done(&app, &nora, "identity.v1.ProfileService/GetProfile", profile).await["profile"].clone(),
                // Nothing but the text changes: an answer to a change is read.
                _ => place.put(&app, &nora, Some(&id), &format!("もういちど {first}")).await,
            }
        };
        // An answer is the part of its question that has the card.
        let card = async || {
            let thing = read().await;
            thing.get("answer").unwrap_or(&thing)["linkPreview"].clone()
        };
        let shown = card().await;
        assert_eq!(shown["state"], "LINK_PREVIEW_STATE_PENDING", "{table}: {shown}");
        assert!(shown["siteName"].as_str().unwrap().starts_with("日本語."), "{table}: {shown}");
        let look = || LookUpJob { table: table.to_owned(), id: id.parse().unwrap(), before: Looks::default() };
        text_links::look(core, &previews, look()).await.unwrap();
        let shown = card().await;
        assert_eq!(
            (&shown["state"], &shown["title"]),
            (&json!("LINK_PREVIEW_STATE_CARD"), &json!("ひとつめ")),
            "{table}"
        );

        // Another link is another lookup; without a link there is no card.
        place.put(&app, &nora, Some(&id), "http://10.0.0.1/router").await;
        text_links::look(core, &previews, look()).await.unwrap();
        let (key, text) = place.columns;
        let state = |sql: &'static str| {
            let (db, id) = (core.db.clone(), id.clone());
            async move {
                let row = format!("SELECT {sql} FROM {table} WHERE {key} = $1::uuid");
                sqlx::query_scalar::<_, bool>(sqlx::AssertSqlSafe(row)).bind(id).fetch_one(&db).await.unwrap()
            }
        };
        assert!(state("link_checked_at IS NOT NULL AND link_preview->>'title' IS NULL").await, "{table}: not reached");
        place.put(&app, &nora, Some(&id), "リンクなし").await;
        assert!(state("link_url IS NULL AND link_preview IS NULL AND link_checked_at IS NULL").await, "{table}");

        // As it stood before the table had cards.
        let old = site("old");
        answers(&app, &text_links::first_url(&old).unwrap(), "むかし").await;
        let sql = format!("UPDATE {table} SET {text} = $2 WHERE {key} = $1::uuid");
        sqlx::query(sqlx::AssertSqlSafe(sql)).bind(&id).bind(&old).execute(&core.db).await.unwrap();
        earlier.push((table, key, id));
    }
    // One walk sees them all.
    text_links::walk(core, &previews).await.unwrap();
    for (table, key, id) in earlier {
        let sql = format!("SELECT link_preview->>'title' FROM {table} WHERE {key} = $1::uuid");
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
    assert_eq!(tables.len(), 15, "{:?}", tables.iter().map(|table| table.table).collect::<Vec<_>>());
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

/// Migrations 0642 and 0731: what waited for a look when the server was upgraded has it afterwards. A later look at a
/// site that could not be asked is known by its job alone: its text has the plain card by then.
#[tokio::test]
async fn looks_that_waited_before_the_upgrade_go_on() {
    let (app, _domains) = every_domain().await;
    let core = &app.core;
    let previews = Previews::new(Policy::default(), core.cfg.public_url()).unwrap();
    let (nora, emma) = (app.user("nora").await, app.user("emma").await);
    for (from, to) in [(&nora, &emma), (&emma, &nora)] {
        done(&app, from, "social.v1.FriendService/SendFriendRequest", json!({ "userId": to.id })).await;
    }
    let group = json!({ "name": "リンク", "memberIds": [emma.id] });
    let group = done(&app, &nora, "chat.v1.ConversationService/CreateGroup", group).await;
    let chat = group["conversation"]["id"].clone();
    let rules = done(&app, &emma, "notes.v1.NoteService/GetNoteRules", json!({})).await;
    done(&app, &emma, "notes.v1.NoteService/AgreeToNoteRules", json!({ "version": rules["version"] })).await;
    let mut waiting = Vec::new();
    for (table, kind, field) in
        [("chat_messages", "chat.link_preview", "message_id"), ("notes", "notes.link_preview", "note_id")]
    {
        for looks in [0, 1] {
            let url = format!("https://{}.invalid/news", Uuid::now_v7().simple());
            let id = if table == "notes" {
                let note = json!({ "text": url, "visibility": "VISIBILITY_PRIVATE" });
                done(&app, &emma, "notes.v1.NoteService/CreateNote", note).await["note"]["id"].clone()
            } else {
                let message = json!({ "conversationId": chat, "clientId": Uuid::now_v7(), "text": url });
                done(&app, &nora, "chat.v1.MessageService/SendMessage", message).await["message"]["id"].clone()
            };
            let id: Uuid = id.as_str().expect("an ID").parse().unwrap();
            if looks > 0 {
                let plain = format!("UPDATE {table} SET link_preview = $2, link_checked_at = now() WHERE id = $1");
                sqlx::query(sqlx::AssertSqlSafe(plain))
                    .bind(id)
                    .bind(json!({ "url": url, "siteName": "x.invalid" }))
                    .execute(&core.db)
                    .await
                    .unwrap();
            }
            // As the release before left it.
            sqlx::query("DELETE FROM graphile_worker._private_jobs WHERE key = $1")
                .bind(format!("media.text_link:{table}:{id}"))
                .execute(&core.db)
                .await
                .unwrap();
            sqlx::query("SELECT enqueue_jobs($1, ARRAY[$2::jsonb], ARRAY[$3], now() + interval '30 minutes', 3)")
                .bind(kind)
                .bind(json!({ field: id, "looks": looks, "waits": 0 }))
                .bind(format!("{kind}:{id}"))
                .execute(&core.db)
                .await
                .unwrap();
            answers(&app, &url, "あとで").await;
            waiting.push((table, id));
        }
    }
    for migration in [
        include_str!("../../../migrations/0642_chat_link_set_at.sql"),
        include_str!("../../../migrations/0731_notes_link_checked.sql"),
    ] {
        // The columns above it are there already.
        let jobs = migration.find("INSERT INTO graphile_worker").expect("what it does with the jobs");
        sqlx::raw_sql(&migration[jobs..]).execute(&core.db).await.unwrap();
    }
    for &(table, id) in &waiting {
        let (kind, payload, in_time): (String, Value, bool) = sqlx::query_as(
            "SELECT t.identifier, j.payload::jsonb, j.run_at > now() + interval '20 minutes'
             FROM graphile_worker._private_jobs j JOIN graphile_worker._private_tasks t ON t.id = j.task_id WHERE j.key = $1",
        )
        .bind(format!("media.text_link:{table}:{id}"))
        .fetch_one(&core.db)
        .await
        .unwrap();
        assert_eq!((kind.as_str(), in_time), ("media.text_link", true), "{table}");
        text_links::look(core, &previews, serde_json::from_value(payload).unwrap()).await.unwrap();
        let sql = format!("SELECT link_preview->>'title' FROM {table} WHERE id = $1");
        let title: Option<String> =
            sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(id).fetch_one(&core.db).await.unwrap();
        assert_eq!(title.as_deref(), Some("あとで"), "{table}");
    }

    // The release before runs until it is swapped: a later look that it was at during the migrations, or queued after
    // them, is done all the same.
    let (of_chat, of_notes) = (JobKind::worker("chat.link_preview"), JobKind::worker("notes.link_preview"));
    for kind in [of_chat, of_notes, LookUp::KIND] {
        core.jobs.start_kind(kind, &core.shutdown);
    }
    let left = async |kind: JobKind, field: &str, id: Uuid, looks: u8| {
        sqlx::query("SELECT enqueue_jobs($1, ARRAY[$2::jsonb], ARRAY[$3], NULL, 3)")
            .bind(kind.name())
            .bind(json!({ field: id, "looks": looks, "waits": 0 }))
            .bind(format!("{}:{id}", kind.name()))
            .execute(&core.db)
            .await
            .unwrap();
    };
    let eventually = async |sql: String, id: String| {
        for _ in 0..200 {
            let row = sqlx::query_scalar::<_, bool>(sqlx::AssertSqlSafe(sql.clone())).bind(&id);
            if row.fetch_one(&core.db).await.unwrap() {
                return;
            }
            tokio::time::sleep(std::time::Duration::from_millis(50)).await;
        }
        panic!("never true: {sql}");
    };
    for (table, id) in waiting {
        let (kind, field) = match table {
            "notes" => (of_notes, "note_id"),
            _ => (of_chat, "message_id"),
        };
        let plain = format!("UPDATE {table} SET link_preview = '{{}}' WHERE id = $1");
        sqlx::query(sqlx::AssertSqlSafe(plain)).bind(id).execute(&core.db).await.unwrap();
        left(kind, field, id, 1).await;
        let looked =
            format!("SELECT link_preview->>'title' IS NOT DISTINCT FROM 'あとで' FROM {table} WHERE id = $1::uuid");
        eventually(looked, id.to_string()).await;

        // A first look of that release takes no later look's place.
        let later = LookUpJob { table: table.to_owned(), id, before: Looks { looks: 1, waits: 0 } };
        let mut tx = core.db.begin().await.unwrap();
        let in_time = EnqueueOptions { run_at: Some(now() + chrono::Duration::minutes(30)) };
        jobs::enqueue(&mut tx, LookUp, &later, in_time).await.unwrap();
        tx.commit().await.unwrap();
        left(kind, field, id, 0).await;
        let done = "SELECT NOT EXISTS (SELECT 1 FROM graphile_worker._private_jobs WHERE key = $1)";
        eventually(done.to_owned(), format!("{}:{id}", kind.name())).await;
        let waits = "SELECT EXISTS (SELECT 1 FROM graphile_worker._private_jobs
                     WHERE key = $1 AND payload->>'looks' = '1' AND run_at > now() + interval '20 minutes')";
        let key = format!("{}:{table}:{id}", LookUp::KIND.name());
        let waits: bool = sqlx::query_scalar(waits).bind(key).fetch_one(&core.db).await.unwrap();
        assert!(waits, "{table}");
    }
}
