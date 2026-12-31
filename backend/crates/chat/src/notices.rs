//! Notification requests of the chat domain and their wording.
//!
//! | Kind | When | Delivery |
//! |---|---|---|
//! | `chat.message` | a message arrived | push only, collapsed per conversation |
//! | `chat.mention` | a message mentioned the recipient | push only, collapsed per conversation |
//! | `chat.request` | a non-friend sent a first message | inbox + push |
//! | `chat.reaction` | someone reacted to the recipient's message | push only, collapsed per message |
//! | `chat.group` | the recipient was added to a group | inbox + push |
//! | `chat.call` | an incoming call (urgent), a missed call, a call answered or declined on another device | push only while ringing and when answered elsewhere; inbox + push when missed |
//! | `chat.pov` | a POV request, its answer, the answer being saved | inbox + push |
//! | `chat.secret` | a friend invited the recipient to a secret talk | inbox + push |
//! | `chat.join_request` | someone asked to join a group the recipient manages | inbox + push, collapsed per conversation |
//!
//! Messages are not kept in the notification inbox: the conversation list
//! is their inbox. A ringing call, a missed one and one answered elsewhere
//! carry a [`CallSignal`]: the phone rings through the app, which shows the
//! system's call screen and takes it down again.
use tokuly_core::{
    outbound::{CallSignal, Localized, NotificationRequest},
    prelude::*,
    text::excerpt,
};
use tokuly_proto::{
    common::{SubjectType, UserSummary},
    media::AssetKind,
};

use crate::{
    content,
    model::{ConversationRow, MessageRow, PovRow, msg},
    shown::caused_by,
};

pub(crate) const KIND_MESSAGE: &str = "chat.message";
pub(crate) const KIND_MENTION: &str = "chat.mention";
pub(crate) const KIND_REQUEST: &str = "chat.request";
pub(crate) const KIND_REACTION: &str = "chat.reaction";
pub(crate) const KIND_GROUP: &str = "chat.group";
pub(crate) const KIND_INVITED: &str = "chat.invited";
pub(crate) const KIND_CALL: &str = "chat.call";
pub(crate) const KIND_POV: &str = "chat.pov";
pub(crate) const KIND_SECRET: &str = "chat.secret";
pub(crate) const KIND_JOIN_REQUEST: &str = "chat.join_request";

/// The name a user goes by in notifications.
pub(crate) fn name_of(user: &UserSummary) -> String {
    if user.deleted {
        "退会したユーザー".to_owned()
    } else if user.display_name.is_empty() {
        format!("@{}", user.handle)
    } else {
        user.display_name.clone()
    }
}

pub(crate) fn conversation_path(conversation_id: Uuid) -> tokuly_core::pages::PagePath {
    tokuly_core::pages::chat_conversation(conversation_id)
}

/// What a group is called in a notification. A secret talk of a group has no
/// name the server knows.
fn group_title(conv: &ConversationRow) -> Localized {
    if conv.is_secret() {
        Localized::new("🔒 シークレットグループ", "🔒 Secret group")
    } else {
        Localized::same(conv.name.clone())
    }
}

/// Notifications of one conversation replace each other.
pub(crate) fn conversation_collapse_key(conversation_id: Uuid) -> String {
    format!("chat:{conversation_id}")
}

/// What a message says, in one line, for people who are not looking at it.
pub(crate) fn teaser(row: &MessageRow) -> Localized {
    described(row, excerpt(&row.text, content::NOTIFICATION_SNIPPET_CHARS))
}

/// What a message is, with `caption` for what it says.
pub(crate) fn described(row: &MessageRow, caption: String) -> Localized {
    match row.kind {
        msg::STAMP => Localized::new("スタンプを送信したよ", "Sent a stamp"),
        msg::LOCATION => Localized::new("📍 位置情報を送信したよ", "📍 Shared a location"),
        msg::HELLO => Localized::new("👋 やっほー！", "👋 Hello!"),
        // Nobody but the members' devices can read it: a locked placeholder.
        msg::ENCRYPTED => Localized::new("🔒 シークレットメッセージが届いたよ！", "🔒 Sent a secret message"),
        msg::POLL if caption.is_empty() => Localized::new("📊 アンケートを送信したよ", "📊 Sent a poll"),
        msg::POLL => Localized::same(format!("📊 {caption}")),
        // Not which of the two: that is seen when it is opened.
        msg::VIEW_ONCE => {
            Localized::new("📷 1回だけ見られる写真か動画を送信したよ", "📷 Sent a photo or video you can open once")
        }
        msg::MEDIA => {
            let attachments = row.attachments();
            let count = attachments.len();
            let kinds: Vec<AssetKind> = attachments
                .iter()
                .map(|attachment| attachment.kind.as_known().unwrap_or(AssetKind::ASSET_KIND_FILE))
                .collect();
            let is_photo =
                |kind: &AssetKind| matches!(kind, AssetKind::ASSET_KIND_IMAGE | AssetKind::ASSET_KIND_ANIMATION);
            let is_video = |kind: &AssetKind| *kind == AssetKind::ASSET_KIND_VIDEO;
            let (icon, ja, en) = match kinds.as_slice() {
                [kind] if is_photo(kind) => ("📷", "写真を送信したよ".to_owned(), "Sent a photo".to_owned()),
                [kind] if is_video(kind) => ("🎬", "動画を送信したよ".to_owned(), "Sent a video".to_owned()),
                [AssetKind::ASSET_KIND_AUDIO] => {
                    ("🎤", "ボイスメッセージを送信したよ".to_owned(), "Sent a voice message".to_owned())
                }
                [] | [_] => ("📎", "ファイルを送信したよ".to_owned(), "Sent a file".to_owned()),
                several if several.iter().all(is_photo) => {
                    ("📷", format!("写真を{count}枚送信したよ"), format!("Sent {count} photos"))
                }
                several if several.iter().all(is_video) => {
                    ("🎬", format!("動画を{count}本送信したよ"), format!("Sent {count} videos"))
                }
                several if several.iter().all(|kind| is_photo(kind) || is_video(kind)) => {
                    ("📷", format!("写真と動画を{count}件送信したよ"), format!("Sent {count} photos and videos"))
                }
                _ => ("📎", format!("ファイルを{count}件送信したよ"), format!("Sent {count} files")),
            };
            if caption.is_empty() {
                Localized::new(format!("{icon} {ja}"), format!("{icon} {en}"))
            } else {
                Localized::same(format!("{icon} {caption}"))
            }
        }
        _ => Localized::same(caption),
    }
}

/// A friend invited `recipient` to a secret talk.
pub(crate) fn secret_invitation(
    recipient: Uuid,
    sender: &UserSummary,
    sender_id: Uuid,
    conversation_id: Uuid,
) -> NotificationRequest {
    NotificationRequest::new(
        recipient,
        KIND_SECRET,
        Localized::same(name_of(sender)),
        Localized::new("🔒 シークレットトークに招待されたよ！", "🔒 Invited you to a secret talk"),
        conversation_path(conversation_id),
    )
    .actor(sender_id)
    .data(serde_json::json!({ "conversation_id": conversation_id }))
}

/// The notification for a message that reached `recipient`.
///
/// `kind` is `chat.message`, `chat.mention` or `chat.request`. Direct
/// conversations are titled with the sender, groups with their name (the
/// sender then leads the body). No `sender` is the group itself.
pub(crate) fn message(
    recipient: Uuid,
    kind: &str,
    sender: Option<&str>,
    sender_id: Uuid,
    conv: &ConversationRow,
    row: &MessageRow,
    image_url: Option<String>,
) -> NotificationRequest {
    let sender_name = sender.map_or_else(|| conv.name.clone(), str::to_owned);
    let (title, lead) = match kind {
        // A request is kept in the inbox, which outlives the message (an
        // unsend, a takedown) and is shown before the recipient chose to
        // hear from this person at all: it does not quote them.
        KIND_REQUEST => (
            Localized::same(sender_name),
            Localized::new("メッセージリクエストが届いたよ！", "Message request: sent you a message"),
        ),
        KIND_MENTION => (
            Localized::same(conv.name.clone()),
            Localized::new(
                format!("{sender_name}さんがあなたをメンションしたよ: "),
                format!("{sender_name} mentioned you: "),
            ),
        ),
        _ if sender.is_none() => (Localized::same(sender_name), Localized::same("")),
        _ if conv.is_group() => (group_title(conv), Localized::same(format!("{sender_name}: "))),
        _ => (Localized::same(sender_name), Localized::same("")),
    };
    let request = NotificationRequest::new(recipient, kind, title, lead, conversation_path(conv.id));
    let request = caused_by(request, conv, sender_id)
        .subject(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, row.id)
        .collapse(conversation_collapse_key(conv.id))
        .data(serde_json::json!({ "conversation_id": conv.id, "message_id": row.id, "seq": row.seq }));
    if kind == KIND_REQUEST {
        return request;
    }
    quoting(request, row, image_url)
}

/// The push whose body so far is what comes before the words of `row`.
///
/// Requests and push jobs are kept for days after they were handled. So the
/// words of a message with an end, and its picture, are not in the request:
/// they are read when the push is sent, and it is not delivered once the
/// message has disappeared, however long the phone was offline. A phone that
/// shows it takes it down then.
fn quoting(mut request: NotificationRequest, row: &MessageRow, image_url: Option<String>) -> NotificationRequest {
    if let Some(at) = row.expires_at {
        let lead = std::mem::replace(&mut request.body, Localized::new("メッセージがあるよ", "There is a message"));
        return request.quoting_subject(lead).shown_until(at);
    }
    let said = teaser(row);
    request.body = Localized::new(request.body.ja + &said.ja, request.body.en + &said.en);
    request.image_url = image_url;
    request.push_only()
}

/// "A reacted to your message".
pub(crate) fn reaction(
    recipient: Uuid,
    reactor: &str,
    reactor_id: Uuid,
    conv: &ConversationRow,
    row: &MessageRow,
    emoji: &str,
) -> NotificationRequest {
    let title = if conv.is_group() { Localized::same(conv.name.clone()) } else { Localized::same(reactor) };
    let lead = Localized::new(
        format!("{reactor}さんが{emoji}でリアクションしたよ: "),
        format!("{reactor} reacted {emoji} to: "),
    );
    let request = NotificationRequest::new(recipient, KIND_REACTION, title, lead, conversation_path(conv.id));
    let request = caused_by(request, conv, reactor_id)
        .subject(SubjectType::SUBJECT_TYPE_CHAT_MESSAGE, row.id)
        .collapse(format!("chat-reaction:{}", row.id))
        .data(serde_json::json!({ "conversation_id": conv.id, "message_id": row.id, "emoji": emoji }));
    quoting(request, row, None)
}

/// Someone holding an invite asked to join a group that approves joiners.
pub(crate) fn join_requested(
    manager: Uuid,
    requester: &str,
    requester_id: Uuid,
    conv: &ConversationRow,
) -> NotificationRequest {
    let request = NotificationRequest::new(
        manager,
        KIND_JOIN_REQUEST,
        Localized::same(conv.name.clone()),
        Localized::new(
            format!("{requester}さんがグループに参加したいって！"),
            format!("{requester} asked to join the group"),
        ),
        conversation_path(conv.id),
    );
    caused_by(request, conv, requester_id)
        .collapse(format!("chat-join:{}", conv.id))
        .data(serde_json::json!({ "conversation_id": conv.id }))
}

/// "A added you to the group X", also to a secret one.
pub(crate) fn added_to_group(
    recipient: Uuid,
    adder: &str,
    adder_id: Uuid,
    conv: &ConversationRow,
) -> NotificationRequest {
    let request = NotificationRequest::new(
        recipient,
        KIND_GROUP,
        group_title(conv),
        Localized::new(
            format!("{adder}さんがあなたをグループに追加したよ！"),
            format!("{adder} added you to the group"),
        ),
        conversation_path(conv.id),
    );
    caused_by(request, conv, adder_id)
        .collapse(conversation_collapse_key(conv.id))
        .data(serde_json::json!({ "conversation_id": conv.id }))
}

/// Somebody asked the recipient into a group that asks first.
pub(crate) fn asked_into_group(
    recipient: Uuid,
    inviter: &str,
    inviter_id: Uuid,
    conv: &ConversationRow,
) -> NotificationRequest {
    let name = &conv.name;
    let label = if conv.emoji.is_empty() { name.clone() } else { format!("{} {name}", conv.emoji) };
    NotificationRequest::new(
        recipient,
        KIND_INVITED,
        Localized::new(format!("{inviter}さんがグループに招待したよ！"), format!("{inviter} invited you to a group")),
        Localized::new(format!("「{label}」に参加しよう！"), format!("Join “{label}”")),
        // They are not in it yet: its voice room's page shows who is, and asks.
        tokuly_core::pages::HANGOUT.path(conv.id),
    )
    .actor(inviter_id)
    .collapse(format!("chat-invited:{}", conv.id))
    .data(serde_json::json!({ "conversation_id": conv.id, "name": name }))
}

/// Notifications of one call replace each other: "incoming" becomes "missed".
fn call_collapse_key(call_id: Uuid) -> String {
    format!("chat-call:{call_id}")
}

fn call_title(caller: &UserSummary, conv: &ConversationRow) -> Localized {
    if conv.is_group() { Localized::same(conv.name.clone()) } else { Localized::same(name_of(caller)) }
}

/// An incoming call, which rings for `rings_for` seconds. Ringing calls are
/// urgent: they must break through quiet hours. Their push is not delivered
/// after the ringing time, however long a phone was offline. Large groups
/// are told about the call without being rung (`None`).
pub(crate) fn incoming_call(
    recipient: Uuid,
    caller: &UserSummary,
    caller_id: Uuid,
    conv: &ConversationRow,
    call_id: Uuid,
    video: bool,
    rings_for: Option<u32>,
) -> NotificationRequest {
    let name = name_of(caller);
    let body = match (conv.is_group(), video) {
        (false, false) => Localized::new("📞 音声通話がきてるよ！", "📞 Incoming voice call"),
        (false, true) => Localized::new("📹 ビデオ通話がきてるよ！", "📹 Incoming video call"),
        (true, false) => Localized::new(
            format!("📞 {name}さんがグループ通話を始めたよ！"),
            format!("📞 {name} started a group call"),
        ),
        (true, true) => Localized::new(
            format!("📹 {name}さんがグループビデオ通話を始めたよ！"),
            format!("📹 {name} started a group video call"),
        ),
    };
    let request = NotificationRequest::new(
        recipient,
        KIND_CALL,
        call_title(caller, conv),
        body,
        conversation_path(conv.id),
    )
    .actor(caller_id)
    .collapse(call_collapse_key(call_id))
    .push_only()
    .data(serde_json::json!({ "conversation_id": conv.id, "call_id": call_id, "video": video, "ringing": rings_for.is_some() }));
    match rings_for {
        Some(seconds) => request.urgent().call(CallSignal::Ring).ttl(seconds),
        None => request,
    }
}

/// The recipient's call stops ringing on their other devices: they answered
/// or declined it on one. Nothing is shown.
pub(crate) fn answered_elsewhere(recipient: Uuid, conversation_id: Uuid, call_id: Uuid) -> NotificationRequest {
    ring_stopped(
        recipient,
        conversation_id,
        call_id,
        Localized::new("ほかのデバイスで応答したよ", "Answered on another device"),
    )
}

/// The recipient's call stops ringing: they were taken out of the
/// conversation (or left it) while it rang. Nothing is shown.
pub(crate) fn no_longer_rung(recipient: Uuid, conversation_id: Uuid, call_id: Uuid) -> NotificationRequest {
    ring_stopped(recipient, conversation_id, call_id, Localized::new("通話は終わったよ", "The call is over"))
}

/// A silent push that takes a ringing call off the recipient's devices.
fn ring_stopped(recipient: Uuid, conversation_id: Uuid, call_id: Uuid, why: Localized) -> NotificationRequest {
    NotificationRequest::new(
        recipient,
        KIND_CALL,
        Localized::new("通話", "Call"),
        why,
        conversation_path(conversation_id),
    )
    .collapse(call_collapse_key(call_id))
    .push_only()
    .data(serde_json::json!({ "conversation_id": conversation_id, "call_id": call_id }))
    .call(CallSignal::Stop)
}

/// A call the recipient did not answer. `caller` is `None` when the
/// caller's account is gone: the notice still comes, and stops the ring.
pub(crate) fn missed_call(
    recipient: Uuid,
    caller: Option<(Uuid, &UserSummary)>,
    conv: &ConversationRow,
    call_id: Uuid,
    video: bool,
) -> NotificationRequest {
    let gone = UserSummary { deleted: true, ..Default::default() };
    let (caller_id, caller) = match caller {
        Some((id, summary)) => (Some(id), summary),
        None => (None, &gone),
    };
    let name = name_of(caller);
    let body = if video {
        Localized::new(
            format!("{name}さんからのビデオ通話に出られなかったよ"),
            format!("Missed video call from {name}"),
        )
    } else {
        Localized::new(format!("{name}さんからの音声通話に出られなかったよ"), format!("Missed voice call from {name}"))
    };
    let request =
        NotificationRequest::new(recipient, KIND_CALL, call_title(caller, conv), body, conversation_path(conv.id))
            .collapse(call_collapse_key(call_id))
            .data(serde_json::json!({ "conversation_id": conv.id, "call_id": call_id, "video": video, "missed": true }))
            .call(CallSignal::Missed);
    match caller_id {
        Some(id) => request.actor(id),
        None => request,
    }
}

/// What a POV notification is about.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum PovNotice {
    Requested,
    Answered,
    Saved,
}

pub(crate) fn pov(
    recipient: Uuid,
    notice: PovNotice,
    actor: &UserSummary,
    actor_id: Uuid,
    request: &PovRow,
) -> NotificationRequest {
    let name = name_of(actor);
    let conversation_id = request.conversation_id;
    let message_id = match notice {
        PovNotice::Requested => request.request_message_id,
        PovNotice::Answered | PovNotice::Saved => request.reply_message_id,
    };
    let (body, what) = match notice {
        PovNotice::Requested => (
            Localized::new(
                "📸 POVリクエストが届いたよ！今いる場所を見せてね",
                "📸 wants your POV — show where you are right now!",
            ),
            "requested",
        ),
        PovNotice::Answered => (
            Localized::new("📸 POVが届いたよ！24時間で消えるよ", "📸 sent their POV — it disappears in 24 hours!"),
            "answered",
        ),
        PovNotice::Saved => (Localized::new("あなたのPOVを保存したよ✨", "saved your POV ✨"), "saved"),
    };
    NotificationRequest::new(recipient, KIND_POV, Localized::same(name), body, conversation_path(conversation_id))
        .actor(actor_id)
        .collapse(format!("chat-pov:{}", request.id))
        // The message it is about, so that it goes with the message.
        .data(serde_json::json!({
            "conversation_id": conversation_id,
            "pov_request_id": request.id,
            "message_id": message_id,
            "event": what,
        }))
}

#[cfg(test)]
mod tests {
    use tokuly_proto::media::Attachment;

    use super::*;
    use crate::model::kind;

    fn row(kind: i16, text: &str, attachments: Vec<Attachment>) -> MessageRow {
        MessageRow {
            id: new_id(),
            conversation_id: new_id(),
            seq: 7,
            sender_id: Some(new_id()),
            kind,
            client_id: None,
            text: text.to_owned(),
            mentions: serde_json::json!([]),
            mention_all: false,
            stamp_id: None,
            attachments: serde_json::to_value(attachments).unwrap(),
            location: None,
            mini_app_card: None,
            link: Default::default(),
            reply_to_id: None,
            forwarded: false,
            forwarded_sender_id: None,
            system: None,
            call_id: None,
            pov_request_id: None,
            edited_at: None,
            deleted_at: None,
            created_at: now(),
            mls_epoch: None,
            mls_device_id: None,
            mls_ciphertext: None,
            mls_control: false,
            expires_at: None,
            as_group: false,
            answer_state: None,
            answer_revision: 0,
        }
    }

    fn conversation(kind: i16, name: &str) -> ConversationRow {
        ConversationRow {
            id: new_id(),
            kind,
            user_lo: None,
            user_hi: None,
            name: name.to_owned(),
            icon: None,
            icon_asset_id: None,
            member_count: 2,
            last_seq: 7,
            last_message_id: None,
            last_activity_at: now(),
            read_only: false,
            join_approval: false,
            members_can_invite: false,
            emoji: String::new(),
            asks_first: false,
            links_for_friends: false,
            owner_can_close: false,
            disappear_after_seconds: 0,
            disappear_set_by: None,
            only_managers_post: false,
            members_hidden: false,
            slow_mode_seconds: 0,
            created_at: now(),
        }
    }

    fn user(name: &str) -> UserSummary {
        UserSummary { id: new_id().to_string(), handle: "taro".into(), display_name: name.into(), ..Default::default() }
    }

    fn attachment(kind: AssetKind) -> Attachment {
        Attachment { kind: kind.into(), ..Default::default() }
    }

    #[test]
    fn teasers_describe_every_kind_of_message() {
        assert_eq!(teaser(&row(msg::TEXT, "今どこ？\n駅前だよ", vec![])).ja, "今どこ？ 駅前だよ");
        assert_eq!(teaser(&row(msg::STAMP, "", vec![])).en, "Sent a stamp");
        assert_eq!(teaser(&row(msg::HELLO, "", vec![])).ja, "👋 やっほー！");
        let photos = vec![attachment(AssetKind::ASSET_KIND_IMAGE), attachment(AssetKind::ASSET_KIND_IMAGE)];
        assert_eq!(teaser(&row(msg::MEDIA, "", photos.clone())).ja, "📷 写真を2枚送信したよ");
        assert_eq!(teaser(&row(msg::MEDIA, "見て！", photos)).en, "📷 見て！");
        let mixed = vec![attachment(AssetKind::ASSET_KIND_IMAGE), attachment(AssetKind::ASSET_KIND_VIDEO)];
        assert_eq!(teaser(&row(msg::MEDIA, "", mixed.clone())).ja, "📷 写真と動画を2件送信したよ");
        assert_eq!(teaser(&row(msg::MEDIA, "", mixed)).en, "📷 Sent 2 photos and videos");
        assert_eq!(
            teaser(&row(msg::MEDIA, "", vec![attachment(AssetKind::ASSET_KIND_AUDIO)])).en,
            "🎤 Sent a voice message"
        );
        assert_eq!(
            teaser(&row(msg::MEDIA, "", vec![attachment(AssetKind::ASSET_KIND_FILE)])).ja,
            "📎 ファイルを送信したよ"
        );
    }

    #[test]
    fn direct_messages_are_titled_with_the_sender_and_groups_with_their_name() {
        let sender = "たろう";
        let sender_id = new_id();
        let recipient = new_id();
        let text = row(msg::TEXT, "やっほー", vec![]);

        let direct =
            message(recipient, KIND_MESSAGE, Some(sender), sender_id, &conversation(kind::DIRECT, ""), &text, None);
        assert_eq!((direct.title.ja.as_str(), direct.body.ja.as_str()), ("たろう", "やっほー"));
        assert!(direct.push && !direct.inbox, "messages do not fill the notification inbox");
        assert_eq!(direct.actor_id, Some(sender_id));

        let group = conversation(kind::GROUP, "放課後");
        let in_group = message(recipient, KIND_MESSAGE, Some(sender), sender_id, &group, &text, None);
        assert_eq!((in_group.title.ja.as_str(), in_group.body.ja.as_str()), ("放課後", "たろう: やっほー"));
        assert_eq!(in_group.collapse_key.as_deref(), Some(format!("chat:{}", group.id).as_str()));

        let request =
            message(recipient, KIND_REQUEST, Some(sender), sender_id, &conversation(kind::DIRECT, ""), &text, None);
        assert!(request.inbox && request.push);
        assert!(request.body.en.starts_with("Message request"));
        assert!(!request.body.ja.contains("やっほー"), "a request does not quote the stranger");
    }

    #[test]
    fn a_push_about_a_message_with_an_end_is_stored_without_its_words() {
        let sender = "たろう";
        let mut row = row(msg::TEXT, "ひみつの話", vec![]);
        row.expires_at = Some(now() + chrono::Duration::hours(1));
        let group = conversation(kind::GROUP, "放課後");
        let picture = Some("https://media.example/img/a.webp".to_owned());
        for kind in [KIND_MESSAGE, KIND_MENTION] {
            let request = message(new_id(), kind, Some(sender), new_id(), &group, &row, picture.clone());
            let stored = serde_json::to_string(&request).unwrap();
            assert!(!stored.contains("ひみつ") && !stored.contains("media.example"), "{stored}");
            assert!(request.quoting.unwrap().ja.contains("たろう"));
            assert!(!request.inbox && request.ttl_seconds.is_some_and(|ttl| ttl <= 3600));
        }
        let reacted = reaction(new_id(), sender, new_id(), &group, &row, "👍");
        assert!(!serde_json::to_string(&reacted).unwrap().contains("ひみつ"));
        assert_eq!(reacted.quoting.unwrap().en, "たろう reacted 👍 to: ");
        row.expires_at = None;
        let kept = reaction(new_id(), sender, new_id(), &group, &row, "👍");
        assert!(kept.quoting.is_none() && kept.body.en.ends_with("to: ひみつの話"));
    }

    #[test]
    fn only_ringing_calls_are_urgent_and_missed_calls_replace_them() {
        let caller = user("はなこ");
        let caller_id = new_id();
        let call_id = new_id();
        let direct = conversation(kind::DIRECT, "");
        let ringing = incoming_call(new_id(), &caller, caller_id, &direct, call_id, true, Some(45));
        assert!(ringing.urgent && !ringing.inbox);
        assert_eq!(ringing.ttl_seconds, Some(45), "a ring is not delivered after it stopped ringing");
        let quiet =
            incoming_call(new_id(), &caller, caller_id, &conversation(kind::GROUP, "部活"), call_id, false, None);
        assert!(!quiet.urgent && quiet.ttl_seconds.is_none());
        let missed = missed_call(new_id(), Some((caller_id, &caller)), &direct, call_id, true);
        assert!(!missed.urgent && missed.inbox);
        assert_eq!(missed.collapse_key, ringing.collapse_key);
    }

    #[test]
    fn a_ring_is_stopped_by_the_missed_notice_or_an_answer_elsewhere() {
        let caller = user("はなこ");
        let (caller_id, call_id, recipient) = (new_id(), new_id(), new_id());
        let direct = conversation(kind::DIRECT, "");
        let ringing = incoming_call(recipient, &caller, caller_id, &direct, call_id, false, Some(45));
        assert_eq!(ringing.call, Some(CallSignal::Ring));
        let quiet =
            incoming_call(recipient, &caller, caller_id, &conversation(kind::GROUP, "部活"), call_id, false, None);
        assert_eq!(quiet.call, None, "a large group is told, not rung");
        assert_eq!(
            missed_call(recipient, Some((caller_id, &caller)), &direct, call_id, false).call,
            Some(CallSignal::Missed)
        );
        // The caller's account is gone: still missed, from nobody nameable.
        let orphan = missed_call(recipient, None, &direct, call_id, false);
        assert_eq!((orphan.call, orphan.actor_id), (Some(CallSignal::Missed), None));
        assert_eq!(orphan.collapse_key, ringing.collapse_key);
        assert!(orphan.body.ja.contains("退会したユーザー"));

        let removed = no_longer_rung(recipient, direct.id, call_id);
        assert_eq!((removed.call, removed.inbox, removed.actor_id), (Some(CallSignal::Stop), false, None));
        assert_eq!(removed.collapse_key, ringing.collapse_key);

        let elsewhere = answered_elsewhere(recipient, direct.id, call_id);
        assert_eq!(elsewhere.call, Some(CallSignal::Stop));
        assert!(elsewhere.push && !elsewhere.inbox);
        assert_eq!(elsewhere.actor_id, None, "notify drops requests about one's own action");
        assert_eq!(elsewhere.collapse_key, ringing.collapse_key);
    }

    #[test]
    fn deleted_and_nameless_users_still_have_a_name() {
        assert_eq!(name_of(&UserSummary { handle: "taro".into(), ..Default::default() }), "@taro");
        assert_eq!(name_of(&UserSummary { deleted: true, ..Default::default() }), "退会したユーザー");
    }
}
