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
        // Their uploads were attached until the same moment.
        let holders: Vec<String> = message_ids.iter().map(|id| format!("chat:message:{id}")).collect();
        sqlx::query("UPDATE media_asset_holders SET ends_at = now() - interval '1 second' WHERE holder = ANY($1)")
            .bind(&holders)
            .execute(&self.app.core.db)
            .await
            .unwrap();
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

/// Status, headers and body: whoever is refused cannot tell an age from a
/// setting, nor one age from another.
#[tokio::test]
async fn the_refusal_is_the_same_for_an_age_and_for_a_setting() {
    let ctx = start().await;
    let mut answers = Vec::new();
    for years in [Some(13), Some(17), None, Some(30)] {
        let (adult, other) = ctx.friends("adult", "other").await;
        let direct = ctx.direct(&adult, &other).await;
        ctx.aged(&other, years).await;
        if years == Some(30) {
            ctx.set_privacy(&other, |privacy| {
                privacy.disappearing_messages_from = Some(Audience::AUDIENCE_NOBODY.into());
            })
            .await;
        }
        let procedure = "tokuly.chat.v1.ConversationService/SetDisappearing";
        answers.push(ctx.app.told(procedure, Some(&adult), &set(&direct.id, DAY), &[]).await);
    }
    assert!(answers[0].contains("DISAPPEARING_NOT_ALLOWED"), "{}", answers[0]);
    assert!(answers.iter().all(|answer| *answer == answers[0]), "{answers:#?}");
}

/// A birthdate given or corrected later asks the same as somebody who joins.
#[tokio::test]
async fn it_goes_off_when_an_age_turns_out_to_be_one_it_could_not_be_turned_on_with() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let told = async |user: &TestUser, minor: bool| {
        let event = Event {
            id: Uuid::now_v7(),
            topic: "identity.user.birthdate_given".into(),
            actor_id: None,
            occurred_at: chrono::Utc::now(),
            data: serde_json::json!({ "user_id": user.id, "minor": minor }),
        };
        ctx.chat.handle_event(&event).await.unwrap();
    };
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    ctx.disappear_after(&taro, &direct.id, DAY).await;
    let before = ctx.text(&taro, &direct.id, "まだ大人").await;
    told(&hanako, false).await;
    assert_eq!(ctx.conversation(&taro, &direct.id).await.conversation.disappear_after_seconds, DAY);
    ctx.aged(&hanako, Some(15)).await;
    told(&hanako, true).await;
    told(&hanako, true).await;
    assert_eq!(ctx.conversation(&taro, &direct.id).await.conversation.disappear_after_seconds, 0);
    let messages = ctx.history(&taro, &direct.id).await;
    assert_eq!(setting_lines(&messages), vec![(taro.id.to_string(), DAY), (String::new(), 0)], "by nobody, once");
    // What was sent with an end keeps it.
    assert_eq!(ctx.message(&hanako, &before.id).await.expires_at, before.expires_at);
    ctx.time_passes(&[&before.id]).await;
    assert!(!ctx.texts(&hanako, &direct.id).await.contains(&"まだ大人".to_owned()));

    // Who turned it on turns out to be the grown-up of the two.
    let (minor, friend) = ctx.friends("minor", "friend").await;
    for user in [&minor, &friend] {
        ctx.aged(user, Some(16)).await;
    }
    let direct = ctx.direct(&minor, &friend).await;
    ctx.disappear_after(&minor, &direct.id, DAY).await;
    ctx.aged(&minor, Some(30)).await;
    told(&minor, false).await;
    assert_eq!(ctx.conversation(&friend, &direct.id).await.conversation.disappear_after_seconds, 0);
}

/// The end is fixed when the message is stored: a change of the setting that
/// commits first counts, an edit moves nothing, and a forward is a message of
/// the conversation it goes to.
#[tokio::test]
async fn the_end_is_the_one_of_the_conversation_at_the_moment_it_is_stored() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let life = |message: &Message| {
        message.expires_at.as_option().map(|at| at.seconds - message.created_at.as_option().unwrap().seconds)
    };

    // The message is on its way while the setting changes.
    let mut tx = ctx.app.core.db.begin().await.unwrap();
    sqlx::query("UPDATE chat_conversations SET disappear_after_seconds = $2 WHERE id = $1::uuid")
        .bind(&direct.id)
        .bind(HOUR)
        .execute(&mut *tx)
        .await
        .unwrap();
    let (meanwhile, ()) = tokio::join!(ctx.text(&taro, &direct.id, "途中"), async {
        tokio::time::sleep(SOON).await;
        tx.commit().await.unwrap();
    });
    assert_eq!(life(&meanwhile), Some(i64::from(HOUR)));

    let edit = EditMessageRequest { message_id: meanwhile.id.clone(), text: "直した".into(), ..Default::default() };
    let edited: EditMessageResponse = ctx.call("Message", "EditMessage", &taro, &edit).await.unwrap();
    assert_eq!(edited.message.expires_at, meanwhile.expires_at);

    // Forwarded to where nothing disappears, and to where it takes a day.
    let (jiro, saburo) = (ctx.app.user("jiro").await, ctx.app.user("saburo").await);
    for friend in [&jiro, &saburo] {
        ctx.befriend(&taro, friend).await;
    }
    let (stays, day) = (ctx.direct(&taro, &jiro).await, ctx.direct(&taro, &saburo).await);
    ctx.disappear_after(&taro, &day.id, DAY).await;
    let forward = ForwardMessagesRequest {
        message_ids: vec![meanwhile.id.clone()],
        conversation_ids: vec![stays.id.clone(), day.id.clone()],
        client_id: client_id(),
        ..Default::default()
    };
    let _: ForwardMessagesResponse = ctx.call("Message", "ForwardMessages", &taro, &forward).await.unwrap();
    let copy = |messages: Vec<Message>| messages.into_iter().find(|message| message.text == "直した").unwrap();
    let (kept, for_a_day) = (copy(ctx.history(&jiro, &stays.id).await), copy(ctx.history(&saburo, &day.id).await));
    assert_eq!((life(&kept), life(&for_a_day)), (None, Some(i64::from(DAY))));

    ctx.time_passes(&[&meanwhile.id]).await;
    ctx.chat.disappear().await.unwrap();
    assert!(ctx.texts(&hanako, &direct.id).await.is_empty());
    assert_eq!(ctx.message(&jiro, &kept.id).await.text, "直した", "the forwarder's own message");
}

/// Exactly what is over, and nothing of it again when the clock is set back.
#[tokio::test]
async fn the_job_takes_what_is_over_and_nothing_else() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let never = ctx.text(&taro, &direct.id, "ずっと").await;
    ctx.disappear_after(&taro, &direct.id, HOUR).await;
    let mut sent = Vec::new();
    for text in ["これから", "ちょうど", "通報の時間", "おわり"] {
        sent.push(ctx.text(&taro, &direct.id, text).await.id);
    }
    let db = &ctx.app.core.db;
    let put = async |id: &str, sql: &'static str| {
        sqlx::query(sql).bind(id.parse::<Uuid>().unwrap()).execute(db).await.unwrap();
    };
    // At the very second it is over; one microsecond before it is not.
    let mut tx = db.begin().await.unwrap();
    let mut there = async |at: &'static str| -> i64 {
        sqlx::query(at).bind(sent[1].parse::<Uuid>().unwrap()).execute(&mut *tx).await.unwrap();
        sqlx::query_scalar("SELECT count(*) FROM chat_live_messages WHERE id = $1::uuid")
            .bind(&sent[1])
            .fetch_one(&mut *tx)
            .await
            .unwrap()
    };
    assert_eq!(there("UPDATE chat_messages SET expires_at = now() + interval '1 microsecond' WHERE id = $1").await, 1);
    assert_eq!(there("UPDATE chat_messages SET expires_at = now() WHERE id = $1").await, 0);
    tx.commit().await.unwrap();

    put(&sent[0], "UPDATE chat_messages SET expires_at = now() + interval '1 minute' WHERE id = $1").await;
    put(&sent[2], "UPDATE chat_messages SET expires_at = now() - interval '595 seconds', expired_at = now() - interval '595 seconds' WHERE id = $1").await;
    put(&sent[3], "UPDATE chat_messages SET expires_at = now() - interval '10 minutes', expired_at = now() - interval '10 minutes' WHERE id = $1").await;
    ctx.chat.disappear().await.unwrap();
    let mut left = Vec::new();
    for id in [&never.id, &sent[0], &sent[1], &sent[2], &sent[3]] {
        let state: Option<bool> =
            sqlx::query_scalar("SELECT expired_at IS NOT NULL FROM chat_messages WHERE id = $1::uuid")
                .bind(id)
                .fetch_optional(db)
                .await
                .unwrap();
        left.push(state);
    }
    assert_eq!(left, [Some(false), Some(false), Some(true), Some(true), None]);
    assert_eq!(ctx.texts(&hanako, &direct.id).await, vec!["ずっと", "これから"]);

    // The server's clock is set back an hour: the end is ahead again.
    put(&sent[1], "UPDATE chat_messages SET expires_at = now() + interval '1 hour', expired_at = now() + interval '1 hour' WHERE id = $1").await;
    assert_eq!(ctx.texts(&hanako, &direct.id).await, vec!["ずっと", "これから"], "what is gone stays gone");
    let get = GetMessageRequest { message_id: sent[1].clone(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "GetMessage", &hanako, &get).await, "MESSAGE_NOT_FOUND");
    ctx.chat.disappear().await.unwrap();
    assert!(ctx.stored(&sent[1]).await && ctx.stored(&never.id).await);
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
    // At once, not when the event of the join is handled; which then finds nothing to do.
    assert_eq!(ctx.conversation(&owner, &group.id).await.conversation.disappear_after_seconds, 0);
    ctx.joined(&group.id, &minor).await;
    assert_eq!(ctx.conversation(&owner, &group.id).await.conversation.disappear_after_seconds, 0);
    let lines = setting_lines(&ctx.history(&owner, &group.id).await);
    assert_eq!(lines, vec![(owner.id.to_string(), DAY), (String::new(), 0)], "one line, by nobody");
}

/// A message on its way while somebody joins with whom it could not have been
/// on waits for the join, and then has no end.
#[tokio::test]
async fn a_message_stored_after_such_a_join_has_no_end() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("部活", 1).await;
    ctx.disappear_after(&owner, &group.id, DAY).await;
    let minor = ctx.app.user("minor").await;
    ctx.befriend(&owner, &minor).await;
    ctx.aged(&minor, Some(15)).await;
    let db = &ctx.app.core.db;
    // The backend that waits for `blocker`, once there is one.
    let waiter_of = async |blocker: i32| -> i32 {
        for _ in 0..400 {
            let waiting: Option<i32> = sqlx::query_scalar(
                "SELECT pid FROM pg_stat_activity
                 WHERE wait_event_type = 'Lock' AND datname = current_database() AND $1 = ANY(pg_blocking_pids(pid))",
            )
            .bind(blocker)
            .fetch_optional(db)
            .await
            .unwrap();
            if let Some(pid) = waiting {
                return pid;
            }
            tokio::time::sleep(std::time::Duration::from_millis(20)).await;
        }
        panic!("nobody waits");
    };

    let mut tx = db.begin().await.unwrap();
    let held: i32 =
        sqlx::query_scalar("SELECT pg_backend_pid() FROM chat_conversations WHERE id = $1::uuid FOR UPDATE")
            .bind(&group.id)
            .fetch_one(&mut *tx)
            .await
            .unwrap();
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![minor.id.to_string()],
        ..Default::default()
    };
    let join = ctx.call::<_, AddMembersResponse>("Conversation", "AddMembers", &owner, &add);
    let message = async {
        let joining = waiter_of(held).await;
        let release = async {
            waiter_of(joining).await;
            tx.commit().await.unwrap();
        };
        tokio::join!(ctx.text(&owner, &group.id, "だれか来た？"), release).0
    };
    let (joined, message) = tokio::join!(join, message);
    joined.unwrap();
    assert!(!message.expires_at.is_set(), "whoever joined can read it like everything else");
    let history = ctx.history(&owner, &group.id).await;
    let off = history.iter().find(|m| {
        m.system.r#type == SystemEventType::SYSTEM_EVENT_TYPE_DISAPPEARING_CHANGED
            && m.system.disappear_after_seconds == 0
    });
    assert!(off.unwrap().seq < message.seq, "the line that says so is above it");
}

/// Requests for notifications stay in the event stream for a week and push jobs
/// longer: neither has the words or the picture of a message with an end.
#[tokio::test]
async fn what_is_kept_of_a_push_says_nothing_of_a_message_that_disappears() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    ctx.disappear_after(&taro, &direct.id, DAY).await;
    let photo = ctx.photo(&taro).await;
    let secret = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "だれにも言わないで".into(),
        attachment_asset_ids: vec![photo.clone()],
        ..Default::default()
    };
    let sent = ctx.send(&taro, &secret).await.unwrap().message.as_option().unwrap().clone();
    let react = AddReactionRequest { message_id: sent.id.clone(), emoji: "❤️".into(), ..Default::default() };
    let _: AddReactionResponse = ctx.call("Message", "AddReaction", &hanako, &react).await.unwrap();

    for (user, kind) in [(&hanako, "chat.message"), (&taro, "chat.reaction")] {
        let told = ctx.notifications(user).await.into_iter().find(|told| told.kind == kind).expect(kind);
        assert!(told.quoting.is_some() && !told.inbox && told.subject.is_some_and(|(_, id)| id.to_string() == sent.id));
    }
    let kept: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM outbox
         WHERE position('だれにも' IN data::text) > 0 OR position('/img/' || $1 IN data::text) > 0",
    )
    .bind(&photo)
    .fetch_one(&ctx.app.core.db)
    .await
    .unwrap();
    assert_eq!(kept, 0);

    // The words are read when the push is sent, by whom it is for, while the message is there.
    let subject = (SubjectType::SUBJECT_TYPE_CHAT_MESSAGE as i32, sent.id.parse().unwrap());
    let words = async |viewer: Uuid| ctx.app.core.subjects.words(subject, viewer).await.unwrap();
    let said = words(hanako.id).await.unwrap();
    assert_eq!(said.text.ja, "📷 だれにも言わないで");
    assert!(said.image_url.unwrap().contains("/media/until/"));
    assert!(words(ctx.app.user("nobody").await.id).await.is_none());
    ctx.time_passes(&[&sent.id]).await;
    assert!(words(hanako.id).await.is_none());
}

/// The pictures of a message with an end are not where everyone's uploads are
/// and answer nobody once its time is over, with no job having run.
#[tokio::test]
async fn its_pictures_end_by_the_clock_too() {
    let _sweeps = SWEEPS.lock().await;
    let ctx = start().await;
    let core = &ctx.app.core;
    core.storage.ensure_buckets().await.unwrap();
    let media = tokuly_media::Media::new(core.clone(), Default::default()).unwrap();
    let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
    let origin = format!("http://{}", listener.local_addr().unwrap());
    let routes = media.http_routes();
    tokio::spawn(async move { axum::serve(listener, routes).await });
    let answers = async |address: &str| {
        let at = address.find("/media/until/").unwrap_or_else(|| panic!("{address} has no end"));
        reqwest::get(format!("{origin}{}", &address[at..])).await.unwrap().status().as_u16()
    };
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let jiro = ctx.app.user("jiro").await;
    ctx.befriend(&taro, &jiro).await;
    let (direct, ordinary) = (ctx.direct(&taro, &hanako).await, ctx.direct(&taro, &jiro).await);
    ctx.disappear_after(&taro, &direct.id, DAY).await;

    let photo = ctx.photo(&taro).await;
    let stored = tokuly_media::assets::find(core, photo.parse().unwrap()).await.unwrap().unwrap().image().unwrap();
    let public = |url: &str| core.storage.media_key(url).unwrap().to_owned();
    for url in stored.variants.iter().map(|variant| &variant.url).chain([&stored.url]) {
        core.storage.put(tokuly_core::storage::Bucket::Media, &public(url), "picture", "image/webp").await.unwrap();
    }
    let is_public =
        async || core.storage.head(tokuly_core::storage::Bucket::Media, &public(&stored.url)).await.unwrap().is_some();
    let send = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        attachment_asset_ids: vec![photo.clone()],
        ..Default::default()
    };
    let sent = ctx.send(&taro, &send).await.unwrap().message.as_option().unwrap().clone();
    let reply = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "いいね".into(),
        reply_to_message_id: sent.id.clone(),
        ..Default::default()
    };
    let reply = ctx.send(&hanako, &reply).await.unwrap().message.as_option().unwrap().clone();
    let shared = ListSharedMediaRequest { conversation_id: direct.id.clone(), ..Default::default() };
    let shared: ListSharedMediaResponse = ctx.call("Message", "ListSharedMedia", &hanako, &shared).await.unwrap();
    let mut shown = vec![sent.attachments[0].url.clone(), reply.reply_to.thumbnail_url.clone()];
    shown.extend(sent.attachments[0].image.variants.iter().map(|variant| variant.url.clone()));
    shown.push(shared.items[0].attachment.image.url.clone());
    for address in &shown {
        assert_eq!(answers(address).await, 200, "{address}");
    }
    // What the message announced, handled: they answer as before.
    for event in ctx.app.events("media.asset.hold_changed").await {
        media.on_hold_event(event).await.unwrap();
    }
    assert!(!is_public().await);
    for address in &shown {
        assert_eq!(answers(address).await, 200, "{address}");
    }

    // Forwarded to where nothing disappears, it is an ordinary upload there.
    let forward = ForwardMessagesRequest {
        message_ids: vec![sent.id.clone()],
        conversation_ids: vec![ordinary.id.clone()],
        client_id: client_id(),
        ..Default::default()
    };
    let _: ForwardMessagesResponse = ctx.call("Message", "ForwardMessages", &taro, &forward).await.unwrap();
    let copy = ctx.history(&jiro, &ordinary.id).await.into_iter().find(|m| !m.attachments.is_empty()).unwrap();
    assert_eq!(copy.attachments[0].image.url, stored.url);
    assert!(is_public().await);
    // Taken back there: again only until the end.
    let delete = DeleteMessageRequest { message_id: copy.id.clone(), ..Default::default() };
    let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &taro, &delete).await.unwrap();
    media.sweep_screening().await.unwrap();
    assert!(!is_public().await);
    assert_eq!(answers(&shown[0]).await, 200);

    ctx.time_passes(&[&sent.id]).await;
    for address in &shown {
        assert_eq!(answers(address).await, 404, "{address}");
    }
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
    let id = || gone.id.clone();
    let edit = EditMessageRequest { message_id: id(), text: "のこす".into(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "EditMessage", &taro, &edit).await, "MESSAGE_NOT_FOUND");
    let delete = DeleteMessageRequest { message_id: id(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "DeleteMessage", &taro, &delete).await, "MESSAGE_NOT_FOUND");
    let unreact = RemoveReactionRequest { message_id: id(), emoji: "❤️".into(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "RemoveReaction", &hanako, &unreact).await, "MESSAGE_NOT_FOUND");
    let reactions = ListReactionsRequest { message_id: id(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "ListReactions", &hanako, &reactions).await, "MESSAGE_NOT_FOUND");
    let receipts = ListReadReceiptsRequest { message_id: id(), ..Default::default() };
    assert_eq!(ctx.reason("Message", "ListReadReceipts", &taro, &receipts).await, "MESSAGE_NOT_FOUND");
    assert_eq!(ctx.reason("Message", "PinMessage", &taro, &pin).await, "MESSAGE_NOT_FOUND");
    let answer = SendMessageRequest {
        conversation_id: direct.id.clone(),
        client_id: client_id(),
        text: "いまさら".into(),
        reply_to_message_id: id(),
        ..Default::default()
    };
    assert!(ctx.send(&hanako, &answer).await.is_err(), "nothing to answer any more");
    // As a thing that others link to, save or look at in the console.
    let (subjects, kind) = (&ctx.app.core.subjects, SubjectType::SUBJECT_TYPE_CHAT_MESSAGE);
    assert!(subjects.resolve(kind, &gone.id, Some(hanako.id)).await.is_err());
    assert!(subjects.cards(kind, &[id()], Some(hanako.id)).await.unwrap().is_empty());
    assert!(subjects.seen_among(kind, &[id().parse().unwrap()], Some(taro.id)).await.unwrap().is_empty());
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
