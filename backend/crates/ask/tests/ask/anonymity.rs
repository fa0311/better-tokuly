//! The anonymity properties of the question box.
//!
//! - Nothing the recipient is sent names an anonymous sender, or carries
//!   anything derived from them.
//! - A sender the recipient blocked cannot tell: every answer they get is
//!   the one anyone would get.
//! - Blocking tells the recipient nothing either, and works on anything
//!   that reached them, whatever became of it since.
//! - Moderators, and only they, can see who sent something; not when it
//!   was sent to them or by them.
//!
//! What a sender's account does to what they sent is in `account_state.rs`.
use crate::common;

use common::*;
use tokuly_core::staff_looks::{Look, LookKind, SiteRole};
use tokuly_core::subject::Authorship;
use tokuly_proto::{
    ask::{ask_event::Event as Push, *},
    common::SubjectType,
};
use uuid::Uuid;

/// A name no response can contain by accident.
const SENDER: &str = "Zebedee Quillfeather";

fn question_id(id: &str) -> GetQuestionRequest {
    GetQuestionRequest { question_id: id.to_owned(), ..Default::default() }
}

#[tokio::test]
async fn nothing_the_recipient_is_sent_names_an_anonymous_sender() {
    let ctx = start().await;
    let (owner, sender, reader) = (ctx.user("Owner").await, ctx.user(SENDER).await, ctx.user("Reader").await);
    ctx.open_box(&owner, true).await;
    let mut pushes = ctx.app.listen_user(owner.id).await;

    let sent = ctx.try_ask(&sender, &owner, "好きな食べ物は？", false).await.unwrap();
    let events = ctx.deliver().await;
    assert!(!events.is_empty());
    for event in &events {
        assert_ne!(event.actor_id, Some(sender.id), "{} names the sender as its actor", event.topic);
        assert_no_trace_of(&sender, SENDER, &event.data, &format!("the {} event", event.topic));
    }

    match next_push(&mut pushes).await.expect("the owner is pushed the question") {
        Push::QuestionReceived(received) => {
            assert_no_trace_of(&sender, SENDER, &*received, "the realtime push");
            assert_eq!(received.question.as_option().unwrap().id, sent.id);
            assert_eq!(received.counts.as_option().unwrap().unread, 1);
        }
        other => panic!("unexpected push {other:?}"),
    }

    // Every RPC the owner can call about the question, as it goes over the wire.
    let id = sent.id.clone();
    let seen = [
        ("ListInbox", ctx.json(BOX, "ListInbox", &owner, &ListInboxRequest::default()).await),
        ("GetInboxCounts", ctx.json(BOX, "GetInboxCounts", &owner, &GetInboxCountsRequest::default()).await),
        ("GetQuestion", ctx.json(BOX, "GetQuestion", &owner, &question_id(&id)).await),
        (
            "MarkQuestionsRead",
            ctx.json(BOX, "MarkQuestionsRead", &owner, &MarkQuestionsReadRequest { all: true, ..Default::default() })
                .await,
        ),
        (
            "MoveQuestion",
            ctx.json(
                BOX,
                "MoveQuestion",
                &owner,
                &MoveQuestionRequest {
                    question_id: id.clone(),
                    folder: QuestionFolder::QUESTION_FOLDER_ARCHIVED.into(),
                    ..Default::default()
                },
            )
            .await,
        ),
        (
            "BlockSender",
            ctx.json(
                BOX,
                "BlockSender",
                &owner,
                &BlockSenderRequest {
                    target: Some(block_sender_request::Target::QuestionId(id.clone())),
                    ..Default::default()
                },
            )
            .await,
        ),
        ("ListSenderBlocks", ctx.json(BOX, "ListSenderBlocks", &owner, &ListSenderBlocksRequest::default()).await),
        (
            "AnswerQuestion",
            ctx.json(
                BOX,
                "AnswerQuestion",
                &owner,
                &AnswerQuestionRequest {
                    question_id: id.clone(), text: "ラーメン！".into(), ..Default::default()
                },
            )
            .await,
        ),
        (
            "UpdateAnswer",
            ctx.json(
                BOX,
                "UpdateAnswer",
                &owner,
                &UpdateAnswerRequest {
                    question_id: id.clone(),
                    text: Some("やっぱりカレー！".into()),
                    ..Default::default()
                },
            )
            .await,
        ),
        (
            "ListInbox(ANSWERED)",
            ctx.json(
                BOX,
                "ListInbox",
                &owner,
                &ListInboxRequest { folder: QuestionFolder::QUESTION_FOLDER_ANSWERED.into(), ..Default::default() },
            )
            .await,
        ),
        (
            "ListAnswers",
            ctx.json(
                BOX,
                "ListAnswers",
                &owner,
                &ListAnswersRequest { user: owner.id.to_string(), ..Default::default() },
            )
            .await,
        ),
        (
            "GetBox",
            ctx.json(BOX, "GetBox", &owner, &GetBoxRequest { user: owner.id.to_string(), ..Default::default() }).await,
        ),
        ("GetSettings", ctx.json(BOX, "GetSettings", &owner, &GetSettingsRequest::default()).await),
    ];
    for (rpc, response) in &seen {
        assert_no_trace_of(&sender, SENDER, response, rpc);
    }
    // The question itself is there, so the checks above looked at something.
    assert_eq!(seen[0].1["questions"][0]["id"], serde_json::json!(id));
    assert_eq!(seen[0].1["questions"][0]["anonymous"], serde_json::json!(true));

    // A reader of the published answer learns as little.
    for (rpc, response) in [
        (
            "ListAnswers",
            ctx.json(
                BOX,
                "ListAnswers",
                &reader,
                &ListAnswersRequest { user: owner.handle.clone(), ..Default::default() },
            )
            .await,
        ),
        ("GetQuestion", ctx.json(BOX, "GetQuestion", &reader, &question_id(&id)).await),
    ] {
        assert_no_trace_of(&sender, SENDER, &response, &format!("{rpc} for a reader"));
    }

    // Answering wrote events and told the asker; none of it reaches the
    // owner with the asker in it.
    for event in ctx.deliver().await {
        if event.data["user_id"] != serde_json::json!(sender.id) {
            assert_no_trace_of(&sender, SENDER, &event.data, &format!("the {} event", event.topic));
        }
        assert_ne!(event.actor_id, Some(sender.id));
    }
    for notice in ctx.all_notifications_for(owner.id).await {
        assert!(
            notice.actor_id.is_none() && notice.data["actor_id"].is_null(),
            "a notification about an anonymous question has no actor"
        );
        assert_no_trace_of(&sender, SENDER, &notice.data, "a notification to the owner");
    }
    assert_eq!(ctx.notifications_for(owner.id, "ask.question").await.len(), 1);
}

#[tokio::test]
async fn a_signed_question_names_its_asker_because_the_asker_chose_to() {
    let ctx = start().await;
    let (owner, sender) = (ctx.user("Owner").await, ctx.user(SENDER).await);
    ctx.open_box(&owner, true).await;
    let sent = ctx.try_ask(&sender, &owner, "今度あそぼ！", true).await.unwrap();
    ctx.deliver().await;
    assert!(!sent.anonymous);

    let inbox = ctx.inbox(&owner, QuestionFolder::QUESTION_FOLDER_INBOX).await;
    assert_eq!(inbox.len(), 1);
    assert!(!inbox[0].anonymous);
    assert_eq!(inbox[0].asker.as_option().expect("the asker is named").id, sender.id.to_string());
    let notices = ctx.notifications_for(owner.id, "ask.question").await;
    assert_eq!(notices.len(), 1);
    assert_eq!(notices[0].actor_id, Some(sender.id));

    // A box can refuse signatures.
    ctx.update_settings(&owner, UpdateSettingsRequest { allow_signed: Some(false), ..Default::default() }).await;
    assert_eq!(ctx.try_ask(&sender, &owner, "もう一回！", true).await.unwrap_err().reason, "SIGNED_NOT_ALLOWED");
}

#[tokio::test]
async fn nothing_is_kept_of_what_a_blocked_sender_asks_and_nobody_is_told() {
    let ctx = start().await;
    let (owner, blocked, other) = (ctx.user("Owner").await, ctx.user(SENDER).await, ctx.user("Other").await);
    ctx.open_box(&owner, true).await;
    let first = ctx.ask(&blocked, &owner, "一つ目").await;
    ctx.block_sender_of_question(&owner, &first.id).await;
    let mut pushes = ctx.app.listen_user(owner.id).await;
    ctx.new_events().await;

    // The answer to the request is the one everybody gets.
    let request = AskQuestionRequest { user: owner.id.to_string(), text: "二つ目".into(), ..Default::default() };
    let refused = ctx.json(BOX, "AskQuestion", &blocked, &request).await;
    assert!(ctx.new_events().await.is_empty(), "a question that is not kept announces nothing");
    let arrived = ctx.json(BOX, "AskQuestion", &other, &request).await;
    assert_eq!(refused, arrived, "the sender is not told about the block");
    ctx.deliver().await;

    // Only what is there is listed, for the sender and for the owner.
    let texts = |questions: Vec<Question>| questions.into_iter().map(|q| q.text).collect::<Vec<_>>();
    assert_eq!(texts(ctx.asked(&blocked).await), ["一つ目"]);
    assert_eq!(texts(ctx.asked(&other).await), ["二つ目"]);
    assert_eq!(texts(ctx.inbox(&owner, QuestionFolder::QUESTION_FOLDER_INBOX).await), ["二つ目", "一つ目"]);
    assert_eq!(ctx.counts(&owner).await.inbox, 2);
    assert!(matches!(next_push(&mut pushes).await, Some(Push::QuestionReceived(_))));
    assert!(stays_quiet(&mut pushes).await, "one question arrived");
}

#[tokio::test]
async fn limits_count_a_blocked_senders_questions_like_everyone_elses() {
    let cfg = tokuly_ask::AskConfig { pair_sends_per_day: 3, box_receives_per_hour: 7, ..Default::default() };
    let ctx = start_with(cfg).await;
    let (owner, blocked, other, third) =
        (ctx.user("Owner").await, ctx.user(SENDER).await, ctx.user("Other").await, ctx.user("Third").await);
    ctx.open_box(&owner, true).await;
    let first = ctx.ask(&blocked, &owner, "1").await;
    ctx.block_sender_of_question(&owner, &first.id).await;
    ctx.ask(&other, &owner, "1").await;

    // Per pair: both hit the limit at their fourth question.
    for sender in [&blocked, &other] {
        for n in 2..=3 {
            ctx.try_ask(sender, &owner, &n.to_string(), false)
                .await
                .unwrap_or_else(|e| panic!("question {n} of {}: {e}", sender.handle));
        }
        let over = ctx.try_ask(sender, &owner, "4", false).await.unwrap_err();
        assert_eq!(
            (over.code.as_str(), over.reason.as_str()),
            ("resource_exhausted", "RATE_LIMITED"),
            "{}",
            sender.handle
        );
    }
    // Per box: six questions were sent so far, and the limit of seven leaves
    // room for one more.
    ctx.try_ask(&third, &owner, "7", false).await.unwrap();
    let busy = ctx.try_ask(&third, &owner, "8", false).await.unwrap_err();
    assert_eq!((busy.code.as_str(), busy.reason.as_str()), ("resource_exhausted", "BOX_BUSY"));
    ctx.deliver().await;
    assert_eq!(
        ctx.counts(&owner).await.inbox,
        5,
        "one from the blocked sender before the block, three from another, one from a third"
    );
}

#[tokio::test]
async fn blocking_a_sender_tells_the_owner_nothing() {
    let ctx = start().await;
    let (owner, sender, other) = (ctx.user("Owner").await, ctx.user(SENDER).await, ctx.user("Other").await);
    ctx.open_box(&owner, true).await;
    let first = ctx.ask(&sender, &owner, "一つ目").await;
    let second = ctx.ask(&sender, &owner, "二つ目").await;
    ctx.ask(&other, &owner, "ほかの人から").await;

    // Blocking removes nothing that is already there: if the sender's other
    // question vanished, the owner would know the two came from one person.
    let block = ctx.block_sender_of_question(&owner, &first.id).await;
    assert_eq!((block.source.as_known(), block.preview.as_str()), (Some(BlockSource::BLOCK_SOURCE_QUESTION), "一つ目"));
    assert_eq!(ctx.inbox(&owner, QuestionFolder::QUESTION_FOLDER_INBOX).await.len(), 3);
    assert_eq!(ctx.counts(&owner).await.inbox, 3);

    // Two blocked items are two blocks, also when one person sent both.
    let again = ctx.block_sender_of_question(&owner, &first.id).await;
    assert_eq!(again.id, block.id, "blocking the same item twice is one block");
    let other_block = ctx.block_sender_of_question(&owner, &second.id).await;
    assert_ne!(other_block.id, block.id);
    let blocks: ListSenderBlocksResponse =
        ctx.call(BOX, "ListSenderBlocks", &owner, &ListSenderBlocksRequest::default()).await.unwrap();
    assert_eq!(blocks.blocks.len(), 2);
    assert_no_trace_of(&sender, SENDER, &blocks, "the list of blocks");
    for block in &blocks.blocks {
        assert_ne!(block.id, sender.id.to_string());
    }

    // The sender is blocked while either block stands.
    let lift = |id: String| UnblockSenderRequest { block_id: id, ..Default::default() };
    let _: UnblockSenderResponse = ctx.call(BOX, "UnblockSender", &owner, &lift(block.id.clone())).await.unwrap();
    ctx.ask(&sender, &owner, "まだブロック中").await;
    assert_eq!(ctx.counts(&owner).await.inbox, 3);
    let _: UnblockSenderResponse = ctx.call(BOX, "UnblockSender", &owner, &lift(other_block.id.clone())).await.unwrap();
    ctx.ask(&sender, &owner, "もう届く").await;
    assert_eq!(ctx.counts(&owner).await.inbox, 4);
    let gone =
        ctx.call::<_, UnblockSenderResponse>(BOX, "UnblockSender", &owner, &lift(block.id.clone())).await.unwrap_err();
    assert_eq!(gone.reason, "BLOCK_NOT_FOUND");

    // Only what was sent to the caller can be blocked.
    let request = BlockSenderRequest {
        target: Some(block_sender_request::Target::QuestionId(first.id.clone())),
        ..Default::default()
    };
    assert_eq!(
        ctx.call::<_, BlockSenderResponse>(BOX, "BlockSender", &other, &request).await.unwrap_err().reason,
        "BLOCK_TARGET_NOT_FOUND"
    );
    assert_eq!(
        ctx.call::<_, BlockSenderResponse>(BOX, "BlockSender", &owner, &BlockSenderRequest::default())
            .await
            .unwrap_err()
            .reason,
        "BLOCK_TARGET_REQUIRED"
    );
}

#[tokio::test]
async fn a_block_outlives_the_account_it_was_made_of() {
    let ctx = start().await;
    let (owner, sender) = (ctx.user("Owner").await, ctx.user(SENDER).await);
    ctx.open_box(&owner, true).await;
    let question = ctx.ask(&sender, &owner, "だれでしょう").await;
    ctx.block_sender_of_question(&owner, &question.id).await;

    ctx.announce("identity.user.deleted", serde_json::json!({ "user_id": sender.id })).await;

    // A block that vanished would tell the owner that the sender left.
    let blocks: ListSenderBlocksResponse =
        ctx.call(BOX, "ListSenderBlocks", &owner, &ListSenderBlocksRequest::default()).await.unwrap();
    assert_eq!(blocks.blocks.len(), 1);
    // The question stays in the box, anonymous, with nobody behind it.
    let inbox = ctx.inbox(&owner, QuestionFolder::QUESTION_FOLDER_INBOX).await;
    assert_eq!(inbox.len(), 1);
    assert!(inbox[0].anonymous && inbox[0].asker.is_unset());
    let sender_left: Option<Uuid> = sqlx::query_scalar("SELECT sender_id FROM ask_questions WHERE id = $1")
        .bind(Uuid::parse_str(&question.id).unwrap())
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(sender_left, None);
}

#[tokio::test]
async fn moderators_see_who_sent_a_question_and_nobody_else_does() {
    let ctx = start().await;
    let (owner, sender, stranger) = (ctx.user("Owner").await, ctx.user(SENDER).await, ctx.user("Stranger").await);
    let moderator = ctx.app.user_with_roles("Moderator", &["moderator"]).await;
    ctx.open_box(&owner, true).await;
    let question = ctx.ask(&sender, &owner, "いやなことを書いた質問").await;
    let request = InspectQuestionRequest { question_id: question.id.clone(), ..Default::default() };

    let seen: InspectQuestionResponse = ctx.call(MODERATION, "InspectQuestion", &moderator, &request).await.unwrap();
    let record = seen.record.as_option().unwrap();
    assert_eq!(record.sender.as_option().expect("moderators see the sender").id, sender.id.to_string());
    assert_eq!(record.recipient.as_option().unwrap().id, owner.id.to_string());
    assert!(!record.signed && !record.sender_banned);
    assert_eq!(seen.text, "いやなことを書いた質問");

    // Everyone else is refused, the owner included.
    for user in [&owner, &sender, &stranger] {
        let refused =
            ctx.call::<_, InspectQuestionResponse>(MODERATION, "InspectQuestion", user, &request).await.unwrap_err();
        assert_eq!((refused.code.as_str(), refused.reason.as_str()), ("permission_denied", "FORBIDDEN"));
    }
    let guest = ctx
        .app
        .call::<_, InspectQuestionResponse>(&format!("{MODERATION}/InspectQuestion"), None, &request)
        .await
        .unwrap_err();
    assert_eq!(guest.code, "unauthenticated");

    // Looking leaves a trace; being refused does not.
    let look = sender_look("question", &question.id, sender.id);
    assert_eq!(ctx.app.looks_of(&moderator), std::slice::from_ref(&look));
    for user in [&owner, &sender, &stranger] {
        assert!(ctx.app.looks_of(user).is_empty());
    }

    // A question its recipient deleted can still be looked up.
    let _: DeleteQuestionResponse = ctx
        .call(
            BOX,
            "DeleteQuestion",
            &owner,
            &DeleteQuestionRequest { question_id: question.id.clone(), ..Default::default() },
        )
        .await
        .unwrap();
    let deleted: InspectQuestionResponse = ctx.call(MODERATION, "InspectQuestion", &moderator, &request).await.unwrap();
    assert!(deleted.removed_at.is_set());
    assert_eq!(deleted.record.as_option().unwrap().sender.as_option().unwrap().id, sender.id.to_string());
    let missing = InspectQuestionRequest { question_id: Uuid::now_v7().to_string(), ..Default::default() };
    assert_eq!(
        ctx.call::<_, InspectQuestionResponse>(MODERATION, "InspectQuestion", &moderator, &missing)
            .await
            .unwrap_err()
            .reason,
        "QUESTION_NOT_FOUND"
    );
    // The deleted one is a look as well; what is not there is none.
    assert_eq!(ctx.app.looks_of(&moderator), [look.clone(), look]);
}

/// What the audit log is told when a moderator is shown who sent something.
fn sender_look(target_type: &'static str, id: &str, sender: Uuid) -> Look {
    let id = Uuid::parse_str(id).unwrap();
    Look::at(LookKind::AskSender, target_type, id, Some(sender)).hiding(hidden_by(id))
}

/// What hides the two people of an item from each other in the audit log.
pub(crate) fn hidden_by(id: Uuid) -> Option<(i32, Uuid)> {
    Some((SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION as i32, id))
}

/// What the audit log is told when the site role opens something sent without a name: nobody.
fn opened_look(target_type: &'static str, id: &str) -> Look {
    let id = Uuid::parse_str(id).unwrap();
    Look::at(LookKind::AskItem, target_type, id, None).hiding(hidden_by(id))
}

#[tokio::test]
async fn the_subject_resolver_names_the_sender_to_nobody_and_staff_leave_a_trace() {
    let ctx = start().await;
    let (owner, sender, stranger) = (ctx.user("Owner").await, ctx.user(SENDER).await, ctx.user("Stranger").await);
    let moderator = ctx.app.user_with_roles("Moderator", &["moderator"]).await;
    ctx.open_box(&owner, true).await;
    let question = ctx.ask(&sender, &owner, "通報される質問").await;
    let subjects = &ctx.app.core.subjects;
    let question_type = SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION;

    // Its recipient can report it, and is told it belongs to nobody.
    let for_owner = subjects.resolve(question_type, &question.id, Some(owner.id)).await.unwrap();
    assert!(for_owner.owner_id.is_nil());
    assert!(!for_owner.interactions_enabled);
    assert_eq!(for_owner.title, "通報される質問");

    // Staff are told the same: site moderation asks for the sender as the hidden owner of a case.
    for _ in 0..2 {
        let role = ctx.app.site_role(&moderator);
        let asked = subjects.resolve_asked_for(question_type, &question.id, Some(moderator.id), &role);
        let for_staff = asked.await.unwrap();
        assert!(for_staff.owner_id.is_nil());
    }
    // Each is told to the audit log, which makes one entry of them, on a day the two people are not told.
    let look = opened_look("question", &question.id);
    assert_eq!(ctx.app.looks_of(&moderator), [look.clone(), look]);
    assert!(ctx.app.looks_of(&owner).is_empty());
    let id = Uuid::parse_str(&question.id).unwrap();
    for (user, party) in [(&owner, true), (&sender, true), (&moderator, false), (&stranger, false)] {
        let involved = tokuly_ask::is_party_for_moderation(&mut ctx.app.core.db.acquire().await.unwrap(), id, user.id)
            .await
            .unwrap();
        assert_eq!(involved, party, "{}", user.handle);
    }
    assert_eq!(
        tokuly_ask::authorship_for_moderation(&ctx.app.core, id).await.unwrap(),
        Authorship::hidden(Some(sender.id))
    );

    // Without an answer there is nothing of its recipient's, for them or for staff.
    for user in [&owner, &moderator] {
        let role = ctx.app.site_role(user);
        let answer =
            subjects.resolve_asked_for(SubjectType::SUBJECT_TYPE_QUESTION, &question.id, Some(user.id), &role).await;
        assert_eq!(answer.unwrap_err().reason, "SUBJECT_NOT_FOUND", "{}", user.handle);
    }

    // Nobody else finds it: not a stranger, not a guest, not its sender, nor
    // whatever resolves it for a moderator without the role being asked.
    for viewer in [Some(stranger.id), None, Some(sender.id), Some(moderator.id)] {
        assert_eq!(
            subjects.resolve(question_type, &question.id, viewer).await.unwrap_err().reason,
            "SUBJECT_NOT_FOUND",
            "{viewer:?}"
        );
    }

    let shown = SubjectType::SUBJECT_TYPE_QUESTION;
    // Once answered in public it is the owner's post, for everyone.
    ctx.answer(&owner, &question.id, "こたえ", AnswerAudience::ANSWER_AUDIENCE_PUBLIC).await;
    for viewer in [Some(owner.id), Some(stranger.id), None, Some(sender.id), Some(moderator.id)] {
        let published = subjects.resolve(shown, &question.id, viewer).await.unwrap();
        assert_eq!(published.owner_id, owner.id, "{viewer:?}");
        assert!(published.interactions_enabled);
    }
    // For a moderator at work too, and that is no look.
    let role = ctx.app.site_role(&moderator);
    let published = subjects.resolve_asked_for(shown, &question.id, Some(moderator.id), &role).await.unwrap();
    assert_eq!((published.owner_id, ctx.app.looks_of(&moderator).len()), (owner.id, 2));

    // Likes and comments are counted on the question.
    subjects.counter_changed(shown, Uuid::parse_str(&question.id).unwrap(), "like_count", 2).await.unwrap();
    subjects.counter_changed(shown, Uuid::parse_str(&question.id).unwrap(), "comment_count", 1).await.unwrap();
    let page: GetQuestionResponse = ctx.call(BOX, "GetQuestion", &stranger, &question_id(&question.id)).await.unwrap();
    let shown = page.question.as_option().unwrap();
    assert_eq!((shown.like_count, shown.comment_count), (2, 1));
}

#[tokio::test]
async fn a_moderator_is_an_ordinary_owner_of_their_own_box() {
    let ctx = start().await;
    let sender = ctx.user(SENDER).await;
    let moderator = ctx.app.user_with_roles("Moderator", &["moderator"]).await;
    ctx.open_box(&moderator, true).await;
    let question = ctx.ask(&sender, &moderator, "モデレーターへの質問").await;

    // Through the generic domains a moderator sees a question sent to
    // themselves like any recipient does: owned by nobody, nothing recorded.
    let own = ctx
        .app
        .core
        .subjects
        .resolve_asked_for(
            SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION,
            &question.id,
            Some(moderator.id),
            &ctx.app.site_role(&moderator),
        )
        .await
        .unwrap();
    assert!(own.owner_id.is_nil());
    assert!(ctx.app.looks_of(&moderator).is_empty());
    assert_no_trace_of(
        &sender,
        SENDER,
        &ctx.json(BOX, "ListInbox", &moderator, &ListInboxRequest::default()).await,
        "a moderator's own inbox",
    );
    // Nor do the staff tools open it for them: a moderator does not look up
    // who wrote to them, or what they wrote themselves.
    let other_box = ctx.user("Owner").await;
    ctx.open_box(&other_box, true).await;
    let own_words = ctx.ask(&moderator, &other_box, "モデレーターが書いた質問").await;
    for id in [&question.id, &own_words.id] {
        let request = InspectQuestionRequest { question_id: id.clone(), ..Default::default() };
        let refused = ctx
            .call::<_, InspectQuestionResponse>(MODERATION, "InspectQuestion", &moderator, &request)
            .await
            .unwrap_err();
        assert_eq!((refused.code.as_str(), refused.reason.as_str()), ("permission_denied", "CONFLICT_OF_INTEREST"));
    }
    assert!(ctx.app.looks_of(&moderator).is_empty(), "a refused lookup revealed nothing and records nothing");
    // A colleague can.
    let colleague = ctx.app.user_with_roles("Colleague", &["moderator"]).await;
    let request = InspectQuestionRequest { question_id: question.id.clone(), ..Default::default() };
    let seen: InspectQuestionResponse = ctx.call(MODERATION, "InspectQuestion", &colleague, &request).await.unwrap();
    assert_eq!(seen.record.as_option().unwrap().sender.as_option().unwrap().id, sender.id.to_string());
}

#[tokio::test]
async fn a_withdrawn_question_can_still_be_blocked_and_reported() {
    let ctx = start().await;
    let (owner, sender) = (ctx.user("Owner").await, ctx.user(SENDER).await);
    let moderator = ctx.app.user_with_roles("Moderator", &["moderator"]).await;
    ctx.open_box(&owner, true).await;
    let abuse = ctx.ask(&sender, &owner, "ひどいことを書いて、すぐ消す").await;
    // The owner has it on screen when its sender takes it back.
    let withdraw = WithdrawQuestionRequest { question_id: abuse.id.clone(), ..Default::default() };
    let _: WithdrawQuestionResponse = ctx.call(BOX, "WithdrawQuestion", &sender, &withdraw).await.unwrap();
    assert!(ctx.inbox(&owner, QuestionFolder::QUESTION_FOLDER_INBOX).await.is_empty());

    // Reporting still works: for its recipient it resolves, owned by nobody.
    let subjects = &ctx.app.core.subjects;
    let question_type = SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION;
    let for_owner = subjects.resolve(question_type, &abuse.id, Some(owner.id)).await.unwrap();
    assert!(for_owner.owner_id.is_nil() && !for_owner.interactions_enabled);
    assert_eq!(for_owner.title, "ひどいことを書いて、すぐ消す");
    // And the report reaches the account that wrote it, as the hidden owner of its case.
    let role = ctx.app.site_role(&moderator);
    let reported = subjects.resolve_asked_for(question_type, &abuse.id, Some(moderator.id), &role).await.unwrap();
    assert!(reported.owner_id.is_nil());
    let id = Uuid::parse_str(&abuse.id).unwrap();
    assert_eq!(
        tokuly_ask::authorship_for_moderation(&ctx.app.core, id).await.unwrap(),
        Authorship::hidden(Some(sender.id))
    );
    assert_eq!(
        subjects.resolve(question_type, &abuse.id, Some(sender.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND",
        "its sender has nothing to look at"
    );

    // So does blocking: the next question from that sender is not kept.
    let block = ctx.block_sender_of_question(&owner, &abuse.id).await;
    assert_eq!(block.preview, "ひどいことを書いて、すぐ消す");
    assert_no_trace_of(&sender, SENDER, &block, "the block");
    let again = AskQuestionRequest { user: owner.id.to_string(), text: "もう一回".into(), ..Default::default() };
    let _: AskQuestionResponse = ctx.call(BOX, "AskQuestion", &sender, &again).await.unwrap();
    ctx.deliver().await;
    assert_eq!(ctx.counts(&owner).await.inbox, 0, "withdrawing did not keep the sender unblockable");

    // The same after the owner deleted a question themselves.
    let other = ctx.user("Other").await;
    let deleted = ctx.ask(&other, &owner, "消したあとで通報したくなった質問").await;
    let delete = DeleteQuestionRequest { question_id: deleted.id.clone(), ..Default::default() };
    let _: DeleteQuestionResponse = ctx.call(BOX, "DeleteQuestion", &owner, &delete).await.unwrap();
    assert!(subjects.resolve(question_type, &deleted.id, Some(owner.id)).await.unwrap().owner_id.is_nil());
    ctx.block_sender_of_question(&owner, &deleted.id).await;

    // What did not reach the owner yet cannot be blocked or reported.
    let third = ctx.user("Third").await;
    let on_its_way = ctx.try_ask(&third, &owner, "まだ途中", false).await.unwrap();
    let request = BlockSenderRequest {
        target: Some(block_sender_request::Target::QuestionId(on_its_way.id.clone())),
        ..Default::default()
    };
    assert_eq!(
        ctx.call::<_, BlockSenderResponse>(BOX, "BlockSender", &owner, &request).await.unwrap_err().reason,
        "BLOCK_TARGET_NOT_FOUND"
    );
    assert_eq!(
        subjects.resolve(question_type, &on_its_way.id, Some(owner.id)).await.unwrap_err().reason,
        "SUBJECT_NOT_FOUND"
    );
}

#[tokio::test]
async fn a_question_is_not_in_the_box_before_it_is_delivered() {
    let ctx = start().await;
    let (owner, sender) = (ctx.user("Owner").await, ctx.user(SENDER).await);
    ctx.open_box(&owner, true).await;
    let sent = ctx.try_ask(&sender, &owner, "まだ途中", false).await.unwrap();
    assert!(ctx.inbox(&owner, QuestionFolder::QUESTION_FOLDER_INBOX).await.is_empty());
    assert_eq!(ctx.counts(&owner).await.inbox, 0);
    assert_eq!(
        ctx.call::<_, GetQuestionResponse>(BOX, "GetQuestion", &owner, &question_id(&sent.id))
            .await
            .unwrap_err()
            .reason,
        "QUESTION_NOT_FOUND"
    );
    // The sender has it in their list from the start.
    assert_eq!(ctx.asked(&sender).await.len(), 1);

    let events = ctx.deliver().await;
    assert_eq!(ctx.counts(&owner).await.inbox, 1);
    // Handling the same event again changes nothing and tells nobody twice.
    ctx.handle(&events).await;
    assert_eq!(ctx.counts(&owner).await.inbox, 1);
    assert_eq!(ctx.notifications_for(owner.id, "ask.question").await.len(), 1);
}

#[tokio::test]
async fn an_old_unanswered_question_leaves_the_senders_list_whatever_became_of_it() {
    let ctx = start().await;
    let (owner, sender) = (ctx.user("Owner").await, ctx.user(SENDER).await);
    ctx.open_box(&owner, true).await;
    let deleted = ctx.ask(&sender, &owner, "消された質問").await;
    let ignored = ctx.ask(&sender, &owner, "届くけど放置").await;
    let answered = ctx.ask(&sender, &owner, "答えてもらえる").await;
    ctx.answer(&owner, &answered.id, "こたえ", AnswerAudience::ANSWER_AUDIENCE_PUBLIC).await;
    let delete = DeleteQuestionRequest { question_id: deleted.id.clone(), ..Default::default() };
    let _: DeleteQuestionResponse = ctx.call(BOX, "DeleteQuestion", &owner, &delete).await.unwrap();
    assert_eq!(ctx.asked(&sender).await.len(), 3, "the sender does not see that one was deleted");

    // Half a year later (the retention).
    sqlx::query(
        "UPDATE ask_questions SET created_at = created_at - interval '181 days',
                removed_at = removed_at - interval '181 days' WHERE owner_id = $1",
    )
    .bind(owner.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    let left: Vec<String> = ctx.asked(&sender).await.into_iter().map(|q| q.text).collect();
    assert_eq!(left, ["答えてもらえる"], "answered questions stay; the others aged out alike");
    for id in [&deleted.id, &ignored.id] {
        let gone = ctx.call::<_, GetQuestionResponse>(BOX, "GetQuestion", &sender, &question_id(id)).await.unwrap_err();
        assert_eq!(gone.reason, "QUESTION_NOT_FOUND", "by ID neither is found, though one of them is still in the box");
    }
    assert_eq!(ctx.counts(&owner).await.inbox, 1, "the owner still has what reached them");

    // The purge erases what was only kept for moderators.
    ctx.ask.purge().await.unwrap();
    let kept: Vec<Uuid> = sqlx::query_scalar("SELECT id FROM ask_questions WHERE owner_id = $1 ORDER BY id")
        .bind(owner.id)
        .fetch_all(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(kept.iter().map(Uuid::to_string).collect::<Vec<_>>(), [ignored.id, answered.id]);
}

/// What is on the page for friends is opened by the role alone; the look is at
/// whoever's page it is on, and names no sender.
#[tokio::test]
async fn a_moderator_reading_an_answer_for_friends_is_on_record() {
    let ctx = start().await;
    let (owner, sender, friend) = (ctx.user("Owner").await, ctx.user(SENDER).await, ctx.user("Friend").await);
    let moderator = ctx.app.user_with_roles("Moderator", &["moderator"]).await;
    ctx.befriend(&owner, &friend).await;
    ctx.open_box(&owner, true).await;
    let question = ctx.ask(&sender, &owner, "ともだちに").await;
    ctx.answer(&owner, &question.id, "ともだちへのこたえ", AnswerAudience::ANSWER_AUDIENCE_FRIENDS).await;
    let subjects = &ctx.app.core.subjects;
    let kind = SubjectType::SUBJECT_TYPE_QUESTION;
    assert!(subjects.resolve(kind, &question.id, Some(moderator.id)).await.is_err());

    let role = ctx.app.site_role(&moderator);
    let seen = subjects.resolve_asked_for(kind, &question.id, Some(moderator.id), &role).await.unwrap();
    assert_eq!(seen.owner_id, owner.id);
    let look = Look::at(LookKind::AskItem, "question", Uuid::parse_str(&question.id).unwrap(), Some(owner.id));
    assert_eq!(ctx.app.looks_of(&moderator), [look]);
    // A moderator who is a friend reads it as one.
    ctx.befriend(&owner, &moderator).await;
    let role = ctx.app.site_role(&moderator);
    subjects.resolve_asked_for(kind, &question.id, Some(moderator.id), &role).await.unwrap();
    assert_eq!(ctx.app.looks_of(&moderator).len(), 1);
}

/// One ID, two authors: whatever its recipient does with a question, what they got is nobody's to anyone who asks and
/// what they wrote is theirs.
#[tokio::test]
async fn what_was_asked_and_what_was_answered_are_two_subjects() {
    let ctx = start().await;
    let (owner, sender, reader) = (ctx.user("Owner").await, ctx.user(SENDER).await, ctx.user("Reader").await);
    let moderator = ctx.app.user_with_roles("Moderator", &["moderator"]).await;
    ctx.open_box(&owner, true).await;
    let subjects = &ctx.app.core.subjects;
    let (answer, received) = (SubjectType::SUBJECT_TYPE_QUESTION, SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION);
    for (audience, public) in
        [(AnswerAudience::ANSWER_AUDIENCE_PRIVATE, false), (AnswerAudience::ANSWER_AUDIENCE_PUBLIC, true)]
    {
        let question = ctx.ask(&sender, &owner, "きらい").await;
        ctx.answer(&owner, &question.id, "わたしも", audience).await;
        for (viewer, sees_answer, sees_received) in
            [(&owner, true, true), (&moderator, true, true), (&sender, true, false), (&reader, public, false)]
        {
            let role = if viewer.id == moderator.id { ctx.app.site_role(viewer) } else { SiteRole::default() };
            let seen = async |kind| {
                subjects.resolve_asked_for(kind, &question.id, Some(viewer.id), &role).await.ok().map(|info| {
                    assert_eq!(info.interactions_enabled, kind == answer && public);
                    info.owner_id
                })
            };
            assert_eq!(seen(answer).await, sees_answer.then_some(owner.id), "{public} {}", viewer.handle);
            assert_eq!(seen(received).await, sees_received.then_some(Uuid::nil()), "{public} {}", viewer.handle);
        }
        // Nobody comes across what was sent to one person.
        let id: Uuid = question.id.parse().unwrap();
        assert!(subjects.seen_among(received, &[id], Some(owner.id)).await.unwrap().is_empty());
        assert_eq!(subjects.seen_among(answer, &[id], Some(owner.id)).await.unwrap()[&id], owner.id);
    }

    // Who asks for it without the role has nothing written down about its sender.
    let question = ctx.ask(&sender, &owner, "きらい").await;
    let role = SiteRole::default();
    for viewer in [Some(reader.id), Some(sender.id), Some(owner.id), None] {
        let _ = subjects.resolve_asked_for(received, &question.id, viewer, &role).await;
    }
    let written: i64 = sqlx::query_scalar("SELECT count(*) FROM ask_moderated WHERE item_id = $1::uuid")
        .bind(&question.id)
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(written, 0);
}
