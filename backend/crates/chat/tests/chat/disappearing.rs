//! Disappearing messages: who turns them on, what a message's time does to
//! every read of it, and what the job takes away.
use crate::common;

use common::*;
use tokuly_core::events::Event;
use tokuly_proto::{
    chat::{chat_event::Event as Push, *},
    common::SubjectType,
    identity::Audience,
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

const HOUR: i32 = 3600;
const DAY: i32 = 86_400;

fn set(conversation_id: &str, after_seconds: i32) -> SetDisappearingRequest {
    SetDisappearingRequest { conversation_id: conversation_id.to_owned(), after_seconds, ..Default::default() }
}

impl Ctx {
    async fn disappear_after(&self, user: &TestUser, conversation_id: &str, seconds: i32) -> Conversation {
        self.call::<_, SetDisappearingResponse>("Conversation", "SetDisappearing", user, &set(conversation_id, seconds))
            .await
            .expect("set disappearing")
            .conversation
            .as_option()
            .expect("conversation")
            .clone()
    }

    async fn disappear_reason(&self, user: &TestUser, conversation_id: &str, seconds: i32) -> String {
        self.reason("Conversation", "SetDisappearing", user, &set(conversation_id, seconds)).await
    }

    /// Lets the time of these messages be over (the clock moves for them alone).
    async fn time_passes(&self, message_ids: &[&str]) {
        let ids: Vec<Uuid> = message_ids.iter().map(|id| id.parse().unwrap()).collect();
        let changed = sqlx::query(
            "UPDATE chat_messages SET expires_at = now() - interval '1 second' WHERE id = ANY($1) AND expires_at IS NOT NULL",
        )
        .bind(&ids)
        .execute(&self.app.core.db)
        .await
        .unwrap();
        assert_eq!(changed.rows_affected() as usize, ids.len(), "every one of them has a time");
    }

    /// The minutes a report may still take are over too.
    async fn grace_passes(&self, message_ids: &[&str]) {
        let ids: Vec<Uuid> = message_ids.iter().map(|id| id.parse().unwrap()).collect();
        sqlx::query(
            "UPDATE chat_messages SET expires_at = now() - interval '11 minutes', expired_at = now() - interval '11 minutes'
             WHERE id = ANY($1) AND expired_at IS NOT NULL",
        )
        .bind(&ids)
        .execute(&self.app.core.db)
        .await
        .unwrap();
    }

    async fn history(&self, viewer: &TestUser, conversation_id: &str) -> Vec<Message> {
        let request = ListMessagesRequest { conversation_id: conversation_id.to_owned(), ..Default::default() };
        self.call::<_, ListMessagesResponse>("Message", "ListMessages", viewer, &request).await.unwrap().messages
    }

    async fn texts(&self, viewer: &TestUser, conversation_id: &str) -> Vec<String> {
        let messages = self.history(viewer, conversation_id).await;
        messages.into_iter().map(|message| message.text).filter(|text| !text.is_empty()).collect()
    }

    /// The unread messages of `viewer` there, as both ways to ask say.
    async fn unread_there(&self, viewer: &TestUser, conversation_id: &str) -> (i32, i32) {
        let request = GetUnreadCountsRequest::default();
        let counts: GetUnreadCountsResponse =
            self.call("Conversation", "GetUnreadCounts", viewer, &request).await.unwrap();
        let state = counts.states.iter().find(|state| state.conversation_id == conversation_id);
        let state = state.map(|state| (state.unread_count, state.unread_mention_count)).unwrap_or_default();
        let seen = self.conversation(viewer, conversation_id).await;
        let viewer = seen.conversation.viewer.as_option().unwrap();
        assert_eq!(state, (viewer.unread_count, viewer.unread_mention_count), "the list and the badge agree");
        state
    }

    async fn rows(&self, sql: &'static str, id: &str) -> i64 {
        sqlx::query_scalar(sql).bind(id.parse::<Uuid>().unwrap()).fetch_one(&self.app.core.db).await.unwrap()
    }

    async fn stored(&self, message_id: &str) -> bool {
        self.rows("SELECT count(*) FROM chat_messages WHERE id = $1", message_id).await > 0
    }

    async fn aged(&self, user: &TestUser, years: Option<u32>) {
        let birthdate = years.map(|years| chrono::Utc::now().date_naive() - chrono::Months::new(12 * years + 3));
        sqlx::query("UPDATE users SET birthdate = $2 WHERE id = $1")
            .bind(user.id)
            .bind(birthdate)
            .execute(&self.app.core.db)
            .await
            .unwrap();
    }

    async fn joined(&self, conversation_id: &str, user: &TestUser) {
        let data = serde_json::json!({ "conversation_id": conversation_id, "user_id": user.id, "added_by": null });
        let event = Event {
            id: Uuid::now_v7(),
            topic: "chat.member.joined".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data,
        };
        self.chat.handle_event(&event).await.unwrap();
    }
}

fn setting_lines(messages: &[Message]) -> Vec<(String, i32)> {
    messages
        .iter()
        .filter(|message| message.system.r#type == SystemEventType::SYSTEM_EVENT_TYPE_DISAPPEARING_CHANGED)
        .map(|message| (message.system.actor.id.clone(), message.system.disappear_after_seconds))
        .collect()
}

#[tokio::test]
async fn either_of_two_people_sets_the_time_and_each_message_keeps_its_own() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let before = ctx.text(&taro, &direct.id, "前から").await;

    let mut events = ctx.listen(&hanako).await;
    assert_eq!(ctx.disappear_after(&taro, &direct.id, DAY).await.disappear_after_seconds, DAY);
    assert!(ctx.events(&mut events).await.iter().any(
        |event| matches!(event, Push::ConversationUpdated(updated) if updated.conversation.disappear_after_seconds == DAY)
    ));
    let day = ctx.text(&taro, &direct.id, "一日").await;
    ctx.disappear_after(&hanako, &direct.id, HOUR).await;
    // The same again is no change and adds no line.
    ctx.disappear_after(&taro, &direct.id, HOUR).await;
    let hour = ctx.text(&hanako, &direct.id, "一時間").await;
    ctx.disappear_after(&hanako, &direct.id, 0).await;
    let stays = ctx.text(&hanako, &direct.id, "ずっと").await;

    let life = |message: &Message| {
        message.expires_at.as_option().map(|at| at.seconds - message.created_at.as_option().unwrap().seconds)
    };
    assert_eq!(life(&before), None, "what was sent before stays");
    assert_eq!(life(&ctx.message(&hanako, &day.id).await), Some(i64::from(DAY)), "a later change does not reach back");
    assert_eq!(life(&hour), Some(i64::from(HOUR)));
    assert_eq!(life(&stays), None);
    let (t, h) = (taro.id.to_string(), hanako.id.to_string());
    let messages = ctx.history(&taro, &direct.id).await;
    assert_eq!(setting_lines(&messages), vec![(t, DAY), (h.clone(), HOUR), (h, 0)]);
    assert!(messages.iter().filter(|message| message.system.is_set()).all(|message| message.expires_at.is_unset()));
    assert_eq!(ctx.disappear_reason(&taro, &direct.id, 60).await, "DISAPPEARING_TIME_INVALID");
}

#[tokio::test]
async fn in_a_group_the_managers_set_it_and_not_to_an_hour() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 2).await;
    assert_eq!(ctx.disappear_reason(&members[0], &group.id, DAY).await, "NOT_ALLOWED");
    assert_eq!(ctx.disappear_reason(&owner, &group.id, HOUR).await, "DISAPPEARING_TIME_INVALID");
    let outsider = ctx.app.user("outsider").await;
    assert_eq!(ctx.disappear_reason(&outsider, &group.id, DAY).await, "CONVERSATION_NOT_FOUND");
    assert_eq!(ctx.disappear_after(&owner, &group.id, 7 * DAY).await.disappear_after_seconds, 7 * DAY);
}

#[tokio::test]
async fn an_adult_cannot_turn_it_on_with_a_minor_and_the_refusal_says_nothing() {
    let ctx = start().await;
    let (adult, minor) = ctx.friends("adult", "minor").await;
    let direct = ctx.direct(&adult, &minor).await;
    ctx.aged(&minor, Some(15)).await;
    assert_eq!(ctx.disappear_reason(&adult, &direct.id, DAY).await, "DISAPPEARING_NOT_ALLOWED");
    // Without a birthdate they are protected like a minor.
    ctx.aged(&minor, None).await;
    assert_eq!(ctx.disappear_reason(&adult, &direct.id, DAY).await, "DISAPPEARING_NOT_ALLOWED");
    // The minor may, and the adult may turn it off but not back on.
    ctx.aged(&minor, Some(15)).await;
    ctx.disappear_after(&minor, &direct.id, DAY).await;
    ctx.disappear_after(&adult, &direct.id, 0).await;
    assert_eq!(ctx.disappear_reason(&adult, &direct.id, DAY).await, "DISAPPEARING_NOT_ALLOWED");

    // An adult who wants nobody to do it reads the same to whoever tries.
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    ctx.set_privacy(&hanako, |privacy| {
        privacy.disappearing_messages_from = Some(Audience::AUDIENCE_NOBODY.into());
    })
    .await;
    assert_eq!(ctx.disappear_reason(&taro, &direct.id, DAY).await, "DISAPPEARING_NOT_ALLOWED");
    ctx.disappear_after(&hanako, &direct.id, DAY).await;

    // One minor in a group is enough.
    let (group, owner, members) = ctx.group_of("部活", 2).await;
    ctx.aged(&members[1], Some(16)).await;
    assert_eq!(ctx.disappear_reason(&owner, &group.id, DAY).await, "DISAPPEARING_NOT_ALLOWED");
}

#[tokio::test]
async fn it_goes_off_when_somebody_joins_with_whom_it_could_not_be_turned_on() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("部活", 1).await;
    ctx.disappear_after(&owner, &group.id, DAY).await;
    let (adult, minor) = (ctx.app.user("adult").await, ctx.app.user("minor").await);
    for user in [&adult, &minor] {
        ctx.befriend(&owner, user).await;
    }
    ctx.aged(&minor, Some(15)).await;
    let add = |user: &TestUser| AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![user.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &owner, &add(&adult)).await.unwrap();
    ctx.joined(&group.id, &adult).await;
    assert_eq!(
        ctx.conversation(&owner, &group.id).await.conversation.disappear_after_seconds,
        DAY,
        "an adult is no matter"
    );

    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &owner, &add(&minor)).await.unwrap();
    ctx.joined(&group.id, &minor).await;
    ctx.joined(&group.id, &minor).await;
    assert_eq!(ctx.conversation(&owner, &group.id).await.conversation.disappear_after_seconds, 0);
    let lines = setting_lines(&ctx.history(&owner, &group.id).await);
    assert_eq!(lines, vec![(owner.id.to_string(), DAY), (String::new(), 0)], "one line, by nobody");
}

#[tokio::test]
async fn no_read_returns_a_message_whose_time_is_over_before_any_job_ran() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let first = ctx.text(&taro, &direct.id, "残るメッセージ").await;
    ctx.disappear_after(&taro, &direct.id, DAY).await;
    let photo = ctx.photo(&taro).await;
    let secret = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "ひみつの写真".into(),
        attachment_asset_ids: vec![photo],
        ..Default::default()
    };
    let gone = ctx.send(&taro, &secret).await.unwrap().message.as_option().unwrap().clone();
    let pin = PinMessageRequest { message_id: gone.id.clone(), ..Default::default() };
    let _: PinMessageResponse = ctx.call("Message", "PinMessage", &taro, &pin).await.unwrap();
    let react = AddReactionRequest { message_id: gone.id.clone(), emoji: "❤️".into(), ..Default::default() };
    let _: AddReactionResponse = ctx.call("Message", "AddReaction", &hanako, &react).await.unwrap();
    ctx.disappear_after(&taro, &direct.id, 0).await;
    let reply = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "返事".into(),
        reply_to_message_id: gone.id.clone(),
        ..Default::default()
    };
    let reply = ctx.send(&hanako, &reply).await.unwrap().message.as_option().unwrap().clone();
    assert_eq!(reply.reply_to.text, "ひみつの写真");
    // Everything that shows it says until when, for a client that is offline by then.
    assert!(gone.expires_at.is_set() && reply.reply_to.expires_at == gone.expires_at && !reply.expires_at.is_set());
    let media = ListSharedMediaRequest { conversation_id: direct.id.clone(), ..Default::default() };
    let shared: ListSharedMediaResponse = ctx.call("Message", "ListSharedMedia", &hanako, &media).await.unwrap();
    assert_eq!(shared.items[0].expires_at, gone.expires_at);

    ctx.time_passes(&[&gone.id]).await;
    assert_eq!(ctx.texts(&hanako, &direct.id).await, vec!["残るメッセージ", "返事"]);
    let get = GetMessageRequest { message_id: gone.id.clone(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "GetMessage", &hanako, &get).await, "MESSAGE_NOT_FOUND");
    assert_eq!(ctx.reason("Message", "AddReaction", &hanako, &react).await, "MESSAGE_NOT_FOUND");
    let quote = ctx.message(&taro, &reply.id).await.reply_to;
    assert!(quote.unavailable && quote.text.is_empty() && quote.thumbnail_url.is_empty());
    let search =
        SearchMessagesRequest { conversation_id: direct.id.clone(), query: "ひみつ".into(), ..Default::default() };
    let found: SearchMessagesResponse = ctx.call("Message", "SearchMessages", &hanako, &search).await.unwrap();
    assert!(found.messages.is_empty());
    let everywhere = SearchAllMessagesRequest { query: "ひみつ".into(), ..Default::default() };
    let found: SearchAllMessagesResponse =
        ctx.call("Message", "SearchAllMessages", &hanako, &everywhere).await.unwrap();
    assert!(found.conversations.is_empty());
    let media: ListSharedMediaResponse = ctx.call("Message", "ListSharedMedia", &hanako, &media).await.unwrap();
    assert!(media.items.is_empty());
    let pinned = ListPinnedMessagesRequest { conversation_id: direct.id.clone(), ..Default::default() };
    let pinned: ListPinnedMessagesResponse = ctx.call("Message", "ListPinnedMessages", &hanako, &pinned).await.unwrap();
    assert!(pinned.messages.is_empty());
    let forward = ForwardMessagesRequest {
        message_ids: vec![gone.id.clone()],
        conversation_ids: vec![direct.id.clone()],
        client_id: client_id(),
        ..Default::default()
    };
    assert_eq!(ctx.reason("Message", "ForwardMessages", &hanako, &forward).await, "MESSAGE_NOT_FOUND");
    // A retry of the send finds that it was sent, and says nothing of what it said.
    let again = ctx.send(&taro, &secret).await.unwrap().message.as_option().unwrap().clone();
    assert!(again.id == gone.id && again.text.is_empty() && again.attachments.is_empty());
    // The sender's own export too.
    let exporters = ctx.app.core.exporters.all();
    let exporter = exporters.into_iter().find(|exporter| exporter.name() == "chat").unwrap();
    assert!(!exporter.export(taro.id).await.unwrap().to_string().contains("ひみつ"));
    assert_eq!(exporter.export(hanako.id).await.unwrap()["reactions"], serde_json::json!([]));
    assert!(ctx.stored(&first.id).await);
}

#[tokio::test]
async fn the_preview_and_the_unread_counts_follow_the_clock_and_then_the_job() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 1).await;
    let member = &members[0];
    ctx.text(&owner, &group.id, "残る").await;
    ctx.disappear_after(&owner, &group.id, DAY).await;
    let plain = ctx.text(&owner, &group.id, "消える").await;
    let mention = ctx.text(&owner, &group.id, "@all 消える").await;
    assert_eq!(ctx.unread_there(member, &group.id).await, (3, 1));

    ctx.time_passes(&[&plain.id, &mention.id]).await;
    assert_eq!(ctx.unread_there(member, &group.id).await, (1, 0), "before the job");
    let row = |list: ListConversationsResponse| {
        list.conversations.into_iter().find(|conversation| conversation.id == group.id).expect("still listed")
    };
    let listed = row(ctx.list(member, ConversationFilter::CONVERSATION_FILTER_INBOX).await);
    assert_eq!(
        listed.last_message.system.r#type,
        SystemEventType::SYSTEM_EVENT_TYPE_DISAPPEARING_CHANGED,
        "the newest message that is there"
    );
    let place = listed.last_activity_at.clone();
    let read = ListMessagesRequest { conversation_id: group.id.clone(), ..Default::default() };
    let read: ListMessagesResponse = ctx.call("Message", "ListMessages", member, &read).await.unwrap();
    assert!(read.messages.last().unwrap().seq < mention.seq);
    assert_eq!(read.reached_seq, mention.seq, "nothing is missing after the last message");

    let mut events = ctx.listen(member).await;
    ctx.chat.disappear().await.unwrap();
    let events = ctx.events(&mut events).await;
    let expired: Vec<String> = events
        .iter()
        .filter_map(|event| match event {
            Push::MessagesExpired(expired) if expired.conversation_id == group.id => Some(expired.message_ids.clone()),
            _ => None,
        })
        .flatten()
        .collect();
    assert_eq!(expired, vec![plain.id.clone(), mention.id.clone()]);
    let state = events.iter().find_map(|event| match event {
        Push::ReadState(changed) => changed.state.as_option().cloned(),
        _ => None,
    });
    assert_eq!(state.map(|state| (state.unread_count, state.unread_mention_count)), Some((1, 0)));
    assert_eq!(ctx.unread_there(member, &group.id).await, (1, 0), "after the job");
    // Again: nothing is counted out twice.
    ctx.chat.disappear().await.unwrap();
    assert_eq!(ctx.unread_there(member, &group.id).await, (1, 0));
    let listed = row(ctx.list(member, ConversationFilter::CONVERSATION_FILTER_INBOX).await);
    assert_eq!(listed.last_activity_at, place, "the row stays where it is in the list");

    // Everything unread is gone: nothing is left on the badge.
    let read = MarkReadRequest { conversation_id: group.id.clone(), ..Default::default() };
    let _: MarkReadResponse = ctx.call("Conversation", "MarkRead", member, &read).await.unwrap();
    let last = ctx.text(&owner, &group.id, "これも").await;
    ctx.time_passes(&[&last.id]).await;
    let counts: GetUnreadCountsResponse =
        ctx.call("Conversation", "GetUnreadCounts", member, &GetUnreadCountsRequest::default()).await.unwrap();
    assert_eq!((counts.unread.badge, counts.unread.unread_conversations), (0, 0));
}

#[tokio::test]
async fn the_job_takes_away_everything_and_runs_again() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    ctx.disappear_after(&taro, &direct.id, HOUR).await;
    let photo = ctx.photo(&taro).await;
    let request = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "写真".into(),
        attachment_asset_ids: vec![photo.clone()],
        ..Default::default()
    };
    let gone = ctx.send(&taro, &request).await.unwrap().message.as_option().unwrap().clone();
    let edit = EditMessageRequest { message_id: gone.id.clone(), text: "直した".into(), ..Default::default() };
    let _: EditMessageResponse = ctx.call("Message", "EditMessage", &taro, &edit).await.unwrap();
    let react = AddReactionRequest { message_id: gone.id.clone(), emoji: "❤️".into(), ..Default::default() };
    let _: AddReactionResponse = ctx.call("Message", "AddReaction", &hanako, &react).await.unwrap();
    let push = ctx.notifications(&hanako).await.pop().expect("a push about the message");
    assert!(push.ttl_seconds.is_some_and(|seconds| seconds <= HOUR as u32), "not delivered once it is gone");
    let holds = "SELECT count(*) FROM media_asset_holders WHERE asset_id = $1";
    assert_eq!(ctx.rows(holds, &photo).await, 1);

    ctx.time_passes(&[&gone.id]).await;
    ctx.chat.disappear().await.unwrap();
    assert!(ctx.stored(&gone.id).await, "there for a report");
    assert_eq!(ctx.rows("SELECT count(*) FROM chat_reactions WHERE message_id = $1", &gone.id).await, 0);
    assert!(ctx.app.subject_deleted(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, &gone.id).await);
    let withdrawn = || async {
        ctx.app.events("chat.message.deleted").await.iter().filter(|e| e.data["message_id"] == gone.id.as_str()).count()
    };
    assert_eq!(withdrawn().await, 1, "its notifications are withdrawn");

    ctx.grace_passes(&[&gone.id]).await;
    ctx.chat.disappear().await.unwrap();
    assert!(!ctx.stored(&gone.id).await);
    assert_eq!(ctx.rows("SELECT count(*) FROM chat_removed_texts WHERE message_id = $1", &gone.id).await, 0);
    assert_eq!(ctx.rows("SELECT count(*) FROM chat_message_assets WHERE message_id = $1", &gone.id).await, 0);
    assert_eq!(ctx.rows(holds, &photo).await, 0, "media deletes the upload nobody holds");
    ctx.chat.disappear().await.unwrap();
    assert_eq!(withdrawn().await, 1);
    // The conversation goes on where it was.
    let next = ctx.text(&hanako, &direct.id, "つづき").await;
    assert!(next.seq > gone.seq);
    assert_eq!(ctx.texts(&taro, &direct.id).await, vec!["つづき"]);
}

#[tokio::test]
async fn a_conversation_that_fails_does_not_stop_the_others() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let mut gone = Vec::new();
    for name in ["broken", "fine"] {
        let (a, b) = ctx.friends(name, "friend").await;
        let direct = ctx.direct(&a, &b).await;
        ctx.disappear_after(&a, &direct.id, DAY).await;
        gone.push(ctx.text(&a, &direct.id, name).await);
    }
    let db = &ctx.app.core.db;
    let trip = format!(
        "CREATE FUNCTION trip() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN
             IF NEW.id = '{}'::uuid AND NEW.expired_at IS NOT NULL THEN RAISE EXCEPTION 'broken'; END IF; RETURN NEW; END $$",
        gone[0].id
    );
    sqlx::query(sqlx::AssertSqlSafe(trip)).execute(db).await.unwrap();
    sqlx::query("CREATE TRIGGER trip BEFORE UPDATE ON chat_messages FOR EACH ROW EXECUTE FUNCTION trip()")
        .execute(db)
        .await
        .unwrap();
    ctx.time_passes(&[&gone[0].id, &gone[1].id]).await;
    let outcome = ctx.chat.disappear().await;
    sqlx::query("DROP TRIGGER trip ON chat_messages").execute(db).await.unwrap();
    sqlx::query("DROP FUNCTION trip()").execute(db).await.unwrap();
    assert_eq!(outcome.unwrap().failed, 1);
    let settled = "SELECT count(*) FROM chat_messages WHERE id = $1 AND expired_at IS NOT NULL";
    assert_eq!((ctx.rows(settled, &gone[0].id).await, ctx.rows(settled, &gone[1].id).await), (0, 1));
    ctx.chat.disappear().await.unwrap();
    assert_eq!(ctx.rows(settled, &gone[0].id).await, 1, "the next run takes it");
}

#[tokio::test]
async fn a_report_keeps_what_it_is_about_and_can_still_be_sent_a_moment_later() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    ctx.disappear_after(&taro, &direct.id, HOUR).await;
    let photo = ctx.photo(&taro).await;
    let request = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "ひどいこと".into(),
        attachment_asset_ids: vec![photo.clone()],
        ..Default::default()
    };
    let cruel = ctx.send(&taro, &request).await.unwrap().message.as_option().unwrap().clone();
    let subjects = &ctx.app.core.subjects;
    let kind = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
    ctx.time_passes(&[&cruel.id]).await;
    ctx.chat.disappear().await.unwrap();

    assert_eq!(subjects.resolve(kind, &cruel.id, Some(hanako.id)).await.unwrap_err().reason, "SUBJECT_NOT_FOUND");
    let reported = subjects.resolve_for_report(kind, &cruel.id, Some(hanako.id)).await.unwrap();
    assert!(reported.title.contains("ひどいこと"));
    assert_eq!(reported.owner_id, taro.id);
    // The case takes its own hold (admin's intake, `server::bridges`).
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    let case = format!("admin:case:{}", Uuid::now_v7());
    assert_eq!(tokuly_chat::hold_message_media(&mut conn, cruel.id.parse().unwrap(), &case).await.unwrap(), 1);
    drop(conn);

    ctx.grace_passes(&[&cruel.id]).await;
    ctx.chat.disappear().await.unwrap();
    assert!(!ctx.stored(&cruel.id).await);
    let holders: Vec<String> = sqlx::query_scalar("SELECT holder FROM media_asset_holders WHERE asset_id = $1::uuid")
        .bind(&photo)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(holders, vec![case], "the case alone keeps the picture");
    assert_eq!(
        subjects.resolve_for_report(kind, &cruel.id, Some(hanako.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND",
        "nothing is left to report"
    );
}

#[tokio::test]
async fn a_pov_request_and_its_answer_go_with_their_messages() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;

    // Two hours to answer, one until the message is gone: one.
    let short = ctx.direct(&taro, &hanako).await;
    ctx.disappear_after(&taro, &short.id, HOUR).await;
    let ask = RequestPovRequest { conversation_id: short.id.clone(), ..Default::default() };
    let asked: RequestPovResponse = ctx.call("Pov", "RequestPov", &taro, &ask).await.unwrap();
    assert_eq!(asked.request.expires_at, asked.message.expires_at);
    let decline = DeclinePovRequest { request_id: asked.request.id.clone(), ..Default::default() };
    let _: DeclinePovResponse = ctx.call("Pov", "DeclinePov", &hanako, &decline).await.unwrap();

    let direct = ctx.direct(&taro, &hanako).await;
    ctx.disappear_after(&taro, &direct.id, DAY).await;
    let ask =
        RequestPovRequest { conversation_id: direct.id.clone(), note: "今どこ？".into(), ..Default::default() };
    let asked: RequestPovResponse = ctx.call("Pov", "RequestPov", &taro, &ask).await.unwrap();
    let photo = ctx.photo(&hanako).await;
    let answer = AnswerPovRequest {
        request_id: asked.request.id.clone(),
        attachment_asset_ids: vec![photo],
        client_id: client_id(),
        ..Default::default()
    };
    let answered: AnswerPovResponse = ctx.call("Pov", "AnswerPov", &hanako, &answer).await.unwrap();
    let (request, reply) = (asked.message.id.clone(), answered.message.id.clone());
    let left = "SELECT count(*) FROM chat_pov_requests WHERE id = $1";

    ctx.time_passes(&[&request]).await;
    ctx.chat.disappear().await.unwrap();
    ctx.grace_passes(&[&request]).await;
    ctx.chat.disappear().await.unwrap();
    assert!(ctx.message(&taro, &reply).await.pov_reply.is_set(), "the answer is still an answer");
    let note: String = sqlx::query_scalar("SELECT note FROM chat_pov_requests WHERE id = $1::uuid")
        .bind(&asked.request.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(note, "");
    ctx.time_passes(&[&reply]).await;
    ctx.chat.disappear().await.unwrap();
    ctx.grace_passes(&[&reply]).await;
    ctx.chat.disappear().await.unwrap();
    assert_eq!(ctx.rows(left, &asked.request.id).await, 0);
}
