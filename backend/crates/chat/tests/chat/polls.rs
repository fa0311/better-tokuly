//! Polls in a conversation: asked like any message, voted in by its members, private, and gone with their message.
use crate::common;

use common::*;
use futures::future::join_all;
use tokuly_core::events::Event;
use tokuly_proto::{
    chat::{chat_event::Event as Push, *},
    common::{Poll, PollInput, SubjectType},
};
use tokuly_testkit::TestUser;
use uuid::Uuid;

fn ask(conversation_id: &str, question: &str, choices: &[&str]) -> SendMessageRequest {
    SendMessageRequest {
        conversation_id: conversation_id.to_owned(),
        client_id: client_id(),
        text: question.to_owned(),
        poll: PollInput {
            choices: choices.iter().map(|&choice| choice.to_owned()).collect(),
            duration_seconds: 3600,
            ..Default::default()
        }
        .into(),
        ..Default::default()
    }
}

fn pick(message_id: &str, choices: &[i32]) -> VotePollRequest {
    VotePollRequest { message_id: message_id.to_owned(), choices: choices.to_vec(), ..Default::default() }
}

fn counts(poll: &Poll) -> (Vec<i64>, i64, Vec<i32>) {
    (poll.choices.iter().map(|choice| choice.votes).collect(), poll.voter_count, poll.my_choices.clone())
}

impl Ctx {
    async fn ask(&self, sender: &TestUser, conversation_id: &str, question: &str, choices: &[&str]) -> Message {
        self.send(sender, &ask(conversation_id, question, choices))
            .await
            .expect("ask")
            .message
            .as_option()
            .unwrap()
            .clone()
    }

    async fn vote(&self, voter: &TestUser, message_id: &str, choices: &[i32]) -> Poll {
        let voted: VotePollResponse =
            self.call("Message", "VotePoll", voter, &pick(message_id, choices)).await.expect("vote");
        voted.poll.as_option().unwrap().clone()
    }

    async fn vote_reason(&self, voter: &TestUser, message_id: &str, choices: &[i32]) -> String {
        self.reason("Message", "VotePoll", voter, &pick(message_id, choices)).await
    }

    async fn is_kept(&self, poll: &Message) -> bool {
        sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM polls WHERE id = $1)")
            .bind(poll.id.parse::<Uuid>().unwrap())
            .fetch_one(&self.app.core.db)
            .await
            .unwrap()
    }
}

fn close(message_id: &str) -> ClosePollRequest {
    ClosePollRequest { message_id: message_id.to_owned(), ..Default::default() }
}

#[tokio::test]
async fn friends_vote_change_their_vote_and_take_it_back() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.ask(&taro, &direct.id, "どこ行く？", &["海", "山"]).await;
    assert_eq!((message.kind.as_known(), message.text.as_str()), (Some(MessageKind::MESSAGE_KIND_POLL), "どこ行く？"));

    let mut hers = ctx.listen(&hanako).await;
    let mut his = ctx.listen(&taro).await;
    assert_eq!(counts(&ctx.vote(&hanako, &message.id, &[1]).await), (vec![0, 1], 1, vec![1]));
    assert_eq!(counts(&ctx.vote(&hanako, &message.id, &[0]).await), (vec![1, 0], 1, vec![0]));
    assert_eq!(counts(&ctx.message(&hanako, &message.id).await.poll), (vec![1, 0], 1, vec![0]));
    assert_eq!(
        counts(&ctx.message(&taro, &message.id).await.poll),
        (vec![1, 0], 1, vec![]),
        "whose it was is not said"
    );
    // The voter's devices are told what they voted for, the others only the counts.
    let changes = |events: Vec<Push>| -> Vec<(bool, i32, Vec<i32>)> {
        let changed = |event| match event {
            Push::PollChanged(change) => Some((change.yours, change.poll.revision, change.poll.my_choices.clone())),
            _ => None,
        };
        events.into_iter().filter_map(changed).collect()
    };
    assert_eq!(changes(ctx.events(&mut hers).await), vec![(true, 1, vec![1]), (true, 2, vec![0])]);
    assert_eq!(changes(ctx.events(&mut his).await), vec![(false, 1, vec![]), (false, 2, vec![])]);

    assert_eq!(counts(&ctx.vote(&hanako, &message.id, &[]).await), (vec![0, 0], 0, vec![]));
    assert_eq!(counts(&ctx.vote(&hanako, &message.id, &[]).await), (vec![0, 0], 0, vec![]), "twice is the same");
    assert_eq!(ctx.vote_reason(&hanako, &message.id, &[0, 1]).await, "INVALID_CHOICE");
    assert_eq!(ctx.vote_reason(&hanako, &message.id, &[2]).await, "INVALID_CHOICE");
    let text = ctx.text(&taro, &direct.id, "海がいい").await;
    assert_eq!(ctx.vote_reason(&hanako, &text.id, &[0]).await, "POLL_NOT_FOUND");
    let stranger = ctx.app.user("stranger").await;
    assert_eq!(ctx.vote_reason(&stranger, &message.id, &[0]).await, "MESSAGE_NOT_FOUND");
}

#[tokio::test]
async fn a_poll_is_a_message_of_its_own_with_an_optional_question() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    assert_eq!(ctx.ask(&taro, &direct.id, "", &["海", "山"]).await.text, "");
    let refused = async |request: SendMessageRequest| ctx.send(&taro, &request).await.unwrap_err().reason;
    assert_eq!(refused(ask(&direct.id, "", &["海"])).await, "POLL_INVALID");
    let with_photo = SendMessageRequest {
        attachment_asset_ids: vec![ctx.photo(&taro).await],
        ..ask(&direct.id, "", &["海", "山"])
    };
    assert_eq!(refused(with_photo).await, "MESSAGE_CONTENT_CONFLICT");
}

#[tokio::test]
async fn votes_at_once_are_all_counted_and_one_person_has_one() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("旅行", 5).await;
    let message = ctx.ask(&owner, &group.id, "いつ？", &["土", "日"]).await;
    join_all(members.iter().map(|member| ctx.vote(member, &message.id, &[1]))).await;
    join_all((0..6).map(|i| ctx.vote(&owner, &message.id, if i % 2 == 0 { &[0] } else { &[1] }))).await;
    let (votes, voters, mine) = counts(&ctx.message(&owner, &message.id).await.poll);
    assert_eq!((votes.iter().sum::<i64>(), voters), (6, 6));
    assert_eq!(votes[mine[0] as usize], if mine == [0] { 1 } else { 6 });
}

#[tokio::test]
async fn who_asked_and_the_groups_managers_end_a_poll() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("旅行", 2).await;
    let [asker, other] = members.as_slice() else { panic!("two members") };
    let message = ctx.ask(asker, &group.id, "いつ？", &["土", "日"]).await;
    ctx.vote(other, &message.id, &[1]).await;
    assert_eq!(ctx.reason("Message", "ClosePoll", other, &close(&message.id)).await, "NOT_ALLOWED");
    let ended: ClosePollResponse = ctx.call("Message", "ClosePoll", asker, &close(&message.id)).await.unwrap();
    assert!(ended.poll.closed && ended.poll.choices[1].votes == 1);
    assert_eq!(ctx.vote_reason(other, &message.id, &[0]).await, "POLL_CLOSED");
    let second = ctx.ask(asker, &group.id, "どこ？", &["海", "山"]).await;
    let ended: ClosePollResponse = ctx.call("Message", "ClosePoll", &owner, &close(&second.id)).await.unwrap();
    assert!(ended.poll.closed);

    // Nor does it take one after its time.
    let timed = ctx.ask(asker, &group.id, "", &["a", "b"]).await;
    assert!(!timed.poll.closed && timed.poll.ends_at.is_set());
    sqlx::query("UPDATE polls SET ends_at = now() - interval '1 second' WHERE id = $1")
        .bind(timed.id.parse::<Uuid>().unwrap())
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(ctx.vote_reason(other, &timed.id, &[0]).await, "POLL_CLOSED");
    assert!(ctx.message(other, &timed.id).await.poll.closed);
}

#[tokio::test]
async fn a_poll_goes_with_its_message_and_a_report_still_has_its_choices() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.ask(&taro, &direct.id, "だれがきらい？", &["A", "B"]).await;
    ctx.vote(&hanako, &message.id, &[0]).await;
    let reported = async || {
        let subjects = &ctx.app.core.subjects;
        let kind = SubjectType::SUBJECT_TYPE_CHAT_MESSAGE;
        subjects.resolve_for_report(kind, &message.id, Some(hanako.id)).await.unwrap().title
    };
    assert_eq!(reported().await, "📊 だれがきらい？ ［A］ ［B］");
    let request = DeleteMessageRequest { message_id: message.id.clone(), ..Default::default() };
    let _: DeleteMessageResponse = ctx.call("Message", "DeleteMessage", &taro, &request).await.unwrap();
    assert!(ctx.message(&hanako, &message.id).await.poll.is_unset());
    assert!(!ctx.is_kept(&message).await);
    assert_eq!(reported().await, "📊 だれがきらい？ ［A］ ［B］");
    assert_eq!(ctx.vote_reason(&hanako, &message.id, &[0]).await, "MESSAGE_NOT_FOUND");
}

#[tokio::test]
async fn an_erased_account_leaves_no_vote_and_the_counts_stand() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let direct = ctx.direct(&taro, &hanako).await;
    let message = ctx.ask(&taro, &direct.id, "どこ？", &["海", "山"]).await;
    ctx.vote(&hanako, &message.id, &[1]).await;
    let exporter = ctx.app.core.exporters.all().into_iter().find(|one| one.name() == "chat").unwrap();
    assert_eq!(exporter.export(taro.id).await.unwrap()["polls"][0]["choices"], serde_json::json!(["海", "山"]));
    assert_eq!(exporter.export(hanako.id).await.unwrap()["poll_votes"][0]["choices"], serde_json::json!(["山"]));

    let gone = |user: &TestUser| Event {
        id: Uuid::now_v7(),
        topic: "identity.user.deleted".to_owned(),
        actor_id: None,
        occurred_at: chrono::Utc::now(),
        data: serde_json::json!({ "user_id": user.id }),
    };
    ctx.chat.handle_event(&gone(&hanako)).await.unwrap();
    let votes: i64 = sqlx::query_scalar("SELECT count(*) FROM poll_votes WHERE poll_id = $1")
        .bind(message.id.parse::<Uuid>().unwrap())
        .fetch_one(&ctx.app.core.db)
        .await
        .unwrap();
    assert_eq!(votes, 0);
    assert_eq!(counts(&ctx.message(&taro, &message.id).await.poll), (vec![0, 1], 1, vec![]));
    // Nobody is left: the conversation goes, and its polls.
    ctx.chat.handle_event(&gone(&taro)).await.unwrap();
    assert!(!ctx.is_kept(&message).await);
}
