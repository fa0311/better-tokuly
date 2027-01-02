//! Glue between domains that must not depend on each other.
//!
//! A domain that needs something from a domain above it in the dependency
//! graph defines a small trait for it; the bridge here implements that trait
//! with the other domain's API. The server is the only crate that sees both
//! sides, so the domains stay independent.
use std::{
    collections::{HashMap, HashSet},
    sync::Arc,
};

use async_trait::async_trait;
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_admin::{HiddenOwners, ReportEvidence, ReportedSubjects};
use tokuly_chat::{Chat, NoteAbove, NoteAnswered, NoteQuestion, NoteQuestions, NoteUnanswered};
use tokuly_community::Community;
use tokuly_core::{
    outbound::Localized,
    prelude::*,
    staff_looks::SiteRole,
    subject::{Authorship, SubjectInfo},
    takedown::HandedOver,
};
use tokuly_dev::{ConversationNotices, ImageStore, SocialGraph};
use tokuly_engagement::{ChannelDirectory, Engagement};
use tokuly_federation::{
    Federation, People, Polled, PublicMedia, PublicNote, PublicNotes, RemoteAuthor, RemotePost, RemoteTimeline,
    RemoteVote, Taken, TallyChange, clearing::Leaving,
};
use tokuly_media::{
    Media, assets,
    shown::{holders_showing, shown_by},
};
use tokuly_notes::{
    remote::{LeavingCounts, RemoteCounts},
    remote_polls::RemoteVotes,
};
use tokuly_plans::Plans;
use tokuly_proto::{
    admin::{CaseSubject, CaseUpload, SealedCheck, ViewCaseUploadResponse},
    common::{ChannelSummary, Image, StampRef, SubjectType},
    media::{Asset, AssetKind, AssetPurpose, AssetStatus},
};
use tokuly_quest::DirectChats;
use tokuly_shorts::{ClipDirectory, ClipMedia, ClipReach};
use tokuly_stamp::SendContext;
use tokuly_video::{PartyStamps, access::Viewer};

use crate::app::Domains;

/// Connects the domains to each other. Called once, after all of them exist.
pub fn connect(core: &Core, domains: &Domains) {
    domains.identity.add_profile_extension(Arc::new(AudienceForProfiles { core: core.clone() }));
    domains.video.set_party_stamps(Arc::new(StampsInParties { core: core.clone() }));
    domains.engagement.set_channel_directory(Arc::new(ChannelsForComments { core: core.clone() }));
    domains.quest.set_direct_chats(Arc::new(DirectChatsForStreaks { core: core.clone() }));
    domains.dev.set_images(Arc::new(ImagesForDevelopers { core: core.clone() }));
    domains.dev.set_conversation_notices(Arc::new(NoticesForBots { core: core.clone(), chat: domains.chat.clone() }));
    domains.dev.set_social_graph(Arc::new(SocialGraphForDevelopers { core: core.clone() }));
    domains.admin.set_hidden_owners(Arc::new(AnonymousAuthors {
        core: core.clone(),
        community: domains.community.clone(),
        chat: domains.chat.clone(),
        plans: domains.plans.clone(),
    }));
    domains.admin.set_report_evidence(Arc::new(EvidenceOfReports { media: domains.media.clone() }));
    domains.admin.set_community_names(Arc::new(NamesForAuditLog { community: domains.community.clone() }));
    domains.admin.set_reported_subjects(Arc::new(ReportedForModerators { engagement: domains.engagement.clone() }));
    domains.shorts.set_clip_directory(Arc::new(ClipsForShorts { core: core.clone() }));
    domains.federation.set_public_notes(Arc::new(NotesForFederation { notes: domains.notes.clone() }));
    crate::bot_lookups::connect(core, domains);
    domains.notes.set_bot(Arc::new(BotForNotes { chat: domains.chat.clone() }));
    domains.chat.set_note_questions(Arc::new(NotesForBot { notes: domains.notes.clone() }));
    domains.federation.set_remote_timeline(Arc::new(PostsFromOtherServers { core: core.clone() }));
    domains.notes.set_leaving_counts(Arc::new(CountsLeaving { federation: domains.federation.clone() }));
    domains.notes.set_remote_votes(Arc::new(VotesElsewhere { federation: domains.federation.clone() }));
    domains.federation.set_people(Arc::new(PeopleWhoGoAlong { social: domains.social.clone() }));
}

/// Whether a note asks Tokuly Bot: notes asks as it is posted, the chat domain knows whom the bot answers.
struct BotForNotes {
    chat: Chat,
}

#[async_trait]
impl tokuly_notes::answers::AskedBot for BotForNotes {
    async fn asked_by(&self, author: Uuid, mentioned: &[Uuid]) -> AppResult<Option<Uuid>> {
        self.chat.asked_in_note(author, mentioned).await
    }
}

/// Tokuly Bot's answers in notes: the notes domain says what may be read with a question and keeps the answer as a
/// part of the note, the chat domain asks the AI service.
struct NotesForBot {
    notes: tokuly_notes::Notes,
}

#[async_trait]
impl NoteQuestions for NotesForBot {
    async fn question(&self, note_id: Uuid, asking: i64) -> AppResult<Option<NoteQuestion>> {
        Ok(self.notes.question_of(note_id, asking).await?.map(|question| NoteQuestion {
            asker: question.author_id,
            text: question.text,
            pictures: question.pictures,
            videos: question.videos,
            left_out: question.left_out,
            above: question
                .above
                .into_iter()
                .map(|note| NoteAbove {
                    id: note.id,
                    author_id: note.author_id,
                    text: note.text,
                    pictured: note.pictured,
                    answer: note.answer,
                    answer_from: note.answer_from,
                })
                .collect(),
        }))
    }

    async fn reads(&self, note_id: Uuid, asking: i64, read: &[Uuid]) -> AppResult<bool> {
        self.notes.reads(note_id, asking, read).await
    }

    async fn answered(&self, note_id: Uuid, asking: i64, answer: NoteAnswered) -> AppResult<()> {
        use tokuly_notes::answers::Outcome;
        use tokuly_proto::notes::NoteAnswerFailure::{
            NOTE_ANSWER_FAILURE_LIMITED, NOTE_ANSWER_FAILURE_NOT_ALLOWED, NOTE_ANSWER_FAILURE_REFUSED,
            NOTE_ANSWER_FAILURE_UNAVAILABLE,
        };
        let outcome = match answer {
            NoteAnswered::With { text, left_out } => Outcome::Answered { text, left_out },
            NoteAnswered::Not(why) => Outcome::Failed(match why {
                NoteUnanswered::Limited => NOTE_ANSWER_FAILURE_LIMITED,
                NoteUnanswered::Unavailable => NOTE_ANSWER_FAILURE_UNAVAILABLE,
                NoteUnanswered::Refused => NOTE_ANSWER_FAILURE_REFUSED,
                NoteUnanswered::NotAllowed => NOTE_ANSWER_FAILURE_NOT_ALLOWED,
            }),
        };
        self.notes.keep_answer(note_id, asking, outcome).await.map(drop)
    }
}

/// Taking follows and blocks along with an account that moved: federation decides, the social domain does it.
struct PeopleWhoGoAlong {
    social: tokuly_social::Social,
}

#[async_trait]
impl People for PeopleWhoGoAlong {
    async fn followers(&self, user_id: Uuid, after: Option<Uuid>, limit: i64) -> AppResult<Vec<Uuid>> {
        self.social.followers_after(user_id, after, limit).await
    }

    async fn follow_instead(&self, follower: Uuid, new: Uuid) -> AppResult<bool> {
        self.social.follow_instead(follower, new).await
    }

    async fn unfollow(&self, follower: Uuid, old: Uuid) -> AppResult<()> {
        self.social.unfollow(follower, old).await
    }

    async fn blockers(&self, user_id: Uuid) -> AppResult<Vec<Uuid>> {
        self.social.blockers_of(user_id).await
    }

    async fn in_a_block(&self, one: Uuid, other: Uuid) -> AppResult<bool> {
        tokuly_social::graph::is_blocked_either(&self.social.core, one, other).await
    }

    async fn block(&self, blocker: Uuid, new: Uuid) -> AppResult<()> {
        self.social.block_moved(blocker, new).await
    }
}

/// Publishing notes on other servers: federation asks, the notes domain
/// answers with what everyone may see (`tokuly_notes::listed`).
struct NotesForFederation {
    notes: tokuly_notes::Notes,
}

fn public_note(note: tokuly_notes::listed::ListedNote) -> PublicNote {
    PublicNote {
        id: note.id,
        author_id: note.author_id,
        body: note.body,
        content_warning: note.content_warning,
        language: note.language,
        reply_to_id: note.reply_to_id,
        media: note.media.iter().map(|(shown, details)| PublicMedia::of(shown, details)).collect(),
        poll: note.poll,
        has_more: note.has_more,
        created_at: note.created_at,
        edited_at: note.edited_at,
        version: note.version,
    }
}

#[async_trait]
impl PublicNotes for NotesForFederation {
    async fn note(&self, note_id: Uuid) -> AppResult<Option<PublicNote>> {
        Ok(self.notes.listed_note(note_id).await?.map(public_note))
    }

    async fn hidden_by_suspension(&self, note_id: Uuid) -> AppResult<Option<Uuid>> {
        self.notes.hidden_by_suspension(note_id).await
    }

    async fn notes_by(&self, author_id: Uuid, before: Option<Uuid>, limit: i64) -> AppResult<Vec<PublicNote>> {
        Ok(self.notes.listed_notes_by(author_id, before, limit).await?.into_iter().map(public_note).collect())
    }

    async fn count_by(&self, author_id: Uuid) -> AppResult<i64> {
        self.notes.listed_note_count(author_id).await
    }

    async fn vote(&self, note_id: Uuid, actor_uri: &str, choice: &str) -> AppResult<bool> {
        self.notes.vote_from_elsewhere(note_id, actor_uri, choice).await
    }
}

/// Posts from other servers: federation decides what is taken, the notes
/// domain keeps it for the following timelines (`tokuly_notes::remote`).
struct PostsFromOtherServers {
    core: Core,
}

fn remote_author(author: &RemoteAuthor) -> tokuly_notes::remote::RemoteAuthor {
    tokuly_notes::remote::RemoteAuthor {
        actor_uri: author.actor_uri.clone(),
        address: author.address.clone(),
        display_name: author.display_name.clone(),
        profile_url: author.profile_url.clone(),
        avatar_url: author.avatar_url.clone(),
        emojis: author
            .emojis
            .iter()
            .map(|emoji| tokuly_notes::remote::RemoteEmoji { name: emoji.name.clone(), url: emoji.url.clone() })
            .collect(),
        suspended: author.suspended,
    }
}

fn remote_poll(poll: &Polled) -> tokuly_notes::remote_polls::Polled {
    use tokuly_notes::{
        remote::RemoteEmoji,
        remote_polls::{Polled as Kept, RemoteChoice, RemotePoll},
    };
    match poll {
        Polled::Nothing => Kept::Nothing,
        Polled::Elsewhere => Kept::Elsewhere,
        Polled::Poll(poll) => Kept::Poll(RemotePoll {
            choices: poll
                .choices
                .iter()
                .map(|choice| RemoteChoice {
                    name: choice.name.clone(),
                    text: choice.text.clone(),
                    votes: choice.votes,
                })
                .collect(),
            multiple: poll.multiple,
            voters: poll.voters,
            ends_at: poll.ends_at,
            closed: poll.closed,
            emojis: poll
                .emojis
                .iter()
                .map(|emoji| RemoteEmoji { name: emoji.name.clone(), url: emoji.url.clone() })
                .collect(),
        }),
    }
}

fn remote_post(post: &RemotePost) -> tokuly_notes::remote::RemotePost {
    use tokuly_federation::html::Inline;
    use tokuly_notes::remote::RemoteInline;
    tokuly_notes::remote::RemotePost {
        author_uri: post.author_uri.clone(),
        uri: post.uri.clone(),
        url: post.url.clone(),
        paragraphs: post
            .paragraphs
            .iter()
            .map(|paragraph| {
                paragraph
                    .iter()
                    .map(|piece| match piece {
                        Inline::Text(text) => RemoteInline::Text(text.clone()),
                        Inline::Link { url, label } => RemoteInline::Link { url: url.clone(), label: label.clone() },
                        Inline::Emoji { name, url } => RemoteInline::Emoji { name: name.clone(), url: url.clone() },
                    })
                    .collect()
            })
            .collect(),
        text: post.text.clone(),
        content_warning: post.content_warning.clone(),
        language: post.language.clone(),
        has_media: post.has_media,
        images: post
            .images
            .iter()
            .map(|image| tokuly_notes::remote::RemoteImage {
                url: image.url.clone(),
                alt: image.alt.clone(),
                width: image.width,
                height: image.height,
            })
            .collect(),
        media: post
            .media
            .iter()
            .map(|item| tokuly_notes::remote::RemoteMedia {
                kind: match item.kind {
                    tokuly_federation::RemoteMediaKind::Video => tokuly_notes::remote::RemoteMediaKind::Video,
                    tokuly_federation::RemoteMediaKind::Audio => tokuly_notes::remote::RemoteMediaKind::Audio,
                },
                url: item.url.clone(),
                alt: item.alt.clone(),
                width: item.width,
                height: item.height,
            })
            .collect(),
        poll: remote_poll(&post.poll),
        published_at: post.published_at,
        edited_at: post.edited_at,
        said: tokuly_notes::remote::Said { updated: post.said.updated, sent: post.said.sent },
    }
}

#[async_trait]
impl RemoteTimeline for PostsFromOtherServers {
    async fn add_reader(&self, tx: &mut PgConnection, user_id: Uuid, author: &RemoteAuthor) -> AppResult<()> {
        tokuly_notes::remote::add_reader(tx, user_id, &remote_author(author)).await
    }

    async fn remove_reader(&self, tx: &mut PgConnection, user_id: Uuid, actor_uri: Option<&str>) -> AppResult<()> {
        tokuly_notes::remote::remove_reader(tx, user_id, actor_uri).await
    }

    async fn author_changed(&self, tx: &mut PgConnection, changed: &RemoteAuthor) -> AppResult<()> {
        tokuly_notes::remote::author_changed(tx, &remote_author(changed)).await
    }

    async fn store(&self, tx: &mut Transaction<'_, Postgres>, post: &RemotePost, edit: bool) -> AppResult<Taken> {
        Ok(match tokuly_notes::remote::store(tx, &remote_post(post), edit).await? {
            tokuly_notes::remote::Taken::Nothing => Taken::Nothing,
            tokuly_notes::remote::Taken::Poll => Taken::Poll,
            tokuly_notes::remote::Taken::Post => Taken::Post,
        })
    }

    async fn vote_stands(&self, id: Uuid) -> AppResult<bool> {
        tokuly_notes::remote_polls::vote_stands(&self.core, id).await
    }

    async fn vote_failed(&self, tx: &mut PgConnection, id: Uuid) -> AppResult<()> {
        tokuly_notes::remote_polls::vote_failed(tx, id).await
    }

    async fn delete(&self, tx: &mut PgConnection, actor_uri: &str, uri: &str) -> AppResult<()> {
        tokuly_notes::remote::delete(tx, actor_uri, uri).await.map(|_| ())
    }

    async fn forget_authors(&self, tx: &mut PgConnection, actor_uris: &[String]) -> AppResult<()> {
        tokuly_notes::remote::forget_authors(tx, actor_uris).await
    }

    async fn close_server(&self, tx: &mut PgConnection, server: &str, names: &[String]) -> AppResult<()> {
        tokuly_notes::remote::close_server(tx, server, names).await
    }

    async fn open_server(&self, tx: &mut PgConnection, server: &str) -> AppResult<()> {
        tokuly_notes::remote::open_server(tx, server).await
    }

    async fn forget_voter(&self, tx: &mut PgConnection, actor_uri: &str) -> AppResult<()> {
        tokuly_notes::remote::forget_voter(tx, actor_uri).await
    }

    async fn set_counts(
        &self,
        tx: &mut PgConnection,
        note_id: Uuid,
        likes: i64,
        boosts: i64,
        replies: i64,
    ) -> AppResult<()> {
        tokuly_notes::remote::set_counts(tx, note_id, likes, boosts, replies).await
    }

    async fn mutes(&self, user_id: Uuid, text: &str) -> AppResult<bool> {
        tokuly_notes::remote::mutes_words(&self.core, user_id, text).await
    }

    async fn post_origin(&self, note_id: Uuid) -> AppResult<Option<(String, String)>> {
        tokuly_notes::remote::origin(&self.core, note_id).await
    }
}

/// What of a note's numbers is of a server being cleared away: federation knows who did what.
struct CountsLeaving {
    federation: Federation,
}

#[async_trait]
impl LeavingCounts for CountsLeaving {
    async fn leaving(&self, conn: &mut PgConnection, note_ids: &[Uuid]) -> AppResult<HashMap<Uuid, RemoteCounts>> {
        let leaving = self.federation.leaving_counts(conn, note_ids).await?;
        let counts = |Leaving { likes, boosts, replies }| RemoteCounts { likes, boosts, replies };
        Ok(leaving.into_iter().map(|(note_id, leaving)| (note_id, counts(leaving))).collect())
    }
}

/// Votes in polls of other servers: the notes domain keeps them, federation says who may cast one and sends it.
struct VotesElsewhere {
    federation: Federation,
}

#[async_trait]
impl RemoteVotes for VotesElsewhere {
    async fn may_vote(&self, user_id: Uuid, actor_uri: &str) -> AppResult<()> {
        self.federation.may_vote_elsewhere(user_id, actor_uri).await
    }

    async fn send(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        vote: &tokuly_notes::remote_polls::RemoteVote,
    ) -> AppResult<()> {
        let vote = RemoteVote {
            id: vote.id,
            user_id: vote.user_id,
            actor_uri: vote.actor_uri.clone(),
            post_uri: vote.post_uri.clone(),
            names: vote.names.clone(),
        };
        self.federation.send_vote(tx, &vote).await
    }

    async fn tally_changed(
        &self,
        tx: &mut Transaction<'_, Postgres>,
        change: &tokuly_notes::remote_polls::TallyChange,
    ) -> AppResult<()> {
        let change = TallyChange {
            note_id: change.note_id,
            voter: change.voter.clone(),
            public: change.public,
            ended: change.ended,
        };
        self.federation.tally_changed(tx, &change).await
    }
}

/// Stamps in watch-party chat: the video domain asks, the stamp domain decides.
struct StampsInParties {
    core: Core,
}

#[async_trait]
impl PartyStamps for StampsInParties {
    async fn send_stamp(&self, user_id: Uuid, stamp_id: Uuid) -> AppResult<StampRef> {
        let stamp = tokuly_stamp::ensure_usable_in_public(&self.core, user_id, stamp_id, false).await?;
        // Party chat is live chat as far as usage statistics go.
        tokuly_stamp::record_send(&self.core, user_id, stamp_id, SendContext::LiveChat).await?;
        Ok(stamp)
    }
}

/// Commenting as a channel: engagement asks, the video domain owns channels.
struct ChannelsForComments {
    core: Core,
}

#[async_trait]
impl ChannelDirectory for ChannelsForComments {
    async fn owned_channel(&self, user_id: Uuid, channel_id: Uuid) -> AppResult<Option<ChannelSummary>> {
        let owned = tokuly_video::channels::owned_by(&self.core, user_id).await?;
        if !owned.iter().any(|channel| channel.id == channel_id) {
            return Ok(None);
        }
        Ok(self.summaries(&[channel_id]).await?.remove(&channel_id))
    }

    async fn summaries(&self, ids: &[Uuid]) -> AppResult<HashMap<Uuid, ChannelSummary>> {
        tokuly_video::channels::summaries(&self.core, ids).await
    }
}

/// Friend streaks: quest hears about a message with its conversation; chat
/// knows who the two people of a direct conversation are.
struct DirectChatsForStreaks {
    core: Core,
}

#[async_trait]
impl DirectChats for DirectChatsForStreaks {
    async fn members(&self, conversation_id: Uuid) -> AppResult<Option<(Uuid, Uuid)>> {
        tokuly_chat::direct_members(&self.core, conversation_id).await
    }
}

/// Application icons and bot avatars: the developer platform names an
/// upload, the media domain owns it.
struct ImagesForDevelopers {
    core: Core,
}

/// What an icon or a bot's avatar may have been uploaded as.
const DEVELOPER_IMAGE_PURPOSES: &[AssetPurpose] =
    &[AssetPurpose::ASSET_PURPOSE_AVATAR, AssetPurpose::ASSET_PURPOSE_CHANNEL_ICON];

#[async_trait]
impl ImageStore for ImagesForDevelopers {
    async fn image(&self, uploader: Uuid, asset_id: Uuid) -> AppResult<serde_json::Value> {
        let image = assets::require_image_json(&self.core, asset_id, uploader, DEVELOPER_IMAGE_PURPOSES).await?;
        // Everyone sees an icon. `hold` has the same audience.
        assets::admit(&self.core, &[asset_id], assets::Audience::OPEN).await?;
        Ok(image)
    }

    async fn hold(&self, tx: &mut PgConnection, asset_id: Uuid, holder: &str) -> AppResult<()> {
        // A slot holds one image.
        let shown = assets::Shown::as_admitted(assets::Audience::OPEN);
        assets::replace(tx, holder, &[asset_id], shown).await
    }

    async fn release(&self, tx: &mut PgConnection, holder: &str) -> AppResult<()> {
        assets::detach_holder(&mut *tx, holder).await?;
        Ok(())
    }
}

/// Notices in a bot's conversations (it changed hands): the developer
/// platform asks, the chat domain posts them.
struct NoticesForBots {
    core: Core,
    chat: Chat,
}

#[async_trait]
impl ConversationNotices for NoticesForBots {
    async fn post_to_direct_conversations(&self, account: Uuid, key: &str, notice: Localized) -> AppResult<()> {
        // Queued in batches (chat's job posts them): the event consumer that
        // asks is not held up by a bot with thousands of conversations.
        let conversations = tokuly_chat::direct_conversations_of(&self.core, account).await?;
        self.chat.queue_notices(&conversations, key, &notice).await
    }
}

/// The social graph the developer platform asks about: the friends a person
/// hands to a mini app, and the blocks a bot carries from its owner.
struct SocialGraphForDevelopers {
    core: Core,
}

#[async_trait]
impl SocialGraph for SocialGraphForDevelopers {
    async fn friends_among(&self, user_id: Uuid, candidates: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        let friends: HashSet<Uuid> = tokuly_social::graph::friend_ids(&self.core, user_id).await?.into_iter().collect();
        Ok(candidates.iter().copied().filter(|id| friends.contains(id)).collect())
    }

    async fn bot_owner_changed(&self, bot_id: Uuid, owners: &[Uuid]) -> AppResult<()> {
        tokuly_social::graph::bot_owner_changed(&self.core, bot_id, owners).await
    }
}

/// Reports about posts in anonymous channels and about messages in anonymous
/// groups arrive without an owner: the admin domain asks, the community or the
/// chat domain knows who wrote them, and who else is involved and must therefore
/// not be told. Only the moderation queue gets the answer. A question or a
/// response to a prompt as its recipient got it is the same: the ask
/// domain knows who sent it, and neither the sender nor the recipient is told.
///
/// An upload that screening asks about hides its owner where what shows it
/// did (an anonymous post, a question asked without a name), also when that is
/// gone: each of them writes down what it shows as it is sent. A personal stamp
/// names its owner to nobody but them; involved in it is whoever is in an
/// anonymous group where they sent it.
struct AnonymousAuthors {
    core: Core,
    community: Community,
    chat: Chat,
    plans: Plans,
}

#[async_trait]
impl HiddenOwners for AnonymousAuthors {
    async fn authorship(&self, subject_type: SubjectType, subject_id: Uuid) -> AppResult<Authorship> {
        // Asked when a case is opened, which outlives what it is about.
        match subject_type {
            SubjectType::SUBJECT_TYPE_UPLOAD => {
                self.chat.asked_for_moderation(subject_type, subject_id).await?;
                self.community.asked_for_moderation(subject_type, subject_id).await?;
                tokuly_ask::asked_for_moderation(&self.core, subject_id).await?;
                assets::authorship_of(&self.core, subject_id).await
            }
            SubjectType::SUBJECT_TYPE_CHAT_MESSAGE => self.chat.authorship_for_moderation(subject_id).await,
            SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION => {
                tokuly_ask::authorship_for_moderation(&self.core, subject_id).await
            }
            SubjectType::SUBJECT_TYPE_STAMP => {
                self.chat.asked_for_moderation(subject_type, subject_id).await?;
                let made = tokuly_stamp::personal::authorship_of(&self.core, subject_id).await?;
                // One that is gone is known by the groups it was sent to.
                let hidden = made.hidden || self.chat.was_shown_unnamed(subject_type, subject_id).await?;
                Ok(Authorship { hidden, ..made })
            }
            SubjectType::SUBJECT_TYPE_PLAN => Ok(Authorship::named(self.plans.host_of(subject_id).await?)),
            _ => {
                self.community.asked_for_moderation(subject_type, subject_id).await?;
                self.community.authorship_for_moderation(subject_type, subject_id).await
            }
        }
    }

    async fn is_party(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        subject_id: Uuid,
        user_id: Uuid,
    ) -> AppResult<bool> {
        match subject_type {
            SubjectType::SUBJECT_TYPE_STAMP => {
                self.chat.is_party_to_shown(&mut *conn, subject_type, subject_id, user_id).await
            }
            SubjectType::SUBJECT_TYPE_CHAT_MESSAGE => {
                self.chat.is_party_for_moderation(conn, subject_id, user_id).await
            }
            SubjectType::SUBJECT_TYPE_RECEIVED_QUESTION => {
                tokuly_ask::is_party_for_moderation(conn, subject_id, user_id).await
            }
            SubjectType::SUBJECT_TYPE_UPLOAD => {
                Ok(self.chat.is_party_to_shown(&mut *conn, subject_type, subject_id, user_id).await?
                    || self.community.is_party_for_moderation(&mut *conn, subject_type, subject_id, user_id).await?
                    || tokuly_ask::is_party_to_upload(conn, subject_id, user_id).await?)
            }
            _ => self.community.is_party_for_moderation(conn, subject_type, subject_id, user_id).await,
        }
    }
}

/// Uploads of reported content: the admin domain holds them for a case, and
/// media knows which they are (`tokuly_media::shown`) and keeps them, whatever
/// becomes of the content.
struct EvidenceOfReports {
    media: Media,
}

/// What keeps or shows the uploads of a case about this subject.
fn case_holders(subject_type: SubjectType, subject_id: Uuid, case_holder: &str, takedowns: &[Uuid]) -> Vec<String> {
    let mut holders = holders_showing(subject_type, subject_id);
    holders.push(case_holder.to_owned());
    holders.extend(takedowns.iter().map(|action_id| tokuly_media::takedown::holder(*action_id)));
    holders
}

/// Whether a file of a secret talk is what was sent there.
fn check_of(asset: &assets::AssetRow) -> SealedCheck {
    if !asset.is_evidence() {
        SealedCheck::SEALED_CHECK_UNSPECIFIED
    } else if asset.is_not_what_was_sent() {
        SealedCheck::SEALED_CHECK_DOES_NOT_MATCH
    } else if !asset.is_server_made() || asset.has_status(AssetStatus::ASSET_STATUS_FAILED) {
        // The reporter's device decrypted it, or it could not be opened for a reason of ours.
        SealedCheck::SEALED_CHECK_NOT_CHECKED
    } else if asset.is_ready() {
        SealedCheck::SEALED_CHECK_CHECKED
    } else {
        SealedCheck::SEALED_CHECK_PENDING
    }
}

/// A file has no renditions: it is shown or played from itself where a browser
/// can, and can be saved in any case.
fn kept_as_uploaded(asset: Asset) -> ViewCaseUploadResponse {
    let mut shown = ViewCaseUploadResponse { file_url: asset.url.clone(), ..Default::default() };
    match asset.content_type.split('/').next() {
        Some("image") => shown.image = Image { asset_id: asset.id, url: asset.url, ..Default::default() }.into(),
        Some("video") => shown.video_url = asset.url,
        Some("audio") => shown.audio_url = asset.url,
        _ => {}
    }
    shown
}

#[async_trait]
impl ReportEvidence for EvidenceOfReports {
    async fn hold(
        &self,
        conn: &mut PgConnection,
        subject_type: SubjectType,
        subject_id: Uuid,
        holder: &str,
    ) -> AppResult<()> {
        if subject_type != SubjectType::SUBJECT_TYPE_UPLOAD {
            assets::keep_shown_by(conn, subject_type, subject_id, holder).await?;
        } else {
            match assets::keep(&mut *conn, subject_id, holder).await {
                // Deleted before the case was opened.
                Err(error) if error.reason == "ASSET_NOT_FOUND" => {}
                attached => attached?,
            }
        }
        Ok(())
    }

    async fn take_over(&self, conn: &mut PgConnection, report_id: Uuid, holder: &str) -> AppResult<()> {
        assets::hand_over(conn, &tokuly_engagement::reports::report_holder(report_id), holder).await
    }

    async fn known_handed_in(&self, conn: &mut PgConnection, holder: &str) -> AppResult<bool> {
        assets::known_handed_in(conn, holder).await
    }

    async fn cases_keeping(&self, conn: &mut PgConnection, asset_id: Uuid) -> AppResult<Vec<Uuid>> {
        assets::cases_keeping(conn, asset_id).await
    }

    async fn keep_taken_down(
        &self,
        conn: &mut PgConnection,
        action_id: Uuid,
        used_by: &[String],
        upload: Option<Uuid>,
    ) -> AppResult<()> {
        tokuly_media::takedown::keep(conn, action_id, used_by, upload).await
    }

    async fn hand_taken_down_over(&self, conn: &mut PgConnection, handed: &HandedOver) -> AppResult<()> {
        tokuly_media::takedown::hand_over(conn, handed).await
    }

    async fn release(&self, conn: &mut PgConnection, holder: &str) -> AppResult<()> {
        assets::detach_holder(conn, holder).await?;
        Ok(())
    }

    async fn uploads(
        &self,
        staff_id: Uuid,
        role: &SiteRole,
        subject_type: SubjectType,
        subject_id: Uuid,
        holder: &str,
        takedowns: &[Uuid],
    ) -> AppResult<Vec<CaseUpload>> {
        let core = &self.media.core;
        let holders = case_holders(subject_type, subject_id, holder, takedowns);
        let mut uploads = Vec::new();
        for found in assets::evidence(core, &holders).await? {
            let mut shown_in = Vec::new();
            // For a case about an upload: where to find it. Private content
            // resolves for nobody who did not receive it, moderators included.
            if subject_type == SubjectType::SUBJECT_TYPE_UPLOAD {
                for (kind, id) in found.used_by.iter().filter_map(|holder| shown_by(holder)) {
                    match core.subjects.resolve_asked_for(kind, &id.to_string(), Some(staff_id), role).await {
                        Ok(info) => shown_in.push(CaseSubject {
                            title: info.title,
                            path: info.path.into(),
                            ..Default::default()
                        }),
                        Err(error) if error.is_not_found() => {}
                        Err(error) => return Err(error),
                    }
                }
            }
            let asset = &found.asset;
            let screening = found.screening;
            uploads.push(CaseUpload {
                asset_id: asset.id.to_string(),
                viewable: asset.image.is_some()
                    || asset.video().is_some()
                    || (asset.is_private_file() && (asset.is_ready() || !asset.is_server_made())),
                check: check_of(asset).into(),
                content_type: asset.content_type.clone(),
                size_bytes: asset.size_bytes,
                file_name: if asset.is_private_file() { asset.file_name.clone() } else { String::new() },
                held: found.held,
                refused: screening.as_ref().is_some_and(|s| s.refused),
                screened_at: opt_ts(screening.as_ref().map(|s| s.screened_at)),
                known_match: screening.as_ref().is_some_and(|s| s.matched),
                sexual_score: screening.as_ref().and_then(|s| s.sexual).unwrap_or_default(),
                violence_score: screening.as_ref().and_then(|s| s.violence).unwrap_or_default(),
                model: screening.map(|s| s.model).unwrap_or_default(),
                shown_in,
                remote_url: found.remote_url.unwrap_or_default(),
                ..Default::default()
            });
        }
        Ok(uploads)
    }

    async fn view_upload(
        &self,
        subject_type: SubjectType,
        subject_id: Uuid,
        holder: &str,
        takedowns: &[Uuid],
        asset_id: Uuid,
    ) -> AppResult<Option<ViewCaseUploadResponse>> {
        let holders = case_holders(subject_type, subject_id, holder, takedowns);
        let Some(row) = assets::view(&self.media.core, &holders, asset_id).await? else { return Ok(None) };
        if row.is_sealed() {
            return Ok(None);
        }
        let asset = row.to_proto();
        if row.is_private_file() {
            return Ok(Some(kept_as_uploaded(asset)));
        }
        if row.has_kind(AssetKind::ASSET_KIND_AUDIO) {
            return Ok(Some(ViewCaseUploadResponse { audio_url: asset.url, ..Default::default() }));
        }
        let video = asset.video.as_option();
        // A long video has no MP4: its playlist, or the uploaded file while it is held.
        let video_url = match video {
            Some(video) if !video.mp4_url.is_empty() => video.mp4_url.clone(),
            Some(_) => asset.url.clone(),
            None => String::new(),
        };
        let image = asset.image.into_option().or_else(|| video.and_then(|video| video.poster.as_option().cloned()));
        Ok(Some(ViewCaseUploadResponse { image: image.into(), video_url, ..Default::default() }))
    }

    fn screening_off(&self) -> bool {
        !self.media.screening_on()
    }

    async fn screening_stalled_since(&self) -> AppResult<Option<Time>> {
        if !self.media.screening_on() {
            return Ok(None);
        }
        tokuly_media::screening::stalled_since(&self.media.core).await
    }
}

/// Making a short from a clip: shorts asks, the live domain owns clips.
struct ClipsForShorts {
    core: Core,
}

#[async_trait]
impl ClipDirectory for ClipsForShorts {
    async fn clip_of(&self, user_id: Uuid, clip_id: &str) -> AppResult<Option<ClipMedia>> {
        let Some(clip) = tokuly_live::clips::find_ref(&self.core, clip_id).await? else { return Ok(None) };
        let (true, Some(asset_id)) = (clip.is_ready() && clip.creator_id == user_id, clip.asset_id) else {
            return Ok(None);
        };
        // A short has an audience of its own. Whoever cut a clip from someone else's stream or video may post it only
        // while everyone may find and (right now) watch that source, which
        // this viewer without any ties stands for: a clip of a friends-only
        // stream must not leave its audience this way. Whether it is for
        // adults only stays with the clip, which the short follows.
        let adult = tokuly_core::adults_only::may_see(&self.core, Some(user_id)).await?;
        let viewer = Viewer { user_id: Some(user_id), adult, ..Default::default() };
        let Some(source) = tokuly_live::clips::source_of(&self.core, &viewer, &clip).await? else { return Ok(None) };
        if clip.owner_id != user_id && !(source.public && source.watchable) {
            return Ok(None);
        }
        Ok(Some(ClipMedia { clip_id: clip.id, asset_id, live_id: clip.stream_id }))
    }

    async fn withheld(&self, viewer: &Viewer, played: &[(Uuid, Uuid)]) -> AppResult<HashSet<Uuid>> {
        tokuly_live::clips::withheld_media(&self.core, viewer, played).await
    }

    async fn closed_to(&self, viewer: &Viewer, clip_ids: &[Uuid]) -> AppResult<HashSet<Uuid>> {
        tokuly_live::clips::closed_to(&self.core, viewer, clip_ids).await
    }

    async fn cut_from(&self, source_type: SubjectType, source_id: Uuid) -> AppResult<Vec<Uuid>> {
        tokuly_live::clips::cut_from(&self.core, source_type, source_id).await
    }

    async fn reach_in(&self, tx: &mut Transaction<'_, Postgres>, clip_id: Uuid) -> AppResult<Option<ClipReach>> {
        Ok(tokuly_live::clips::reach_in(tx, clip_id).await?.map(|clip| ClipReach {
            owner_id: clip.owner_id,
            owner: clip.owner,
            copy: clip.copy,
            audience: clip.audience,
            creator_id: clip.creator_id,
            adults_only: clip.adults_only,
        }))
    }
}

/// Reported content in the case view: admin asks, engagement keeps the
/// reports and asks the owning domain as each reporter.
struct ReportedForModerators {
    engagement: Engagement,
}

#[async_trait]
impl ReportedSubjects for ReportedForModerators {
    async fn reported_subject(
        &self,
        staff_id: Uuid,
        subject_type: SubjectType,
        subject_id: Uuid,
    ) -> AppResult<Option<SubjectInfo>> {
        self.engagement.resolve_reported_subject(staff_id, subject_type, subject_id).await
    }
}

/// Communities in the audit log go by their names.
struct NamesForAuditLog {
    community: Community,
}

#[async_trait]
impl tokuly_admin::CommunityNames for NamesForAuditLog {
    async fn names(&self, ids: &[Uuid]) -> AppResult<HashMap<Uuid, String>> {
        self.community.names(ids).await
    }
}

/// The social domain's audiences (followers, locked accounts, close
/// friends, circles) for the プロフ帳 of identity, which cannot depend on
/// the social domain.
struct AudienceForProfiles {
    core: Core,
}

#[async_trait]
impl tokuly_identity::ProfileExtension for AudienceForProfiles {
    async fn audience_tie(
        &self,
        viewer: Option<Uuid>,
        owner: Uuid,
        circles: &[Uuid],
    ) -> AppResult<Option<tokuly_identity::extras::AudienceTie>> {
        use tokuly_identity::extras::{AudienceTie, Tier};
        use tokuly_social::graph;
        let owner_locked = graph::locked_among(&self.core, &[owner]).await?.contains(&owner);
        let Some(viewer) = viewer else {
            return Ok(Some(AudienceTie { owner_locked, ..Default::default() }));
        };
        let tier = if graph::are_friends(&self.core, owner, viewer).await? {
            Tier::Friend
        } else if graph::follows(&self.core, viewer, owner).await? {
            Tier::Follower
        } else {
            Tier::Other
        };
        let close_friend = graph::is_close_friend(&self.core, owner, viewer).await?;
        let mut member_of = Vec::new();
        for circle in circles {
            if graph::may_see(&self.core, owner, Some(viewer), graph::ContentAudience::Circle(*circle)).await? {
                member_of.push(*circle);
            }
        }
        Ok(Some(AudienceTie { tier, owner_locked, close_friend, circles: member_of }))
    }

    async fn locked_among(&self, owners: &[Uuid]) -> AppResult<std::collections::HashSet<Uuid>> {
        tokuly_social::graph::locked_among(&self.core, owners).await
    }

    async fn findable_among(
        &self,
        viewer: Option<Uuid>,
        user_ids: &[Uuid],
    ) -> AppResult<Option<std::collections::HashSet<Uuid>>> {
        use tokuly_social::reach::{self, Action};
        Ok(Some(reach::may_many(&self.core, viewer, user_ids, Action::Find).await?))
    }
}
