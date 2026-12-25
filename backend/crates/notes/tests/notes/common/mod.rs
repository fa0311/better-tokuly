//! Shared fixtures for the notes integration tests.
//!
//! Every test starts its own app ([`start`]) against its module's
//! database and creates its own users. Lists that are global (the global
//! timeline, trending hashtags) are asserted on through things only the
//! test itself made: its own notes, or hashtags from [`unique`].
#![allow(dead_code)] // each test binary uses its own subset

use std::time::Duration;

use serde::{Serialize, de::DeserializeOwned};
use tokuly_core::{egress::Policy, error::AppResult, events::Event};
use tokuly_media::{
    Looks,
    link_preview::Previews,
    text_links::{self, LookUpJob},
};
use tokuly_notes::{Notes, NotesConfig};
use tokuly_proto::{
    common::{PageRequest, Visibility},
    media::{AssetKind, AssetPurpose},
    notes::{notes_event::Event as Push, *},
    social::{
        AddCircleMembersRequest, AddCircleMembersResponse, BlockUserRequest, BlockUserResponse, CircleKind,
        CreateCircleRequest, CreateCircleResponse, FollowRequest, FollowResponse, FollowSettings, FriendSource,
        ListCirclesRequest, ListCirclesResponse, RespondFriendRequestRequest, RespondFriendRequestResponse,
        SendFriendRequestRequest, SendFriendRequestResponse, UpdateFollowSettingsRequest, UpdateFollowSettingsResponse,
        follow_request, send_friend_request_request::Target,
    },
};
use tokuly_social::{Social, SocialConfig};
use tokuly_testkit::{FrameListener, RpcError, TestApp, TestUser};
use uuid::Uuid;

pub const MIGRATIONS: &[&str] = &["0001", "0100", "0200", "0400", "0500", "0700", "1400", "1700"];

/// How long to wait for a realtime frame that should arrive (generous: the
/// machine may be busy compiling something else).
pub const SOON: Duration = Duration::from_secs(5);
/// How long to listen when asserting that nothing arrives.
pub const QUIET: Duration = Duration::from_millis(300);

/// A running app plus the domain behind it, for calling its public Rust
/// API, running its workers and delivering events by hand.
pub struct Ctx {
    pub app: TestApp,
    pub notes: Notes,
}

pub async fn start() -> Ctx {
    start_with(NotesConfig::default()).await
}

pub async fn start_with(cfg: NotesConfig) -> Ctx {
    let mut domain = None;
    let app = TestApp::start(MIGRATIONS, |core, identity, router| {
        // The social domain is here for its RPCs: tests make friends and
        // block people the way clients do.
        let social = Social::new(core.clone(), identity.clone(), SocialConfig::default()).expect("social domain");
        let notes = Notes::new(core.clone(), identity.clone(), cfg).expect("notes domain");
        let router = notes.register(social.register(identity.register(router)));
        domain = Some(notes);
        router
    })
    .await;
    Ctx { app, notes: domain.expect("register ran") }
}

/// A lowercase string no other test uses, e.g. for hashtags.
pub fn unique(prefix: &str) -> String {
    format!("{prefix}{}", tokuly_core::ids::random_base62(10).to_ascii_lowercase())
}

pub fn page<P: buffa::ProtoBox<PageRequest>>(limit: i32, cursor: &str) -> buffa::MessageField<PageRequest, P> {
    buffa::MessageField::some(PageRequest { limit, cursor: cursor.to_owned(), ..Default::default() })
}

pub fn id(value: &str) -> Uuid {
    value.parse().expect("an ID")
}

/// The texts of the notes of a timeline page, in order.
pub fn texts(entries: &[TimelineEntry]) -> Vec<&str> {
    entries.iter().map(|entry| entry.note.text.as_str()).collect()
}

pub fn note_texts(notes: &[Note]) -> Vec<&str> {
    notes.iter().map(|note| note.text.as_str()).collect()
}

impl Ctx {
    /// Looks up the link of `id` as the job does, after the looks `before`.
    pub async fn look_up(&self, id: Uuid, before: Looks) -> AppResult<()> {
        let core = &self.app.core;
        let previews = Previews::new(Policy::default(), core.cfg.public_url()).unwrap();
        text_links::look(core, &previews, LookUpJob { table: "notes".into(), id, before }).await
    }

    /// Calls `tokuly.notes.v1.NoteService/<method>`.
    pub async fn note<Req: Serialize, Resp: DeserializeOwned>(
        &self,
        method: &str,
        user: Option<&TestUser>,
        request: &Req,
    ) -> Result<Resp, RpcError> {
        self.app.call(&format!("tokuly.notes.v1.NoteService/{method}"), user, request).await
    }

    /// Calls `tokuly.notes.v1.StoryService/<method>`.
    pub async fn story<Req: Serialize, Resp: DeserializeOwned>(
        &self,
        method: &str,
        user: Option<&TestUser>,
        request: &Req,
    ) -> Result<Resp, RpcError> {
        self.app.call(&format!("tokuly.notes.v1.StoryService/{method}"), user, request).await
    }

    /// The reason a `NoteService` RPC is rejected with.
    pub async fn note_reason<Req: Serialize>(&self, method: &str, user: Option<&TestUser>, request: &Req) -> String {
        match self.note::<_, serde_json::Value>(method, user, request).await {
            Ok(response) => panic!("NoteService/{method} should fail, got {response}"),
            Err(error) => error.reason,
        }
    }

    /// The reason a `StoryService` RPC is rejected with.
    pub async fn story_reason<Req: Serialize>(&self, method: &str, user: Option<&TestUser>, request: &Req) -> String {
        match self.story::<_, serde_json::Value>(method, user, request).await {
            Ok(response) => panic!("StoryService/{method} should fail, got {response}"),
            Err(error) => error.reason,
        }
    }

    /// A new user who has agreed to the note rules, so they can post.
    pub async fn member(&self, name: &str) -> TestUser {
        let user = self.app.user(name).await;
        let rules: GetNoteRulesResponse =
            self.note("GetNoteRules", Some(&user), &GetNoteRulesRequest::default()).await.unwrap();
        let _: AgreeToNoteRulesResponse = self
            .note(
                "AgreeToNoteRules",
                Some(&user),
                &AgreeToNoteRulesRequest { version: rules.version, ..Default::default() },
            )
            .await
            .unwrap();
        user
    }

    /// Makes two users friends through the social API.
    pub async fn befriend(&self, a: &TestUser, b: &TestUser) {
        let request = SendFriendRequestRequest {
            target: Some(Target::UserId(b.id.to_string())),
            source: FriendSource::FRIEND_SOURCE_PROFILE.into(),
            ..Default::default()
        };
        let sent: SendFriendRequestResponse = self
            .app
            .call("tokuly.social.v1.FriendService/SendFriendRequest", Some(a), &request)
            .await
            .expect("send friend request");
        let Some(request) = sent.request.as_option() else { return };
        let accept = RespondFriendRequestRequest { request_id: request.id.clone(), accept: true, ..Default::default() };
        let _: RespondFriendRequestResponse = self
            .app
            .call("tokuly.social.v1.FriendService/RespondFriendRequest", Some(b), &accept)
            .await
            .expect("accept friend request");
    }

    /// `follower` follows `followee` (an account that is not locked) through the social API.
    pub async fn follow(&self, follower: &TestUser, followee: &TestUser) {
        let request = FollowRequest {
            target: Some(follow_request::Target::UserId(followee.id.to_string())),
            ..Default::default()
        };
        let _: FollowResponse =
            self.app.call("tokuly.social.v1.FollowService/Follow", Some(follower), &request).await.expect("follow");
    }

    /// Locks or unlocks `user`'s account through the social API. The
    /// `social.follow.settings_changed` event is not delivered here: call
    /// [`Self::deliver_lock_change`] for that.
    pub async fn set_locked(&self, user: &TestUser, locked: bool) {
        let request = UpdateFollowSettingsRequest {
            settings: FollowSettings { locked, ..Default::default() }.into(),
            ..Default::default()
        };
        let _: UpdateFollowSettingsResponse = self
            .app
            .call("tokuly.social.v1.FollowService/UpdateFollowSettings", Some(user), &request)
            .await
            .expect("update follow settings");
    }

    /// Delivers the latest `social.follow.settings_changed` of `user` to the notes domain.
    pub async fn deliver_lock_change(&self, user: &TestUser) {
        let event =
            self.app.events_by("social.follow.settings_changed", user.id).await.pop().expect("a settings change");
        self.notes.handle_event(event).await.expect("handled");
    }

    /// Creates a custom circle of `owner` with `members` and returns its ID.
    pub async fn circle(&self, owner: &TestUser, name: &str, members: &[&TestUser]) -> String {
        let created: CreateCircleResponse = self
            .app
            .call(
                "tokuly.social.v1.CircleService/CreateCircle",
                Some(owner),
                &CreateCircleRequest { name: name.to_owned(), ..Default::default() },
            )
            .await
            .expect("create circle");
        let circle_id = created.circle.id.clone();
        self.add_to_circle(owner, &circle_id, members).await;
        circle_id
    }

    /// The ID of `owner`'s close-friends circle.
    pub async fn close_friends_circle(&self, owner: &TestUser) -> String {
        let circles: ListCirclesResponse = self
            .app
            .call("tokuly.social.v1.CircleService/ListCircles", Some(owner), &ListCirclesRequest::default())
            .await
            .expect("list circles");
        circles
            .circles
            .iter()
            .find(|circle| circle.kind == buffa::EnumValue::from(CircleKind::CIRCLE_KIND_CLOSE_FRIENDS))
            .map(|circle| circle.id.clone())
            .expect("a close-friends circle")
    }

    pub async fn add_to_circle(&self, owner: &TestUser, circle_id: &str, members: &[&TestUser]) {
        if members.is_empty() {
            return;
        }
        let request = AddCircleMembersRequest {
            circle_id: circle_id.to_owned(),
            user_ids: members.iter().map(|member| member.id.to_string()).collect(),
            ..Default::default()
        };
        let _: AddCircleMembersResponse = self
            .app
            .call("tokuly.social.v1.CircleService/AddCircleMembers", Some(owner), &request)
            .await
            .expect("add circle members");
    }

    /// `blocker` blocks `blocked` through the social API.
    pub async fn block(&self, blocker: &TestUser, blocked: &TestUser) {
        let request = BlockUserRequest { user_id: blocked.id.to_string(), ..Default::default() };
        let _: BlockUserResponse =
            self.app.call("tokuly.social.v1.FriendService/BlockUser", Some(blocker), &request).await.expect("block");
    }

    /// Posts a note for everyone, as changed by `fill`, and returns it.
    pub async fn post_with(&self, user: &TestUser, text: &str, fill: impl FnOnce(&mut CreateNoteRequest)) -> Note {
        let visibility = Visibility::VISIBILITY_PUBLIC.into();
        let mut request = CreateNoteRequest { text: text.to_owned(), visibility, ..Default::default() };
        fill(&mut request);
        let response: CreateNoteResponse = self
            .note("CreateNote", Some(user), &request)
            .await
            .unwrap_or_else(|e| panic!("posting {text:?} failed: {e}"));
        response.note.as_option().cloned().expect("the posted note")
    }

    /// Posts a plain note for everyone.
    pub async fn post(&self, user: &TestUser, text: &str) -> Note {
        self.post_with(user, text, |_| {}).await
    }

    pub async fn post_visible_to(&self, user: &TestUser, text: &str, visibility: Visibility) -> Note {
        self.post_with(user, text, |request| request.visibility = visibility.into()).await
    }

    pub async fn reply(&self, user: &TestUser, to: &Note, text: &str) -> Note {
        self.post_with(user, text, |request| request.reply_to_id = to.id.clone()).await
    }

    pub async fn quote(&self, user: &TestUser, of: &Note, text: &str) -> Note {
        self.post_with(user, text, |request| request.quote_of_id = of.id.clone()).await
    }

    /// The reason posting is rejected with.
    pub async fn post_reason(&self, user: &TestUser, text: &str, fill: impl FnOnce(&mut CreateNoteRequest)) -> String {
        let mut request = CreateNoteRequest { text: text.to_owned(), ..Default::default() };
        fill(&mut request);
        self.note_reason("CreateNote", Some(user), &request).await
    }

    pub async fn get_note(&self, viewer: Option<&TestUser>, note_id: &str) -> Result<Note, RpcError> {
        let response: GetNoteResponse =
            self.note("GetNote", viewer, &GetNoteRequest { note_id: note_id.to_owned(), ..Default::default() }).await?;
        Ok(response.note.as_option().cloned().expect("the note"))
    }

    pub async fn like(&self, user: &TestUser, note: &Note) -> NoteCounters {
        let response: LikeNoteResponse = self
            .note("LikeNote", Some(user), &LikeNoteRequest { note_id: note.id.clone(), ..Default::default() })
            .await
            .expect("like");
        response.counters.as_option().cloned().expect("counters")
    }

    pub async fn renote(&self, user: &TestUser, note: &Note) -> NoteCounters {
        let response: RenoteNoteResponse = self
            .note("RenoteNote", Some(user), &RenoteNoteRequest { note_id: note.id.clone(), ..Default::default() })
            .await
            .expect("renote");
        response.counters.as_option().cloned().expect("counters")
    }

    pub async fn delete_note(&self, user: &TestUser, note: &Note) {
        let _: DeleteNoteResponse = self
            .note("DeleteNote", Some(user), &DeleteNoteRequest { note_id: note.id.clone(), ..Default::default() })
            .await
            .expect("delete note");
    }

    /// A finished upload of `owner`, as the media domain leaves it.
    pub async fn upload(&self, owner: &TestUser, purpose: AssetPurpose, kind: AssetKind) -> String {
        tokuly_media::testing::ready_asset(&self.app.core, owner.id, purpose, kind)
            .await
            .expect("asset fixture")
            .id
            .to_string()
    }

    pub async fn note_image(&self, owner: &TestUser) -> String {
        self.upload(owner, AssetPurpose::ASSET_PURPOSE_NOTE_IMAGE, AssetKind::ASSET_KIND_IMAGE).await
    }

    pub async fn note_video(&self, owner: &TestUser) -> String {
        self.upload(owner, AssetPurpose::ASSET_PURPOSE_NOTE_VIDEO, AssetKind::ASSET_KIND_VIDEO).await
    }

    pub async fn story_image(&self, owner: &TestUser) -> String {
        self.upload(owner, AssetPurpose::ASSET_PURPOSE_STORY, AssetKind::ASSET_KIND_IMAGE).await
    }

    /// Posts a story of `photos` photos built by `fill` and returns it.
    pub async fn story_with(
        &self,
        owner: &TestUser,
        title: &str,
        photos: usize,
        fill: impl FnOnce(&mut CreateStoryRequest),
    ) -> Story {
        let mut items = Vec::new();
        for index in 0..photos {
            items.push(StoryItemInput {
                content: Some(story_item_input::Content::AssetId(self.story_image(owner).await)),
                caption: format!("photo {}", index + 1),
                ..Default::default()
            });
        }
        let mut request = CreateStoryRequest { title: title.to_owned(), items, ..Default::default() };
        fill(&mut request);
        let response: CreateStoryResponse = self
            .story("CreateStory", Some(owner), &request)
            .await
            .unwrap_or_else(|e| panic!("posting story {title:?} failed: {e}"));
        response.story.as_option().cloned().expect("the posted story")
    }

    /// Posts a one-photo story for all friends.
    pub async fn post_story(&self, owner: &TestUser, title: &str) -> Story {
        self.story_with(owner, title, 1, |_| {}).await
    }

    pub async fn get_story(&self, viewer: &TestUser, story_id: &str) -> Result<Story, RpcError> {
        let response: GetStoryResponse = self
            .story("GetStory", Some(viewer), &GetStoryRequest { story_id: story_id.to_owned(), ..Default::default() })
            .await?;
        Ok(response.story.as_option().cloned().expect("the story"))
    }

    pub async fn watch(&self, viewer: &TestUser, story: &Story) {
        let _: MarkStoryViewedResponse = self
            .story(
                "MarkStoryViewed",
                Some(viewer),
                &MarkStoryViewedRequest { story_id: story.id.clone(), ..Default::default() },
            )
            .await
            .expect("mark viewed");
    }

    /// Makes a story as old as if it had been posted `hours` ago (and
    /// expired, if that is more than its lifetime).
    pub async fn age_story(&self, story: &Story, hours: i64) {
        sqlx::query("UPDATE stories SET created_at = created_at - make_interval(hours => $2::int), expires_at = expires_at - make_interval(hours => $2::int) WHERE id = $1")
            .bind(id(&story.id))
            .bind(hours as i32)
            .execute(&self.app.core.db)
            .await
            .expect("age story");
    }

    /// Makes an account look `days` old.
    pub async fn age_account(&self, user: &TestUser, days: i32) {
        sqlx::query("UPDATE users SET created_at = created_at - make_interval(days => $2) WHERE id = $1")
            .bind(user.id)
            .bind(days)
            .execute(&self.app.core.db)
            .await
            .expect("age account");
    }

    /// Notification requests (`notify.requested`) addressed to `user`, by kind.
    pub async fn notifications_for(&self, user: Uuid, kind: &str) -> Vec<Event> {
        self.app
            .events("notify.requested")
            .await
            .into_iter()
            .filter(|event| {
                event.data["user_id"] == serde_json::json!(user) && event.data["kind"] == serde_json::json!(kind)
            })
            .collect()
    }

    /// Activity entries (`activity.recorded`) of `user`, by kind.
    pub async fn activities_of(&self, user: Uuid, kind: &str) -> Vec<Event> {
        self.app
            .events_by("activity.recorded", user)
            .await
            .into_iter()
            .filter(|event| event.data["kind"] == serde_json::json!(kind))
            .collect()
    }

    /// Search index changes (`search.changed`) about one document, oldest first.
    pub async fn search_changes(&self, kind: &str, doc_id: Uuid) -> Vec<Event> {
        self.app
            .events("search.changed")
            .await
            .into_iter()
            .filter(|event| {
                event.data["kind"] == serde_json::json!(kind) && event.data["id"] == serde_json::json!(doc_id)
            })
            .collect()
    }

    /// Whether the last search change about a document left it in the index.
    pub async fn is_indexed(&self, kind: &str, doc_id: Uuid) -> bool {
        self.search_changes(kind, doc_id).await.last().is_some_and(|event| !event.data["doc"].is_null())
    }
}

/// The next notes event pushed to a listener (other frames are skipped).
pub async fn next_push(listener: &mut FrameListener) -> Option<Push> {
    listener.next_event::<NotesEvent>(SOON).await?.event
}

/// Every notes event pushed to a listener within `window`.
pub async fn pushes(listener: &mut FrameListener, window: Duration) -> Vec<Push> {
    listener.events::<NotesEvent>(window).await.into_iter().filter_map(|event| event.event).collect()
}

/// The ranking of trends is one for all: a test that makes one and reads it holds this, so that no other test's
/// comes in between.
pub async fn trends_lock() -> tokio::sync::MutexGuard<'static, ()> {
    static LOCK: tokio::sync::Mutex<()> = tokio::sync::Mutex::const_new(());
    LOCK.lock().await
}

/// An item that is a thing of this instance, as a client sends it.
pub fn thing(url: &str, caption: &str) -> StoryItemInput {
    StoryItemInput {
        content: Some(story_item_input::Content::ThingUrl(url.to_owned())),
        caption: caption.to_owned(),
        ..Default::default()
    }
}

/// The photo or video of a story's item.
pub fn media(item: &StoryItem) -> &tokuly_proto::media::Attachment {
    match &item.content {
        Some(story_item::Content::Media(media)) => media,
        other => panic!("not a photo or a video: {other:?}"),
    }
}
