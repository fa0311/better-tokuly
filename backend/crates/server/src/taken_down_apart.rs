//! Something that hangs on content is taken down by itself, and the content too, with the whole server behind them: the
//! moderators' own decisions and the answers to the appeals, for every kind of content that comes back and has comments.
use serde_json::{Value, json};
use tokuly_proto::{common::SubjectType, media::AssetPurpose};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::{app::Domains, testing::every_domain_with};

/// Held by a test that brings the database to what a version before left: the migration carries over what every test has.
static CARRYING_OVER: tokio::sync::RwLock<()> = tokio::sync::RwLock::const_new(());

const COMMENT: SubjectType = SubjectType::SUBJECT_TYPE_COMMENT;

async fn ask(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Result<Value, String> {
    app.call::<_, Value>(&format!("tokuly.{procedure}"), Some(user), &request).await.map_err(|error| error.reason)
}

async fn done(app: &TestApp, user: &TestUser, procedure: &str, request: Value) -> Value {
    ask(app, user, procedure, request).await.unwrap_or_else(|reason| panic!("{procedure}: {reason}"))
}

fn at(answer: &Value, path: &str) -> String {
    answer.pointer(path).and_then(Value::as_str).unwrap_or_else(|| panic!("{path}: {answer}")).to_owned()
}

struct Scene {
    app: TestApp,
    domains: Domains,
    owner: TestUser,
    author: TestUser,
    reader: TestUser,
    moderator: TestUser,
    second: TestUser,
    channel: String,
    /// What was taken down here.
    taken: Vec<String>,
    heard: Vec<Uuid>,
}

impl Scene {
    async fn new() -> Self {
        let (app, domains) = every_domain_with(|cfg| cfg.engagement.comments_per_minute = 1000).await;
        let owner = app.user("owner").await;
        let handle = format!("v{}", tokuly_core::ids::random_base62(10).to_lowercase());
        let request = json!({ "handle": handle, "name": "チャンネル" });
        let channel = done(&app, &owner, "video.v1.ChannelService/CreateChannel", request).await;
        Self {
            channel: at(&channel, "/channel/summary/id"),
            author: app.user("author").await,
            reader: app.user("reader").await,
            moderator: app.user_with_roles("moderator", &["moderator"]).await,
            second: app.user_with_roles("second", &["moderator"]).await,
            taken: Vec::new(),
            heard: Vec::new(),
            owner,
            app,
            domains,
        }
    }

    async fn upload(&self, purpose: AssetPurpose) -> String {
        tokuly_media::testing::ready_video(&self.app.core, self.owner.id, purpose).await.unwrap().id.to_string()
    }

    /// Something of the owner's that everybody may see and comment.
    async fn content(&self, kind: SubjectType) -> String {
        let (app, owner, public) = (&self.app, &self.owner, "VISIBILITY_PUBLIC");
        match kind {
            SubjectType::SUBJECT_TYPE_VIDEO => {
                let upload = self.upload(AssetPurpose::ASSET_PURPOSE_VIDEO).await;
                let request =
                    json!({ "channelId": self.channel, "title": "動画", "visibility": public, "assetId": upload });
                let made = done(app, owner, "video.v1.VideoService/CreateVideo", request).await;
                let id = at(&made, "/video/summary/id");
                done(app, owner, "video.v1.VideoService/PublishVideo", json!({ "videoId": id })).await;
                self.uuid_of("videos", &id).await
            }
            SubjectType::SUBJECT_TYPE_SHORT => {
                let upload = self.upload(AssetPurpose::ASSET_PURPOSE_SHORT).await;
                let request = json!({ "channelId": self.channel, "visibility": public, "assetId": upload });
                let made = done(app, owner, "shorts.v1.ShortService/CreateShort", request).await;
                self.uuid_of("shorts", &at(&made, "/short/id")).await
            }
            other => panic!("{other:?} is no content with comments that comes back"),
        }
    }

    async fn uuid_of(&self, table: &str, id: &str) -> String {
        let sql = format!("SELECT id FROM {table} WHERE id::text = $1 OR to_jsonb({table}) ->> 'short_id' = $1");
        let id: Uuid =
            sqlx::query_scalar(sqlx::AssertSqlSafe(sql)).bind(id).fetch_one(&self.app.core.db).await.unwrap();
        id.to_string()
    }

    async fn comment(&self, on: (SubjectType, &str), text: &str) -> String {
        let request = json!({ "subject": { "type": on.0 as i32, "id": on.1 }, "text": text });
        at(&done(&self.app, &self.author, "engagement.v1.CommentService/CreateComment", request).await, "/comment/id")
    }

    async fn reply(&self, to: &str, text: &str) -> String {
        let request = json!({ "parentId": to, "text": text });
        at(&done(&self.app, &self.author, "engagement.v1.CommentService/CreateComment", request).await, "/comment/id")
    }

    /// Hands what was decided to the domains that take content down and give it back.
    async fn hear(&mut self) {
        for event in self.app.events("admin.content.").await {
            // (The tests share the outbox. A removal of another's could be heard after that was given back.)
            let taken_here = self.taken.contains(&at(&event.data, "/subject_id"));
            if !taken_here || self.heard.contains(&event.id) {
                continue;
            }
            self.heard.push(event.id);
            self.domains.video.handle_event(event.clone()).await.unwrap();
            self.domains.shorts.handle_event(event.clone()).await.unwrap();
            self.domains.engagement.handle_event(event.clone()).await.unwrap();
            self.domains.feed.handle_event(event.clone()).await.unwrap();
            self.domains.community.handle_event(event.clone()).await.unwrap();
            self.domains.geo.handle_event(&event).await.unwrap();
            self.domains.media.on_hold_event(event).await.unwrap();
        }
    }

    /// Takes it down as a moderator does, reported or not; returns the decision.
    async fn take_down(&mut self, kind: SubjectType, id: &str, reported: bool) -> String {
        if reported {
            self.report(kind, id).await;
        }
        let request = json!({ "subject": { "type": kind as i32, "id": id }, "reason": "いやがらせ" });
        let taken = done(&self.app, &self.moderator, "admin.v1.ModerationService/TakedownContent", request).await;
        self.taken.push(id.to_owned());
        self.hear().await;
        at(&taken, "/action/id")
    }

    async fn report(&self, kind: SubjectType, id: &str) {
        let report = json!({ "subject": { "type": kind as i32, "id": id }, "category": "REPORT_CATEGORY_HARASSMENT" });
        done(&self.app, &self.reader, "engagement.v1.ReportService/CreateReport", report).await;
        for event in self.app.events_by("engagement.report.created", self.reader.id).await {
            self.domains.admin.handle_event(event).await.unwrap();
        }
    }

    /// Whom it was about appeals, and is right. What a moderator reads before that is what they are told: what it
    /// comes to for the content, and what it waits for.
    async fn give_back(&mut self, whose: &TestUser, decision: &str) -> (String, String) {
        let request = json!({ "decisionId": decision, "text": "これはちがうよ" });
        done(&self.app, whose, "admin.v1.DecisionService/AppealDecision", request).await;
        let appeal: Uuid = sqlx::query_scalar("SELECT id FROM moderation_appeals WHERE action_id = $1::uuid")
            .bind(decision)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap();
        let before = json!({ "appealId": appeal });
        let before = done(&self.app, &self.second, "admin.v1.AppealService/GetAppeal", before).await;
        let request = json!({ "appealId": appeal, "outcome": "APPEAL_OUTCOME_REVERSED", "answer": "まちがいだったよ" });
        done(&self.app, &self.second, "admin.v1.AppealService/AnswerAppeal", request).await;
        self.hear().await;
        let told = self.comes_to(whose, decision).await;
        assert_eq!(came_to(&before["appeal"]), told);
        told
    }

    /// What the page of the decision says by now.
    async fn comes_to(&self, whose: &TestUser, decision: &str) -> (String, String) {
        let request = json!({ "decisionId": decision });
        let seen = done(&self.app, whose, "admin.v1.DecisionService/GetMyDecision", request).await;
        came_to(&seen["decision"]["appeal"])
    }

    /// What the newest answer to an appeal of theirs says.
    async fn told_of_the_answer(&self, whose: &TestUser) -> String {
        let mut told = self.app.events("notify.requested").await;
        told.retain(|event| {
            event.data["user_id"] == whose.id.to_string() && event.data["kind"] == "system.appeal_answered"
        });
        at(&told.pop().expect("they are told").data, "/body/en")
    }

    async fn is_shown(&self, upload: Uuid) -> bool {
        sqlx::query_scalar("SELECT held_at IS NULL FROM media_assets WHERE id = $1")
            .bind(upload)
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }

    /// What a reader finds under the content: the texts of the comments and of the replies to them, and the number
    /// beside them. `None` when there is no such content.
    async fn under(&self, on: (SubjectType, &str)) -> Option<(Vec<String>, i64)> {
        let (app, reader) = (&self.app, &self.reader);
        let subject = json!({ "subject": { "type": on.0 as i32, "id": on.1 } });
        let listed = ask(app, reader, "engagement.v1.CommentService/ListComments", subject.clone()).await.ok()?;
        let mut texts = Vec::new();
        for comment in listed["comments"].as_array().into_iter().flatten() {
            texts.push(at(comment, "/text"));
            let of = json!({ "commentId": comment["id"] });
            let replies = done(app, reader, "engagement.v1.CommentService/ListReplies", of).await;
            texts.extend(replies["replies"].as_array().into_iter().flatten().map(|reply| at(reply, "/text")));
        }
        texts.sort();
        let count: i64 = sqlx::query_scalar(
            "SELECT comment_count FROM (SELECT id, comment_count FROM videos UNION ALL SELECT id, comment_count FROM shorts) c
             WHERE id = $1::uuid",
        )
        .bind(on.1)
        .fetch_one(&app.core.db)
        .await
        .unwrap();
        Some((texts, count))
    }
}

fn came_to(appeal: &Value) -> (String, String) {
    let named = |name: &str| appeal[name].as_str().unwrap_or_default().to_owned();
    (named("contentReturn"), named("contentStandsOn"))
}

fn shown_again() -> (String, String) {
    ("CONTENT_RETURN_SHOWN_AGAIN".to_owned(), String::new())
}

fn never() -> (String, String) {
    ("CONTENT_RETURN_NEVER".to_owned(), String::new())
}

fn waits_for(kind: SubjectType) -> (String, String) {
    ("CONTENT_RETURN_WAITS".to_owned(), format!("{kind:?}"))
}

fn found(texts: &[&str]) -> Option<(Vec<String>, i64)> {
    let mut texts: Vec<String> = texts.iter().map(|text| (*text).to_owned()).collect();
    texts.sort();
    let count = texts.len() as i64;
    Some((texts, count))
}

/// Taken down by itself before the content or while that is down, given back before it or after.
#[tokio::test]
async fn what_is_taken_down_by_itself_is_no_part_of_what_the_content_brings_back() {
    let _others = CARRYING_OVER.read().await;
    for kind in [SubjectType::SUBJECT_TYPE_VIDEO, SubjectType::SUBJECT_TYPE_SHORT] {
        // (Nobody writes this many comments a minute.)
        let mut scene = Scene::new().await;
        let (owner, author) = (scene.owner.clone(), scene.author.clone());
        for (of_a_reply, itself_first, content_first) in
            [(false, true, true), (false, false, true), (false, false, false), (true, false, true), (true, true, false)]
        {
            let case =
                format!("{kind:?}, a reply: {of_a_reply}, down first: {itself_first}, back last: {content_first}");
            let id = scene.content(kind).await;
            let on = (kind, id.as_str());
            let top = scene.comment(on, "ひどいこと").await;
            let reply = scene.reply(&top, "その返信").await;
            scene.comment(on, "ふつうのこと").await;
            let all = found(&["ひどいこと", "その返信", "ふつうのこと"]);
            assert_eq!(scene.under(on).await, all, "{case}");
            let (bad, left) = if of_a_reply {
                (&reply, found(&["ひどいこと", "ふつうのこと"]))
            } else {
                (&top, found(&["ふつうのこと"]))
            };
            // It was reported while everybody saw it, so whose it is is known when it is down with the content.
            scene.report(COMMENT, bad).await;

            let (of_it, of_content);
            if itself_first {
                of_it = scene.take_down(COMMENT, bad, false).await;
                assert_eq!(scene.under(on).await, left, "{case}");
                of_content = scene.take_down(kind, &id, false).await;
            } else {
                of_content = scene.take_down(kind, &id, false).await;
                of_it = scene.take_down(COMMENT, bad, false).await;
            }
            assert_eq!(scene.under(on).await, None, "{case}");
            if content_first {
                assert_eq!(scene.give_back(&owner, &of_content).await, shown_again(), "{case}");
                assert_eq!(scene.under(on).await, left, "{case}: its own takedown stands");
                assert_eq!(scene.give_back(&author, &of_it).await, shown_again(), "{case}");
            } else {
                assert_eq!(scene.give_back(&author, &of_it).await, waits_for(kind), "{case}");
                let told = scene.told_of_the_answer(&author).await;
                assert!(told.contains("When that comes back, this comes back with it"), "{case}: {told}");
                assert_eq!(scene.under(on).await, None, "{case}");
                let seen = json!({ "commentId": bad });
                let seen = ask(&scene.app, &scene.reader, "engagement.v1.CommentService/GetComment", seen).await;
                assert!(seen.is_err(), "{case}: {seen:?}");
                assert_eq!(scene.give_back(&owner, &of_content).await, shown_again(), "{case}");
                assert_eq!(scene.comes_to(&author, &of_it).await, shown_again(), "{case}");
            }
            assert_eq!(scene.under(on).await, all, "{case}");
        }
    }
}

/// A reply waits for the video, then for the comment it answers when that is taken down by itself meanwhile, and is
/// gone for good with that. A comment waits for the other of two takedowns of the video, too.
#[tokio::test]
async fn what_waits_for_the_content_waits_for_whatever_has_it_and_is_lost_with_that() {
    let _others = CARRYING_OVER.read().await;
    let mut scene = Scene::new().await;
    let (owner, author) = (scene.owner.clone(), scene.author.clone());
    let kind = SubjectType::SUBJECT_TYPE_VIDEO;
    let id = scene.content(kind).await;
    let on = (kind, id.as_str());
    let top = scene.comment(on, "ひどいこと").await;
    let reply = scene.reply(&top, "その返信").await;
    let other = scene.comment(on, "ふつうのこと").await;
    // Whose each is is known when it is gone.
    for (kind, bad) in [(kind, &id), (COMMENT, &top), (COMMENT, &reply), (COMMENT, &other)] {
        scene.report(kind, bad).await;
    }
    let of_content = scene.take_down(kind, &id, false).await;
    let of_reply = scene.take_down(COMMENT, &reply, false).await;
    let of_other = scene.take_down(COMMENT, &other, false).await;
    assert_eq!(scene.give_back(&author, &of_reply).await, waits_for(kind));
    assert_eq!(scene.give_back(&author, &of_other).await, waits_for(kind));

    let again = scene.take_down(kind, &id, false).await;
    let of_top = scene.take_down(COMMENT, &top, false).await;
    assert_eq!(scene.comes_to(&author, &of_reply).await, waits_for(COMMENT));
    let one_of_two = ("CONTENT_RETURN_WAITS".to_owned(), String::new());
    assert_eq!(scene.give_back(&owner, &of_content).await, one_of_two);
    assert_eq!(scene.comes_to(&author, &of_other).await, waits_for(kind));
    assert_eq!(scene.give_back(&owner, &again).await, shown_again());
    assert_eq!(scene.comes_to(&author, &of_other).await, shown_again());
    assert_eq!(scene.comes_to(&author, &of_reply).await, waits_for(COMMENT));
    assert_eq!(scene.under(on).await, found(&["ふつうのこと"]));

    sqlx::query("UPDATE moderation_actions SET created_at = created_at - interval '1 year' WHERE id = $1::uuid")
        .bind(&of_top)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    scene.domains.admin.let_go_of_final_takedowns().await.unwrap();
    scene.hear().await;
    assert_eq!(scene.comes_to(&author, &of_reply).await, never());
    assert_eq!(scene.under(on).await, found(&["ふつうのこと"]));
}

/// Whose it was has no account any more, and what it is on is down: nobody can appeal, and nothing waits.
#[tokio::test]
async fn what_nobody_can_appeal_for_does_not_come_back_with_the_content() {
    let _others = CARRYING_OVER.read().await;
    let mut scene = Scene::new().await;
    let owner = scene.owner.clone();
    let kind = SubjectType::SUBJECT_TYPE_VIDEO;
    let id = scene.content(kind).await;
    let bad = scene.comment((kind, &id), "ひどいこと").await;
    let gone = std::mem::replace(&mut scene.author, scene.app.user("other").await);
    scene.comment((kind, &id), "ふつうのこと").await;
    let of_content = scene.take_down(kind, &id, false).await;
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1")
        .bind(gone.id)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    scene.take_down(COMMENT, &bad, false).await;
    scene.give_back(&owner, &of_content).await;
    assert_eq!(scene.under((kind, &id)).await, found(&["ふつうのこと"]));
    let kept: i64 =
        sqlx::query_scalar("SELECT count(*) FROM content_takedown_rows WHERE data::text LIKE '%' || $1 || '%'")
            .bind(&bad)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    assert_eq!(kept, 0);
}

/// The writer is known all the same: the row that is kept with the content names them. A removal of the same comment
/// while its content is there tells them, and they may appeal.
#[tokio::test]
async fn who_wrote_what_is_taken_down_with_its_content_away_is_told_and_may_appeal() {
    let _others = CARRYING_OVER.read().await;
    let mut scene = Scene::new().await;
    let author = scene.author.clone();
    let kind = SubjectType::SUBJECT_TYPE_VIDEO;
    for content_is_down in [false, true] {
        let id = scene.content(kind).await;
        let bad = scene.comment((kind, &id), "ひどいこと").await;
        if content_is_down {
            scene.take_down(kind, &id, false).await;
        }
        let of_it = scene.take_down(COMMENT, &bad, false).await;
        let told = scene.app.events("notify.requested").await.iter().any(|event| {
            event.data["user_id"] == author.id.to_string()
                && event.data["path"].as_str().is_some_and(|path| path.contains(&of_it))
        });
        let appeal = json!({ "decisionId": of_it, "text": "これはちがうよ" });
        let appeal = ask(&scene.app, &author, "admin.v1.DecisionService/AppealDecision", appeal).await;
        assert_eq!((told, appeal.err()), (true, None), "the content is down: {content_is_down}");
    }
}

/// Once the takedown of the comment is final it is gone, whatever becomes of the content.
#[tokio::test]
async fn what_is_down_for_good_does_not_come_back_with_the_content() {
    let _others = CARRYING_OVER.read().await;
    let mut scene = Scene::new().await;
    let owner = scene.owner.clone();
    let kind = SubjectType::SUBJECT_TYPE_SHORT;
    let id = scene.content(kind).await;
    let bad = scene.comment((kind, &id), "ひどいこと").await;
    scene.report(COMMENT, &bad).await;
    let of_content = scene.take_down(kind, &id, false).await;
    let of_it = scene.take_down(COMMENT, &bad, false).await;
    sqlx::query("UPDATE moderation_actions SET created_at = now() - interval '31 days' WHERE id = $1::uuid")
        .bind(&of_it)
        .execute(&scene.app.core.db)
        .await
        .unwrap();
    scene.domains.admin.let_go_of_final_takedowns().await.unwrap();
    scene.give_back(&owner, &of_content).await;
    assert_eq!(scene.under((kind, &id)).await, found(&[]));
}

/// Migration 1623: decisions of the version before, which had the comment kept with the content.
#[tokio::test]
async fn what_the_version_before_kept_goes_to_the_takedown_it_belongs_to() {
    let _alone = CARRYING_OVER.write().await;
    let mut scene = Scene::new().await;
    let (owner, author) = (scene.owner.clone(), scene.author.clone());
    let kind = SubjectType::SUBJECT_TYPE_VIDEO;
    for nothing_recorded in [true, false] {
        let id = scene.content(kind).await;
        let on = (kind, id.as_str());
        let top = scene.comment(on, "うえ").await;
        let (reply, answer) = (scene.reply(&top, "ひどいこと").await, scene.reply(&top, "ふつうのこと").await);
        let picture =
            tokuly_media::testing::ready_image(&scene.app.core, author.id, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE);
        let picture = picture.await.unwrap().id;
        let other = json!({
            "subject": { "type": kind as i32, "id": id }, "text": "写真", "imageAssetId": picture,
        });
        let other = done(&scene.app, &author, "engagement.v1.CommentService/CreateComment", other).await;
        let other = at(&other, "/comment/id");
        sqlx::query("UPDATE comments SET reply_to_id = $1::uuid WHERE id = $2::uuid")
            .bind(&reply)
            .bind(&answer)
            .execute(&scene.app.core.db)
            .await
            .unwrap();
        let forgiven = scene.comment(on, "ゆるされた").await;
        for bad in [&reply, &other, &forgiven] {
            scene.report(COMMENT, bad).await;
        }
        let elsewhere = scene.content(kind).await;
        scene.comment((kind, &elsewhere), "べつの動画").await;
        let of_content = scene.take_down(kind, &id, false).await;
        let mut theirs = Vec::new();
        for bad in [&reply, &other] {
            theirs.push(scene.take_down(COMMENT, bad, false).await);
        }
        // Taken back by the version before, which then left it with the content.
        let of_forgiven = scene.take_down(COMMENT, &forgiven, false).await;
        scene.give_back(&author, &of_forgiven).await;
        // As it was: all of it with the content, and its own takedown with a copy or with nothing.
        for own in &theirs {
            for sql in [
                "INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
                 SELECT $2::uuid, domain, depth, table_name, row_key, is_link, data FROM content_takedown_rows
                 WHERE action_id = $1::uuid AND NOT is_link",
                "UPDATE media_asset_holders SET taken_down_by = $2::uuid WHERE taken_down_by = $1::uuid AND holder NOT LIKE 'admin:%'",
                "UPDATE media_assets SET taken_down_by = $2::uuid WHERE taken_down_by = $1::uuid",
                "INSERT INTO media_asset_holders (asset_id, holder, open, unnamed, keeps)
                 SELECT asset_id, 'admin:takedown:' || $2, open, unnamed, keeps FROM media_asset_holders
                 WHERE holder = 'admin:takedown:' || $1",
                "DELETE FROM media_asset_holders WHERE holder = 'admin:takedown:' || $1 AND $2 <> ''",
            ] {
                sqlx::query(sql).bind(own).bind(&of_content).execute(&scene.app.core.db).await.unwrap();
            }
            if nothing_recorded {
                let forget = "DELETE FROM content_takedowns WHERE action_id = $1::uuid";
                sqlx::query(forget).bind(own).execute(&scene.app.core.db).await.unwrap();
            }
        }
        let migration = include_str!("../../../migrations/1623_admin_comments_taken_down_apart.sql");
        for _ in 0..2 {
            sqlx::raw_sql(migration).execute(&scene.app.core.db).await.unwrap();
        }

        scene.give_back(&owner, &of_content).await;
        assert_eq!(
            scene.under(on).await,
            found(&["うえ", "ふつうのこと", "ゆるされた"]),
            "nothing recorded: {nothing_recorded}"
        );
        assert_eq!(scene.under((kind, &elsewhere)).await, found(&["べつの動画"]));
        assert!(!scene.is_shown(picture).await);
        for own in &theirs {
            assert_ne!(scene.give_back(&author, own).await, never());
        }
        assert_eq!(scene.under(on).await, found(&["うえ", "ひどいこと", "ふつうのこと", "ゆるされた", "写真"]));
        let names: Option<Uuid> = sqlx::query_scalar("SELECT reply_to_id FROM comments WHERE id = $1::uuid")
            .bind(&answer)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
        assert_eq!(names.map(|id| id.to_string()), Some(reply));
        assert!(scene.is_shown(picture).await);
    }
}

/// Migration 2317: a reply that was passed over because its thread was down, which came back with the thread.
#[tokio::test]
async fn a_reply_the_version_before_passed_over_gets_its_mark() {
    let _alone = CARRYING_OVER.write().await;
    let mut scene = Scene::new().await;
    let (owner, author) = (scene.owner.clone(), scene.author.clone());
    let (threads, replies) = (SubjectType::SUBJECT_TYPE_COMMUNITY_THREAD, SubjectType::SUBJECT_TYPE_COMMUNITY_REPLY);
    let handle = format!("c{}", tokuly_core::ids::random_base62(10).to_lowercase());
    let request =
        json!({ "name": "ひろば", "handle": handle, "category": 1, "visibility": "COMMUNITY_VISIBILITY_PUBLIC" });
    let community = done(&scene.app, &owner, "community.v1.CommunityService/CreateCommunity", request).await;
    let community = at(&community, "/community/id");
    for who in [&author, &scene.reader] {
        let request = json!({ "communityId": community });
        done(&scene.app, who, "community.v1.CommunityService/JoinCommunity", request).await;
    }
    let channel: Uuid =
        sqlx::query_scalar("SELECT id FROM community_channels WHERE community_id = $1::uuid ORDER BY position LIMIT 1")
            .bind(&community)
            .fetch_one(&scene.app.core.db)
            .await
            .unwrap();
    let request = json!({ "channelId": channel, "title": "スレッド", "body": "本文" });
    let thread = done(&scene.app, &owner, "community.v1.CommunityBoardService/CreateThread", request).await;
    let thread = at(&thread, "/thread/id");
    let mut ids = Vec::new();
    for body in ["ひどいこと", "ふつうのこと"] {
        let request = json!({ "threadId": thread, "body": body });
        let reply = done(&scene.app, &author, "community.v1.CommunityBoardService/CreateReply", request).await;
        ids.push(at(&reply, "/reply/id"));
    }
    let found = async |scene: &Scene| {
        let (app, reader) = (&scene.app, &scene.reader);
        let of = json!({ "threadId": thread });
        let listed = done(app, reader, "community.v1.CommunityBoardService/ListReplies", of.clone()).await;
        let seen = done(app, reader, "community.v1.CommunityBoardService/GetThread", of).await;
        let texts: Vec<_> =
            listed["replies"].as_array().into_iter().flatten().map(|reply| at(reply, "/body")).collect();
        (texts, seen["thread"]["replyCount"].as_i64())
    };
    scene.report(replies, &ids[0]).await;
    let of_thread = scene.take_down(threads, &thread, false).await;
    let of_reply = scene.take_down(replies, &ids[0], false).await;
    for sql in [
        "UPDATE community_replies SET deleted_at = NULL WHERE thread_id = $1::uuid",
        "UPDATE community_threads SET reply_count = 2 WHERE id = $1::uuid",
    ] {
        sqlx::query(sql).bind(&thread).execute(&scene.app.core.db).await.unwrap();
    }
    for _ in 0..2 {
        let migration = include_str!("../../../migrations/2317_community_replies_taken_down_apart.sql");
        sqlx::raw_sql(migration).execute(&scene.app.core.db).await.unwrap();
    }

    scene.give_back(&owner, &of_thread).await;
    assert_eq!(found(&scene).await, (vec!["ふつうのこと".to_owned()], Some(1)));
    scene.give_back(&author, &of_reply).await;
    assert_eq!(found(&scene).await, (vec!["ひどいこと".to_owned(), "ふつうのこと".to_owned()], Some(2)));
}
