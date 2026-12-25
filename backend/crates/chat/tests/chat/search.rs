//! `MessageService.SearchAllMessages`: what is found across the caller's
//! conversations, and what is never found because `ListMessages` would not
//! show it to them.
use tokuly_media::Looks;
use tokuly_proto::{chat::*, common::PageRequest};
use tokuly_testkit::TestUser;

use crate::common::*;

fn query(text: &str) -> SearchAllMessagesRequest {
    SearchAllMessagesRequest { query: text.to_owned(), ..Default::default() }
}

fn page(text: &str, limit: i32, cursor: &str) -> SearchAllMessagesRequest {
    SearchAllMessagesRequest {
        page: PageRequest { limit, cursor: cursor.to_owned(), ..Default::default() }.into(),
        ..query(text)
    }
}

/// The texts of the hits, by conversation, in the order of the answer.
fn found(response: &SearchAllMessagesResponse) -> Vec<(&str, Vec<&str>)> {
    response
        .conversations
        .iter()
        .map(|hits| {
            (hits.conversation.id.as_str(), hits.messages.iter().map(|message| message.text.as_str()).collect())
        })
        .collect()
}

fn nothing() -> Vec<(&'static str, Vec<&'static str>)> {
    Vec::new()
}

impl Ctx {
    async fn search_all(&self, user: &TestUser, request: &SearchAllMessagesRequest) -> SearchAllMessagesResponse {
        self.call("Message", "SearchAllMessages", user, request).await.expect("search all messages")
    }

    /// Finds `text` for `user`, and checks that every hit is a message
    /// `ListMessages` shows them in that conversation.
    async fn found_for(&self, user: &TestUser, text: &str) -> Vec<(String, Vec<String>)> {
        let response = self.search_all(user, &query(text)).await;
        for hits in &response.conversations {
            let listed = self.latest(user, &hits.conversation.id).await;
            for message in &hits.messages {
                let shown = listed.iter().find(|listed| listed.id == message.id).expect("a hit is listed");
                assert_eq!(shown.text, message.text);
                assert_eq!(message.conversation_id, hits.conversation.id);
            }
        }
        found(&response)
            .into_iter()
            .map(|(id, texts)| (id.to_owned(), texts.into_iter().map(str::to_owned).collect()))
            .collect()
    }

    async fn finds_nothing(&self, user: &TestUser, text: &str, why: &str) {
        assert_eq!(found(&self.search_all(user, &query(text)).await), nothing(), "{why}");
    }

    async fn delete(&self, user: &TestUser, message: &Message) {
        let request = DeleteMessageRequest { message_id: message.id.clone(), ..Default::default() };
        let _: DeleteMessageResponse = self.call("Message", "DeleteMessage", user, &request).await.expect("delete");
    }

    async fn hide(&self, user: &TestUser, conversation_id: &str, clear_history: bool) {
        let request = HideConversationRequest {
            conversation_id: conversation_id.to_owned(),
            clear_history,
            ..Default::default()
        };
        let _: HideConversationResponse =
            self.call("Conversation", "HideConversation", user, &request).await.expect("hide");
    }

    async fn answer_request(&self, user: &TestUser, conversation_id: &str, accept: bool) {
        let request =
            RespondToRequestRequest { conversation_id: conversation_id.to_owned(), accept, ..Default::default() };
        let _: RespondToRequestResponse =
            self.call("Conversation", "RespondToRequest", user, &request).await.expect("respond");
    }
}

#[tokio::test]
async fn every_conversation_of_the_caller_is_searched_and_nobody_elses() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let jiro = ctx.app.user("jiro").await;
    ctx.befriend(&taro, &jiro).await;
    let direct = ctx.direct(&taro, &hanako).await;
    let group = ctx.group(&taro, "旅行", &[&hanako, &jiro]).await;
    let private = ctx.direct(&taro, &jiro).await;

    ctx.text(&taro, &direct.id, "温泉に行きたい").await;
    ctx.text(&hanako, &group.id, "箱根の温泉はどう").await;
    ctx.text(&jiro, &private.id, "二人だけで温泉の相談").await;
    ctx.text(&jiro, &group.id, "いいね").await;

    // The conversation with the newest hit first, each with its hits.
    assert_eq!(
        ctx.found_for(&hanako, "温泉").await,
        vec![
            (group.id.clone(), vec!["箱根の温泉はどう".to_owned()]),
            (direct.id.clone(), vec!["温泉に行きたい".to_owned()]),
        ],
        "a conversation of two others is not found"
    );
    let taros: Vec<String> = ctx.found_for(&taro, "温泉").await.into_iter().map(|(id, _)| id).collect();
    assert_eq!(taros, vec![private.id.clone(), group.id.clone(), direct.id.clone()]);

    // Each hit carries its conversation as the caller sees it.
    let response = ctx.search_all(&hanako, &query("温泉")).await;
    assert_eq!(response.conversations[0].conversation.name, "旅行");
    assert_eq!(response.conversations[0].count, 1);
    assert!(response.conversations[1].conversation.viewer.is_set());

    let outsider = ctx.app.user("outsider").await;
    ctx.finds_nothing(&outsider, "温泉", "someone in none of them").await;
}

#[tokio::test]
async fn matching_is_that_of_the_search_in_one_conversation() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let texts = [
        "渋谷でランチしよう",
        "Shibuya LUNCH sounds great",
        "セールで100%オフだって",
        "犬がかわいい",
        "誕生日おめでとう🎂",
        "file_name.txt",
        "ÉCOLE",
        "改行\nのあと",
    ];
    for text in texts {
        ctx.text(&taro, &conversation.id, text).await;
    }
    let one = |text: &str| SearchMessagesRequest {
        conversation_id: conversation.id.clone(),
        query: text.to_owned(),
        ..Default::default()
    };
    for (text, expected) in [
        ("渋谷", vec![texts[0]]),
        ("ラン", vec![texts[0]]),
        ("lunch", vec![texts[1]]),
        ("LuNcH SOUNDS", vec![texts[1]]),
        ("0%", vec![texts[2]]),
        ("e_n", vec![texts[5]]),
        ("e%n", vec![]),
        ("犬", vec![texts[3]]),
        ("🎂", vec![texts[4]]),
        ("école", vec![texts[6]]),
        ("行\nの", vec![texts[7]]),
        ("谷渋", vec![]),
        ("渋谷で朝食", vec![]),
    ] {
        let all = ctx.search_all(&hanako, &query(text)).await;
        let all: Vec<&str> = found(&all).into_iter().flat_map(|(_, texts)| texts).collect();
        assert_eq!(all, expected, "{text:?} everywhere");
        let one: SearchMessagesResponse = ctx.call("Message", "SearchMessages", &hanako, &one(text)).await.unwrap();
        let one: Vec<&str> = one.messages.iter().map(|message| message.text.as_str()).collect();
        assert_eq!(one, expected, "{text:?} in the conversation");
    }
}

#[tokio::test]
async fn an_old_message_is_found_past_the_newest_ones() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let old = ctx.text(&taro, &conversation.id, "合言葉はひまわり").await;
    // More than what is read before the index is asked (search.rs), of any of its stages.
    sqlx::query(
        "INSERT INTO chat_messages (id, conversation_id, seq, sender_id, kind, text, client_id)
         SELECT gen_random_uuid(), x.conversation_id, x.seq + n, x.sender_id, x.kind, 'おはよう' || n, gen_random_uuid()
         FROM chat_messages x, generate_series(1, 1100) n WHERE x.id = $1::uuid",
    )
    .bind(&old.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    sqlx::query("UPDATE chat_conversations SET last_seq = last_seq + 1100 WHERE id = $1::uuid")
        .bind(&conversation.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();

    for text in ["ひまわり", "合言葉", "まわ"] {
        let response = ctx.search_all(&hanako, &query(text)).await;
        assert_eq!(found(&response), vec![(conversation.id.as_str(), vec!["合言葉はひまわり"])], "{text}");
        assert_eq!(response.conversations[0].count, 1);
        let request = SearchMessagesRequest {
            conversation_id: conversation.id.clone(),
            query: text.into(),
            ..Default::default()
        };
        let one: SearchMessagesResponse = ctx.call("Message", "SearchMessages", &hanako, &request).await.unwrap();
        assert_eq!(one.messages.len(), 1, "{text}");
    }
    // One kana is not in the index: the one conversation is read through.
    let request =
        SearchMessagesRequest { conversation_id: conversation.id.clone(), query: "ひ".into(), ..Default::default() };
    let one: SearchMessagesResponse = ctx.call("Message", "SearchMessages", &hanako, &request).await.unwrap();
    assert_eq!(one.messages.len(), 1);

    // Every page of one conversation's hits, across what was read and what was looked up.
    let mut cursor = String::new();
    let mut seqs = Vec::new();
    loop {
        let request = SearchMessagesRequest {
            conversation_id: conversation.id.clone(),
            query: "おはよう".into(),
            page: PageRequest { limit: 50, cursor, ..Default::default() }.into(),
            ..Default::default()
        };
        let response: SearchMessagesResponse = ctx.call("Message", "SearchMessages", &hanako, &request).await.unwrap();
        seqs.extend(response.messages.iter().map(|message| message.seq));
        if !response.page.has_more {
            break;
        }
        cursor = response.page.next_cursor.clone();
    }
    assert_eq!(seqs.len(), 1100);
    assert!(seqs.windows(2).all(|pair| pair[0] > pair[1]), "newest first, none twice");
}

#[tokio::test]
async fn someone_who_joined_later_does_not_find_what_was_said_before() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("部活", 1).await;
    ctx.text(&owner, &group.id, "秘密の作戦会議").await;
    let late = ctx.app.user("late").await;
    ctx.befriend(&owner, &late).await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![late.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &owner, &add).await.unwrap();

    ctx.finds_nothing(&late, "作戦", "said before they joined").await;
    assert_eq!(ctx.found_for(&members[0], "作戦").await.len(), 1);
    ctx.text(&owner, &group.id, "作戦は変更").await;
    assert_eq!(ctx.found_for(&late, "作戦").await, vec![(group.id.clone(), vec!["作戦は変更".to_owned()])]);
    assert_eq!(ctx.search_all(&late, &query("作戦")).await.conversations[0].count, 1, "nor counted");
    assert_eq!(ctx.search_all(&members[0], &query("作戦")).await.conversations[0].count, 2);
}

#[tokio::test]
async fn a_hit_quotes_nothing_from_before_its_reader_joined() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("引用", 1).await;
    let old = ctx.text(&owner, &group.id, "引っこしの本当の理由").await;
    let late = ctx.app.user("late").await;
    ctx.befriend(&owner, &late).await;
    let add = AddMembersRequest {
        conversation_id: group.id.clone(),
        user_ids: vec![late.id.to_string()],
        ..Default::default()
    };
    let _: AddMembersResponse = ctx.call("Conversation", "AddMembers", &owner, &add).await.unwrap();
    let reply = SendMessageRequest {
        conversation_id: group.id.clone(),
        client_id: client_id(),
        text: "それは内緒だよ".into(),
        reply_to_message_id: old.id.clone(),
        ..Default::default()
    };
    ctx.send(&members[0], &reply).await.unwrap();

    let seen = ctx.search_all(&members[0], &query("内緒")).await;
    assert_eq!(seen.conversations[0].messages[0].reply_to.text, "引っこしの本当の理由");
    let seen = ctx.search_all(&late, &query("内緒")).await;
    let quote = &seen.conversations[0].messages[0].reply_to;
    assert!(quote.unavailable && quote.text.is_empty(), "{quote:?}");
    ctx.finds_nothing(&late, "本当の理由", "neither by the quoted words").await;
}

#[tokio::test]
async fn a_group_is_not_searched_by_who_holds_its_invite_or_waits_to_be_let_in() {
    let ctx = start().await;
    let (group, owner, _) = ctx.group_of("招待", 1).await;
    ctx.text(&owner, &group.id, "合宿の行き先").await;
    let approval =
        UpdateGroupRequest { conversation_id: group.id.clone(), join_approval: Some(true), ..Default::default() };
    let _: UpdateGroupResponse = ctx.call("Conversation", "UpdateGroup", &owner, &approval).await.unwrap();
    let make = CreateGroupInviteRequest { conversation_id: group.id.clone(), ..Default::default() };
    let made: CreateGroupInviteResponse = ctx.call("GroupInvite", "CreateGroupInvite", &owner, &make).await.unwrap();
    let guest = ctx.app.user("guest").await;

    let look = PreviewGroupInviteRequest { code: made.invite.code.clone(), ..Default::default() };
    let _: PreviewGroupInviteResponse = ctx.call("GroupInvite", "PreviewGroupInvite", &guest, &look).await.unwrap();
    ctx.finds_nothing(&guest, "合宿", "they looked at the invite").await;
    let join = JoinGroupByInviteRequest { code: made.invite.code.clone(), ..Default::default() };
    let asked: JoinGroupByInviteResponse = ctx.call("GroupInvite", "JoinGroupByInvite", &guest, &join).await.unwrap();
    assert_eq!(asked.standing, GroupInviteStanding::GROUP_INVITE_STANDING_REQUESTED);
    ctx.finds_nothing(&guest, "合宿", "they wait to be let in").await;
}

#[tokio::test]
async fn someone_who_left_or_was_removed_finds_nothing_of_the_group() {
    let ctx = start().await;
    let (group, owner, members) = ctx.group_of("元メンバー", 2).await;
    ctx.text(&owner, &group.id, "花火大会の場所").await;
    let [left, removed] = members.as_slice() else { unreachable!() };
    assert_eq!(ctx.found_for(left, "花火").await.len(), 1);
    assert_eq!(ctx.found_for(removed, "花火").await.len(), 1);

    let leave = LeaveConversationRequest { conversation_id: group.id.clone(), ..Default::default() };
    let _: LeaveConversationResponse = ctx.call("Conversation", "LeaveConversation", left, &leave).await.unwrap();
    let remove = RemoveMemberRequest {
        conversation_id: group.id.clone(),
        user_id: removed.id.to_string(),
        ..Default::default()
    };
    let _: RemoveMemberResponse = ctx.call("Conversation", "RemoveMember", &owner, &remove).await.unwrap();
    ctx.finds_nothing(left, "花火", "they left").await;
    ctx.finds_nothing(removed, "花火", "they were removed").await;
    assert_eq!(ctx.found_for(&owner, "花火").await.len(), 1);
}

#[tokio::test]
async fn deleted_and_reworded_messages_are_not_found_by_what_they_said() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let deleted = ctx.text(&taro, &conversation.id, "口がすべった").await;
    let edited = ctx.text(&taro, &conversation.id, "九時に集合").await;
    assert_eq!(ctx.found_for(&hanako, "すべ").await.len(), 1);
    ctx.delete(&taro, &deleted).await;
    ctx.finds_nothing(&hanako, "すべ", "deleted").await;
    ctx.finds_nothing(&taro, "すべ", "deleted, for its sender too").await;

    let edit =
        EditMessageRequest { message_id: edited.id.clone(), text: "十時に集合".into(), ..Default::default() };
    let _: EditMessageResponse = ctx.call("Message", "EditMessage", &taro, &edit).await.unwrap();
    ctx.finds_nothing(&hanako, "九時", "it no longer says so").await;
    assert_eq!(ctx.found_for(&hanako, "十時").await.len(), 1);
}

#[tokio::test]
async fn a_hidden_conversation_is_found_and_a_cleared_history_is_not() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    ctx.text(&taro, &conversation.id, "映画のチケット").await;

    // Hidden from the list or archived, it still opens and lists its messages.
    ctx.hide(&hanako, &conversation.id, false).await;
    assert_eq!(ctx.found_for(&hanako, "映画").await.len(), 1);
    let archive = UpdatePreferencesRequest {
        conversation_id: conversation.id.clone(),
        archived: Some(true),
        ..Default::default()
    };
    let _: UpdatePreferencesResponse = ctx.call("Conversation", "UpdatePreferences", &hanako, &archive).await.unwrap();
    assert_eq!(ctx.found_for(&hanako, "映画").await.len(), 1);

    ctx.hide(&hanako, &conversation.id, true).await;
    ctx.finds_nothing(&hanako, "映画", "forgotten by them").await;
    assert_eq!(ctx.found_for(&taro, "映画").await.len(), 1, "for them only");
}

#[tokio::test]
async fn requests_and_blocks_are_treated_as_the_list_of_messages_treats_them() {
    let ctx = start().await;
    let hanako = ctx.app.user("hanako").await;
    let stranger = ctx.app.user("stranger").await;
    ctx.open_to_everyone(&hanako).await;
    let request = ctx.direct(&stranger, &hanako).await;
    ctx.text(&stranger, &request.id, "はじめまして、写真部です").await;
    assert_eq!(ctx.found_for(&hanako, "写真部").await.len(), 1, "a request can be read");
    ctx.answer_request(&hanako, &request.id, false).await;
    assert_eq!(ctx.found_for(&hanako, "写真部").await.len(), 1, "so can a declined one that is opened again");

    // In a group both are in, a block hides no message from either.
    let (group, owner, members) = ctx.group_of("クラス", 2).await;
    ctx.text(&members[0], &group.id, "文化祭の準備").await;
    ctx.block(&members[1], &members[0]).await;
    for reader in [&owner, &members[0], &members[1]] {
        let listed = ctx.latest(reader, &group.id).await.iter().any(|message| message.text == "文化祭の準備");
        assert_eq!(ctx.found_for(reader, "文化祭").await.len(), usize::from(listed));
    }
    // And in a direct conversation what was said before stays readable.
    let (taro, jiro) = ctx.friends("taro", "jiro").await;
    let direct = ctx.direct(&taro, &jiro).await;
    ctx.text(&taro, &direct.id, "消しゴム返して").await;
    ctx.block(&jiro, &taro).await;
    for reader in [&taro, &jiro] {
        let listed = ctx.latest(reader, &direct.id).await.iter().any(|message| message.text == "消しゴム返して");
        assert_eq!(ctx.found_for(reader, "消しゴム").await.len(), usize::from(listed));
    }
}

#[tokio::test]
async fn a_secret_talk_is_never_searched() {
    let ctx = start_with(tokuly_chat::ChatConfig { e2ee_enabled: true, ..test_config() }).await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let start = StartSecretTalkRequest { user_id: hanako.id.to_string(), ..Default::default() };
    let secret: StartSecretTalkResponse = ctx.call("SecretTalk", "StartSecretTalk", &taro, &start).await.unwrap();
    let secret = secret.conversation.as_option().unwrap().clone();
    ctx.answer_request(&hanako, &secret.id, true).await;
    // The server holds only ciphertext; even a text that came to stand in such a row is left out.
    let direct = ctx.direct(&taro, &hanako).await;
    let plain = ctx.text(&taro, &direct.id, "暗号のかぎ").await;
    sqlx::query(
        "INSERT INTO chat_messages (id, conversation_id, seq, sender_id, kind, text, client_id)
         SELECT gen_random_uuid(), c.id, c.last_seq + 1, x.sender_id, x.kind, x.text, gen_random_uuid()
         FROM chat_messages x, chat_conversations c WHERE x.id = $1::uuid AND c.id = $2::uuid",
    )
    .bind(&plain.id)
    .bind(&secret.id)
    .execute(&ctx.app.core.db)
    .await
    .unwrap();
    sqlx::query("UPDATE chat_conversations SET last_seq = last_seq + 1 WHERE id = $1::uuid")
        .bind(&secret.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    for reader in [&taro, &hanako] {
        assert_eq!(ctx.found_for(reader, "暗号").await, vec![(direct.id.clone(), vec!["暗号のかぎ".to_owned()])]);
    }
}

#[tokio::test]
async fn a_pov_answer_is_not_found_once_it_disappeared() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let ask = RequestPovRequest { conversation_id: conversation.id.clone(), ..Default::default() };
    let asked: RequestPovResponse = ctx.call("Pov", "RequestPov", &taro, &ask).await.unwrap();
    let photo = ctx.photo(&hanako).await;
    let answer = AnswerPovRequest {
        request_id: asked.request.id.clone(),
        attachment_asset_ids: vec![photo],
        client_id: client_id(),
        text: "屋上からの夕焼け".into(),
        ..Default::default()
    };
    let _: AnswerPovResponse = ctx.call("Pov", "AnswerPov", &hanako, &answer).await.unwrap();
    assert_eq!(ctx.found_for(&taro, "夕焼け").await.len(), 1);

    let sweeping = SWEEPS.lock().await;
    sqlx::query("UPDATE chat_pov_requests SET reply_expires_at = now() - interval '1 second' WHERE id = $1::uuid")
        .bind(&asked.request.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.chat.expire_povs().await.unwrap();
    drop(sweeping);
    ctx.finds_nothing(&taro, "夕焼け", "it disappeared").await;
    ctx.finds_nothing(&hanako, "夕焼け", "for the one who answered too").await;
}

#[tokio::test]
async fn a_shared_card_is_found_by_its_own_text_only() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    let link = ctx.text(&taro, &conversation.id, "これ見て http://localhost:8080/watch/dQw4w9WgXcQ").await;
    ctx.chat
        .resolve_link_preview(tokuly_chat::LinkPreviewJob {
            message_id: link.id.parse().unwrap(),
            before: Looks::default(),
        })
        .await
        .unwrap();
    let preview = ctx.message(&hanako, &link.id).await.link_preview.as_option().cloned().expect("a preview");
    assert!(!preview.embed_id.is_empty());
    assert_eq!(ctx.found_for(&hanako, "これ見て").await.len(), 1);
    // What the card shows of the thing linked is stored beside the text, and is not searched.
    sqlx::query("UPDATE chat_messages SET link_preview = jsonb_set(link_preview, '{title}', '\"限定公開の動画\"') WHERE id = $1::uuid")
        .bind(&link.id)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
    ctx.finds_nothing(&hanako, "限定公開", "the title of the linked thing").await;
}

#[tokio::test]
async fn pages_continue_from_a_place_and_hits_are_counted_up_to_a_limit() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let mut ids = vec![ctx.direct(&taro, &hanako).await.id];
    for index in 0..4 {
        ids.push(ctx.group(&taro, &format!("グループ{index}"), &[&hanako]).await.id);
    }
    for id in &ids {
        ctx.text(&taro, id, "遠足のお知らせ").await;
    }
    for index in 0..11 {
        ctx.text(&taro, &ids[4], &format!("遠足の持ち物{index}")).await;
    }
    for index in 0..4 {
        ctx.text(&taro, &ids[3], &format!("遠足の班{index}")).await;
    }

    let first = ctx.search_all(&hanako, &page("遠足", 2, "")).await;
    assert_eq!(
        found(&first),
        vec![
            (ids[3].as_str(), vec!["遠足の班3", "遠足の班2", "遠足の班1"]),
            (ids[4].as_str(), vec!["遠足の持ち物10", "遠足の持ち物9", "遠足の持ち物8"]),
        ]
    );
    assert_eq!(first.conversations.iter().map(|hits| hits.count).collect::<Vec<_>>(), vec![5, 10]);
    assert!(first.page.has_more);

    // A hit that arrives meanwhile neither repeats a conversation nor drops one.
    ctx.text(&taro, &ids[0], "遠足は延期").await;
    let second = ctx.search_all(&hanako, &page("遠足", 2, &first.page.next_cursor)).await;
    assert_eq!(
        found(&second),
        vec![(ids[2].as_str(), vec!["遠足のお知らせ"]), (ids[1].as_str(), vec!["遠足のお知らせ"])]
    );
    let third = ctx.search_all(&hanako, &page("遠足", 2, &second.page.next_cursor)).await;
    assert_eq!(found(&third), vec![(ids[0].as_str(), vec!["遠足のお知らせ"])]);
    assert!(!third.page.has_more);
    // A new search has it.
    assert_eq!(ctx.found_for(&hanako, "延期").await.len(), 1);
}

#[tokio::test]
async fn a_hit_under_many_newer_messages_takes_its_place_among_the_others() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    // How many days ago everything in it was said, and what came after the word.
    let mut ids = Vec::new();
    for (name, days, after) in [("四", 4, 50), ("三", 3, 0), ("二", 2, 50), ("一", 1, 0)] {
        let id = ctx.group(&taro, name, &[&hanako]).await.id;
        let hit = ctx.text(&taro, &id, "流星群を見よう").await;
        sqlx::query(
            "INSERT INTO chat_messages (id, conversation_id, seq, sender_id, kind, text, client_id)
             SELECT gen_random_uuid(), x.conversation_id, x.seq + n, x.sender_id, x.kind, 'うん' || n, gen_random_uuid()
             FROM chat_messages x, generate_series(1, $2) n WHERE x.id = $1::uuid",
        )
        .bind(&hit.id)
        .bind(after)
        .execute(&ctx.app.core.db)
        .await
        .unwrap();
        for statement in [
            "UPDATE chat_messages SET created_at = created_at - make_interval(days => $2) WHERE conversation_id = $1::uuid",
            "UPDATE chat_conversations SET last_seq = last_seq + $2 WHERE id = $1::uuid",
        ] {
            let by = if statement.contains("last_seq") { after } else { days };
            sqlx::query(statement).bind(&id).bind(by).execute(&ctx.app.core.db).await.unwrap();
        }
        ids.push(id);
    }
    ids.reverse();
    for limit in [1, 2, 3] {
        let (mut seen, mut cursor) = (Vec::new(), String::new());
        loop {
            let response = ctx.search_all(&hanako, &page("流星群", limit, &cursor)).await;
            seen.extend(response.conversations.iter().map(|hits| hits.conversation.id.clone()));
            if !response.page.has_more {
                break;
            }
            cursor = response.page.next_cursor.clone();
        }
        assert_eq!(seen, ids, "{limit} at a time");
    }
}

#[tokio::test]
async fn what_cannot_be_searched_for_is_refused() {
    let ctx = start().await;
    let (taro, hanako) = ctx.friends("taro", "hanako").await;
    let conversation = ctx.direct(&taro, &hanako).await;
    ctx.text(&taro, &conversation.id, "aはア").await;
    for (text, reason) in [
        ("", "QUERY_INVALID"),
        ("  ", "QUERY_INVALID"),
        (&*"a".repeat(101), "QUERY_INVALID"),
        ("a", "QUERY_TOO_SHORT"),
        ("は", "QUERY_TOO_SHORT"),
        ("ア", "QUERY_TOO_SHORT"),
    ] {
        assert_eq!(ctx.reason("Message", "SearchAllMessages", &hanako, &query(text)).await, reason, "{text:?}");
    }
    assert_eq!(
        ctx.reason("Message", "SearchAllMessages", &hanako, &page("遠足", 2, "nonsense")).await,
        "INVALID_CURSOR"
    );
    assert_eq!(ctx.anonymous_reason("Message", "SearchAllMessages", &query("遠足")).await, "SIGN_IN_REQUIRED");

    let mut refused = None;
    for _ in 0..61 {
        let answer: Result<SearchAllMessagesResponse, _> =
            ctx.call("Message", "SearchAllMessages", &hanako, &query("遠足")).await;
        if let Err(error) = answer {
            refused = Some(error.reason);
            break;
        }
    }
    assert_eq!(refused.as_deref(), Some("RATE_LIMITED"));
}
