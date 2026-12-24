//! What Tokuly Bot sends about other people, with the real domains behind its lookups
//! ([`crate::bot_lookups`]) and a local stand-in for the AI service: what the asker may see now, of whom
//! said yes now, and no less than that without saying so.
use std::sync::{Arc, Mutex};

use axum::{Json, Router, extract::State, routing::post};
use chrono::{Duration, Utc};
use serde::Serialize;
use serde_json::{Value, json};
use tokuly_chat::Chat;
use tokuly_core::time::ts;
use tokuly_proto::{
    chat::*,
    common::LatLng,
    geo::{GhostMode, LocationSample, ReportLocationsRequest, SetGhostModeRequest},
    plans::{CreatePlanRequest, PlanPlace, PlanTime, RemovePlanParticipantRequest, plan_time},
    school::{CreateTermRequest, TimetableAudience, UpdateTermRequest},
    social::{RemoveFriendRequest, SendFriendRequestRequest, send_friend_request_request::Target},
};
use tokuly_testkit::{TestApp, TestUser};
use uuid::Uuid;

use crate::testing::every_domain_with;

type Sent = Arc<Mutex<Vec<Value>>>;

fn text_of(content: &Value) -> String {
    match content {
        Value::String(text) => text.clone(),
        Value::Array(blocks) => blocks.iter().filter_map(|block| block["text"].as_str()).collect(),
        _ => String::new(),
    }
}

/// Asks for the tool a question names (`LOOK <tool> <arguments>`), and answers with what it gave.
async fn model(State(sent): State<Sent>, Json(body): Json<Value>) -> Json<Value> {
    sent.lock().unwrap().push(body.clone());
    let turns = body["messages"].as_array().unwrap();
    let result = turns
        .iter()
        .flat_map(|turn| turn["content"].as_array().cloned().unwrap_or_default())
        .find(|block| block["type"] == "tool_result");
    let prompt = text_of(&turns[0]["content"]);
    let question = prompt.split("<question>\n").nth(1).and_then(|rest| rest.split("\n</question>").next()).unwrap();
    let call = question.strip_prefix("LOOK ").and_then(|call| call.split_once(' '));
    let (content, stop) = match (result, call) {
        (Some(result), _) => (json!({ "type": "text", "text": text_of(&result["content"]) }), "end_turn"),
        (None, Some((name, input))) => (
            json!({ "type": "tool_use", "id": "toolu_1", "name": name, "input": serde_json::from_str::<Value>(input).unwrap() }),
            "tool_use",
        ),
        (None, None) if prompt.contains("hanahana") => (json!({ "type": "text", "text": "あの人" }), "end_turn"),
        (None, None) => (json!({ "type": "text", "text": "うん" }), "end_turn"),
    };
    Json(json!({
        "id": "msg", "type": "message", "role": "assistant", "model": "stub", "content": [content],
        "stop_reason": stop, "usage": { "input_tokens": 1, "output_tokens": 1 },
    }))
}

struct Bot {
    app: TestApp,
    chat: Chat,
    sent: Sent,
    asker: TestUser,
    conversation_id: String,
}

impl Bot {
    /// The bot with somebody who lets it look at everything.
    async fn start() -> Self {
        let sent = Sent::default();
        let listener = tokio::net::TcpListener::bind("127.0.0.1:0").await.unwrap();
        let address = listener.local_addr().unwrap();
        let router = Router::new().route("/v1/messages", post(model)).with_state(sent.clone());
        tokio::spawn(async move { axum::serve(listener, router).await.unwrap() });
        let (app, domains) = every_domain_with(|cfg| {
            cfg.chat.anthropic_api_key = "sk-ant-test-key".into();
            cfg.chat.anthropic_base_url = format!("http://{address}/");
            cfg.chat.ai_allow_loopback = true;
        })
        .await;
        let asker = app.user("aoi").await;
        let mut bot = Self { app, chat: domains.chat.clone(), sent, asker, conversation_id: String::new() };
        let settings = bot.call("chat.v1.AssistService/GetAssistSettings", &GetAssistSettingsRequest::default()).await;
        let agreed =
            json!({ "enabled": true, "agreedRecipient": settings["settings"]["recipient"], "agreedWording": 3 });
        bot.call("chat.v1.AssistService/SetBotEnabled", &agreed).await;
        for tool in [BotTool::BOT_TOOL_PLANS, BotTool::BOT_TOOL_TIMETABLE, BotTool::BOT_TOOL_MAP] {
            bot.allow(tool, true).await;
        }
        let opened =
            bot.call("chat.v1.AssistService/OpenBotConversation", &OpenBotConversationRequest::default()).await;
        bot.conversation_id = opened["conversation"]["id"].as_str().unwrap().to_owned();
        bot
    }

    async fn call_as<Req: Serialize>(&self, user: &TestUser, procedure: &str, request: &Req) -> Value {
        self.app
            .call(&format!("tokuly.{procedure}"), Some(user), request)
            .await
            .unwrap_or_else(|error| panic!("{procedure}: {error:?}"))
    }

    async fn call<Req: Serialize>(&self, procedure: &str, request: &Req) -> Value {
        self.call_as(&self.asker, procedure, request).await
    }

    async fn allow(&self, tool: BotTool, allowed: bool) {
        let request = SetBotToolAllowedRequest { tool: tool.into(), allowed, ..Default::default() };
        self.call("chat.v1.AssistService/SetBotToolAllowed", &request).await;
    }

    /// A friend of the asker's who lets AI services read what is theirs.
    async fn friend(&self, name: &str) -> TestUser {
        let friend = self.app.user(name).await;
        self.befriend(&friend).await;
        let yes = SetAiMessageConsentRequest { allow: true, wording: 4, ..Default::default() };
        self.call_as(&friend, "chat.v1.AssistService/SetAiMessageConsent", &yes).await;
        friend
    }

    async fn befriend(&self, friend: &TestUser) {
        self.make_friends(&self.asker, friend).await;
    }

    async fn make_friends(&self, one: &TestUser, other: &TestUser) {
        for (from, to) in [(one, other), (other, one)] {
            let request =
                SendFriendRequestRequest { target: Some(Target::UserId(to.id.to_string())), ..Default::default() };
            self.call_as(from, "social.v1.FriendService/SendFriendRequest", &request).await;
        }
    }

    /// Asks the bot, and returns all that left the server for it.
    async fn ask(&self, text: &str) -> String {
        self.sent.lock().unwrap().clear();
        let request = SendMessageRequest {
            conversation_id: self.conversation_id.clone(),
            client_id: Uuid::now_v7().to_string(),
            text: text.into(),
            ..Default::default()
        };
        let message = self.call("chat.v1.MessageService/SendMessage", &request).await;
        self.chat.answer_as_bot(message["message"]["id"].as_str().unwrap().parse().unwrap()).await.unwrap();
        let sent = self.sent.lock().unwrap();
        assert!(!sent.is_empty(), "the bot asked the model");
        serde_json::to_string(&*sent).unwrap()
    }

    /// What a lookup told the model.
    async fn look(&self, tool: &str, arguments: Value) -> Value {
        self.ask(&format!("LOOK {tool} {arguments}")).await;
        let sent = self.sent.lock().unwrap();
        let turns = sent.last().unwrap()["messages"].as_array().unwrap().clone();
        let result = turns
            .iter()
            .flat_map(|turn| turn["content"].as_array().cloned().unwrap_or_default())
            .find(|block| block["type"] == "tool_result")
            .unwrap_or_else(|| panic!("{tool} was not called"));
        let text = text_of(&result["content"]);
        serde_json::from_str(&text).unwrap_or(Value::String(text))
    }

    /// The timetable of `owner`, shown to their friends.
    async fn share_timetable(&self, owner: &TestUser) -> String {
        self.share_term(owner, -30, 60).await
    }

    /// A term of `owner`'s between two days counted from today, shown to their friends.
    async fn share_term(&self, owner: &TestUser, start: i64, end: i64) -> String {
        let today = Utc::now().date_naive();
        let request = CreateTermRequest {
            name: "1学期".into(),
            start_date: (today + Duration::days(start)).to_string(),
            end_date: (today + Duration::days(end)).to_string(),
            ..Default::default()
        };
        let term = self.call_as(owner, "school.v1.TimetableService/CreateTerm", &request).await;
        let id = term["term"]["id"].as_str().unwrap().to_owned();
        self.show_timetable(owner, &id, TimetableAudience::TIMETABLE_AUDIENCE_FRIENDS).await;
        id
    }

    async fn show_timetable(&self, owner: &TestUser, term_id: &str, audience: TimetableAudience) {
        let request = UpdateTermRequest { term_id: term_id.into(), audience: audience.into(), ..Default::default() };
        self.call_as(owner, "school.v1.TimetableService/UpdateTerm", &request).await;
    }

    /// `who` is seen on the map, by the rule `mode`.
    async fn on_the_map(&self, who: &TestUser, mode: GhostMode) {
        let rule = SetGhostModeRequest { mode: mode.into(), ..Default::default() };
        self.call_as(who, "geo.v1.LocationService/SetGhostMode", &rule).await;
        let sample = LocationSample {
            position: LatLng { lat: 35.6581, lng: 139.7017, ..Default::default() }.into(),
            accuracy_meters: 8.0,
            recorded_at: ts(Utc::now()),
            foreground: true,
            ..Default::default()
        };
        let here = ReportLocationsRequest { samples: vec![sample], ..Default::default() };
        self.call_as(who, "geo.v1.LocationService/ReportLocations", &here).await;
    }

    async fn unfriend(&self, friend: &TestUser) {
        let request = RemoveFriendRequest { user_id: friend.id.to_string(), ..Default::default() };
        self.call("social.v1.FriendService/RemoveFriend", &request).await;
    }
}

fn names(told: &Value) -> Vec<&str> {
    let mut names: Vec<&str> =
        told["friends"].as_array().unwrap().iter().map(|friend| friend["friend"].as_str().unwrap()).collect();
    names.sort_unstable();
    names
}

/// The bot's earlier answer about a friend goes along until the asker would not be shown it any
/// more: the friend stopped sharing, the friendship ended, or the asker turned the lookup off.
#[tokio::test]
async fn an_earlier_answer_goes_along_only_while_the_asker_would_still_be_shown_it() {
    let bot = Bot::start().await;
    let hana = bot.friend("hanahana").await;
    let term = bot.share_timetable(&hana).await;
    // A question whose own words do not name her: what is found is the earlier answer.
    let again = async || bot.ask("ありがとう").await.contains("hanahana");
    let looked = async || {
        assert_eq!(names(&bot.look("friend_timetables", json!({})).await), ["hanahana"]);
        assert!(again().await, "she still shares it, and said yes");
    };

    looked().await;
    bot.show_timetable(&hana, &term, TimetableAudience::TIMETABLE_AUDIENCE_NOBODY).await;
    assert!(!again().await, "she stopped sharing");
    bot.show_timetable(&hana, &term, TimetableAudience::TIMETABLE_AUDIENCE_FRIENDS).await;

    looked().await;
    bot.unfriend(&hana).await;
    assert!(!again().await, "the friendship ended, without a block");
    bot.befriend(&hana).await;

    looked().await;
    bot.allow(BotTool::BOT_TOOL_TIMETABLE, false).await;
    assert!(!again().await, "the asker turned the lookup off");
    bot.allow(BotTool::BOT_TOOL_TIMETABLE, true).await;
    assert!(again().await);

    // An answer that came after may repeat it, and goes the same way, however far back the lookup is.
    sqlx::query(
        "UPDATE chat_messages SET deleted_at = now() WHERE conversation_id = $1::uuid AND text LIKE '%hanahana%'",
    )
    .bind(&bot.conversation_id)
    .execute(&bot.app.core.db)
    .await
    .unwrap();
    let after = async || bot.ask("ほかには？").await.contains("tokuly_bot: あの人");
    assert!(after().await);
    bot.unfriend(&hana).await;
    assert!(!after().await);

    // The map, the same.
    bot.befriend(&hana).await;
    bot.on_the_map(&hana, GhostMode::GHOST_MODE_PRECISE).await;
    assert_eq!(names(&bot.look("friends_on_map", json!({})).await), ["hanahana"]);
    assert!(again().await);
    bot.unfriend(&hana).await;
    assert!(!again().await);
}

/// A friend who shows less than before takes that back from the bot too, as from the asker's map: the
/// exact position once they show a rough area, one term of a timetable while another is still shared.
#[tokio::test]
async fn an_earlier_answer_ends_when_the_friend_shows_less() {
    let bot = Bot::start().await;
    let hana = bot.friend("hanahana").await;
    let again = async || bot.ask("ありがとう").await.contains("hanahana");

    bot.on_the_map(&hana, GhostMode::GHOST_MODE_PRECISE).await;
    let told = bot.look("friends_on_map", json!({})).await;
    assert!(told["friends"][0].get("approximate").is_none(), "{told}");
    assert!(again().await);
    // Freezing reads like a phone that stopped reporting: the asker's map keeps the pin, and so does the bot.
    bot.on_the_map(&hana, GhostMode::GHOST_MODE_FROZEN).await;
    assert!(again().await);
    bot.on_the_map(&hana, GhostMode::GHOST_MODE_BLURRED).await;
    assert!(!again().await, "the exact position is taken back");
    let told = bot.look("friends_on_map", json!({})).await;
    assert_eq!(told["friends"][0]["approximate"], true);
    assert!(again().await);
    bot.on_the_map(&hana, GhostMode::GHOST_MODE_PRECISE).await;
    assert!(again().await, "a rough area is no more than the asker sees now");
    bot.allow(BotTool::BOT_TOOL_MAP, false).await;

    bot.share_term(&hana, -30, 60).await;
    let next = bot.share_term(&hana, 61, 120).await;
    let from = (Utc::now().date_naive() + Duration::days(70)).to_string();
    assert_eq!(names(&bot.look("friend_timetables", json!({ "from": from })).await), ["hanahana"]);
    assert!(again().await);
    bot.show_timetable(&hana, &next, TimetableAudience::TIMETABLE_AUDIENCE_NOBODY).await;
    assert!(!again().await, "the term it was about is not shared any more");
    // An answer about the other one stays.
    assert_eq!(names(&bot.look("friend_timetables", json!({})).await), ["hanahana"]);
    assert!(again().await);
}

/// What a lookup gave one member reaches no other through a group: neither the answer nor a copy of it
/// goes into the request of whoever asks there.
#[tokio::test]
async fn in_a_group_nothing_a_lookup_gave_one_member_goes_along_with_anothers_question() {
    let mut bot = Bot::start().await;
    let hana = bot.friend("hanahana").await;
    let ren = bot.friend("ren").await;
    bot.share_timetable(&hana).await;
    bot.look("friend_timetables", json!({})).await;
    assert!(bot.ask("ありがとう").await.contains("hanahana"), "it goes along in the asker's own conversation");
    let answer: String = sqlx::query_scalar(
        "SELECT id::text FROM chat_messages WHERE conversation_id = $1::uuid AND text LIKE '%hanahana%'",
    )
    .bind(&bot.conversation_id)
    .fetch_one(&bot.app.core.db)
    .await
    .unwrap();
    let account: Uuid = sqlx::query_scalar("SELECT id FROM users WHERE handle = 'tokuly_bot'")
        .fetch_one(&bot.app.core.db)
        .await
        .unwrap();

    let group = json!({ "name": "なかま", "memberIds": [ren.id.to_string()] });
    let group = bot.call("chat.v1.ConversationService/CreateGroup", &group).await;
    let group = group["conversation"]["id"].as_str().unwrap().to_owned();
    let joins = json!({ "conversationId": group, "userIds": [account.to_string()] });
    bot.call("chat.v1.ConversationService/AddMembers", &joins).await;
    let yes = SetAiMessageConsentRequest { allow: true, wording: 4, ..Default::default() };
    bot.call("chat.v1.AssistService/SetAiMessageConsent", &yes).await;
    let copy = json!({ "messageIds": [answer], "conversationIds": [group], "clientId": Uuid::now_v7().to_string() });
    let copied = bot.call("chat.v1.MessageService/ForwardMessages", &copy).await;
    assert!(copied.to_string().contains("hanahana"), "the members read it: the asker sent it to them");

    // The asker's own question there looks up nothing, and what they said there is theirs.
    bot.conversation_id = group;
    let asked = bot.ask("LOOK friend_timetables {} @tokuly_bot").await;
    assert!(!asked.contains("hanahana") && !asked.contains("\"tools\""), "{asked}");
    let settings = bot.call_as(&ren, "chat.v1.AssistService/GetAssistSettings", &json!({})).await;
    let agreed = json!({ "enabled": true, "agreedRecipient": settings["settings"]["recipient"], "agreedWording": 3 });
    bot.call_as(&ren, "chat.v1.AssistService/SetBotEnabled", &agreed).await;
    bot.asker = ren;
    let asked = bot.ask("@tokuly_bot なんて言ってた？").await;
    assert!(asked.contains("asker: ") || asked.contains("member1: "), "the asker's own words go along: {asked}");
    assert!(!asked.contains("hanahana"), "{asked}");
}

/// Friends who did not say yes take no room from those who did, whoever does not fit is told apart
/// from whoever does not share, and can be asked about by name.
#[tokio::test]
async fn a_long_list_is_cut_after_consent_and_says_that_it_is() {
    let bot = Bot::start().await;
    let hana = bot.friend("はな").await;
    let term = bot.share_timetable(&hana).await;
    // 40 more who share theirs, before Hana in every order there is.
    let crowd: Vec<Uuid> = sqlx::query_scalar(
        "INSERT INTO users (id, handle, display_name, email, email_verified_at, birthdate)
         SELECT ('00000000-0000-4' || substr(md5(n || $1), 1, 3) || '-8' || substr(md5(n || $1), 4, 3) || '-' || substr(md5(n || $1), 7, 12))::uuid,
                'c' || substr(md5(n || $1), 1, 16), 'なかま' || n || 'ばん', substr(md5(n || $1), 1, 16) || '@test.tokuly.localhost', now(), '2000-01-01'
         FROM generate_series(1, 40) n RETURNING id",
    )
    .bind(&bot.conversation_id)
    .fetch_all(&bot.app.core.db)
    .await
    .unwrap();
    let mut tx = bot.app.core.db.begin().await.unwrap();
    for sql in [
        "INSERT INTO friendships (user_id, friend_id) SELECT $1, id FROM unnest($2) id",
        "INSERT INTO friendships (user_id, friend_id) SELECT id, $1 FROM unnest($2) id",
        "INSERT INTO school_terms (user_id, name, start_date, end_date, is_current, layout, audience)
         SELECT f.id, 'x', t.start_date, t.end_date, true, t.layout, 3 FROM unnest($2) AS f (id), school_terms t
         WHERE t.id = $3::uuid AND $1::uuid IS NOT NULL",
    ] {
        let query = sqlx::query(sql).bind(bot.asker.id).bind(&crowd);
        let query = if sql.contains("$3") { query.bind(&term) } else { query };
        query.execute(&mut *tx).await.unwrap();
    }
    tx.commit().await.unwrap();
    // Made after them, so that the friends the server keeps in Valkey are read anew.
    let quiet = bot.friend("しずか").await;

    // Nobody of the crowd said yes: Hana is there, and nobody is missing for want of room.
    let told = bot.look("friend_timetables", json!({})).await;
    assert_eq!(names(&told), ["はな"]);
    assert_eq!(told["some_left_out"], true);
    assert!(told.get("more_than_fit").is_none(), "{told}");

    // All of them do: 30 fit, and the model reads how to ask for the others.
    sqlx::query(
        "INSERT INTO chat_ai_user_settings (user_id, allow_message_use, message_use_chosen, message_use_wording, message_use_answered_at)
         SELECT id, true, true, 4, now() FROM unnest($1) id",
    )
    .bind(&crowd)
    .execute(&bot.app.core.db)
    .await
    .unwrap();
    let told = bot.look("friend_timetables", json!({})).await;
    assert_eq!(names(&told).len(), 30);
    assert!(!names(&told).contains(&"はな"));
    assert!(told["more_than_fit"].as_str().unwrap().contains("`friend`"), "{told}");
    assert!(told.get("some_left_out").is_none());
    let hana_alone = bot.look("friend_timetables", json!({ "friend": "はな" })).await;
    assert_eq!(names(&hana_alone), ["はな"]);
    assert!(hana_alone["friends"][0]["days"].is_array() && hana_alone.get("more_than_fit").is_none());

    // By name the model reads the same of a friend who shares nothing and of one who did not say yes.
    let no = SetAiMessageConsentRequest { allow: false, wording: 4, ..Default::default() };
    bot.call_as(&hana, "chat.v1.AssistService/SetAiMessageConsent", &no).await;
    let mut withheld = bot.look("friend_timetables", json!({ "friend": "はな" })).await;
    let mut unshared = bot.look("friend_timetables", json!({ "friend": "しずか" })).await;
    for told in [&mut withheld, &mut unshared] {
        told.as_object_mut().unwrap().remove("now");
    }
    assert_eq!(withheld, unshared);
    assert!(withheld["not_listed"].as_str().unwrap().contains("cannot tell which"), "{withheld}");
    // Under the nickname the asker gave them too; nobody by a name is said as such.
    sqlx::query("UPDATE friendships SET nickname = 'しーちゃん' WHERE user_id = $1 AND friend_id = $2")
        .bind(bot.asker.id)
        .bind(quiet.id)
        .execute(&bot.app.core.db)
        .await
        .unwrap();
    bot.share_timetable(&quiet).await;
    assert_eq!(names(&bot.look("friend_timetables", json!({ "friend": "しーちゃん" })).await), ["しずか"]);
    let nobody = bot.look("friends_on_map", json!({ "friend": "だれでもない" })).await;
    assert_eq!(nobody["no_friend_has_this_name"], true);
}

/// A date out of reach is refused in words the model can act on, never answered with today.
#[tokio::test]
async fn a_date_out_of_reach_is_refused_in_words() {
    let bot = Bot::start().await;
    for tool in ["my_timetable", "friend_timetables"] {
        let refused = bot.look(tool, json!({ "from": "2099-01-01" })).await;
        assert!(refused.as_str().unwrap().contains("dates up to 366 days from today"), "{tool}: {refused}");
    }
}

/// A plan goes with its time and the asker's own answer. Nobody else in it is named or counted, and
/// its words go with the yes of whoever wrote them.
#[tokio::test]
async fn a_plan_names_nobody_and_goes_without_the_words_of_who_did_not_say_yes() {
    let bot = Bot::start().await;
    let mika = bot.friend("mikamika").await;
    let guest = bot.friend("guestguest").await;
    bot.make_friends(&mika, &guest).await;
    let start = plan_time::Start::StartAt(Box::new((Utc::now() + Duration::days(1)).into()));
    let time = PlanTime { start: Some(start), time_zone: "Asia/Tokyo".into(), ..Default::default() };
    let plan = CreatePlanRequest {
        title: "カラオケ".into(),
        time: time.into(),
        place: PlanPlace { name: "渋谷駅".into(), ..Default::default() }.into(),
        invitee_ids: vec![bot.asker.id.to_string(), guest.id.to_string()],
        ..Default::default()
    };
    bot.call_as(&mika, "plans.v1.PlanService/CreatePlan", &plan).await;
    let keys = |told: &Value| {
        let mut keys: Vec<String> = told["plans"][0].as_object().unwrap().keys().cloned().collect();
        keys.sort();
        keys
    };
    let told = bot.look("my_plans", json!({})).await;
    assert_eq!(keys(&told), ["hosting", "my_answer", "place", "title", "when"]);
    assert!(!told.to_string().contains("mikamika") && !told.to_string().contains("guestguest"));
    assert!(bot.ask("ありがとう").await.contains("カラオケ"));

    let no = SetAiMessageConsentRequest { allow: false, wording: 4, ..Default::default() };
    bot.call_as(&mika, "chat.v1.AssistService/SetAiMessageConsent", &no).await;
    let told = bot.look("my_plans", json!({})).await;
    assert_eq!(keys(&told), ["hosting", "my_answer", "when", "withheld"]);
    assert_eq!(told["plans"][0]["my_answer"], "invited");
    assert!(!bot.ask("ありがとう").await.contains("カラオケ"));

    // The answer with the time alone ends as well once the asker is not in the plan.
    let last = async || bot.ask("ありがとう").await.contains("my_answer");
    assert!(last().await);
    let id: String = sqlx::query_scalar("SELECT id::text FROM plans WHERE host_id = $1")
        .bind(mika.id)
        .fetch_one(&bot.app.core.db)
        .await
        .unwrap();
    let out = RemovePlanParticipantRequest { plan_id: id, user_id: bot.asker.id.to_string(), ..Default::default() };
    bot.call_as(&mika, "plans.v1.PlanService/RemovePlanParticipant", &out).await;
    assert!(!last().await);
}
