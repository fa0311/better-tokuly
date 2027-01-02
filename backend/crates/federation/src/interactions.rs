//! What accounts on other servers do to our notes and accounts
//! (`federation_interactions`): likes (`Like`) and boosts (`Announce`) of a
//! note we published, replies to it, and mentions of an account here.
//!
//! Taken only when the note is published to other servers (or, for a
//! mention, the account federates) — so never a suspended
//! account's — and neither side blocked the other. One like and one boost
//! per account and note; each stored one counts towards the account's cap
//! (`inbox`). The note's counts are the notes domain's: this domain hands
//! over its own count each time (`RemoteTimeline::set_counts`), so a repeat
//! or a late Undo gives the same numbers.
//!
//! Who hears of it (a notification through `outbound::notify`): the note's
//! author or the mentioned account — not when they hide the server, not
//! when its server is silenced and they do not follow the account, not when
//! the text of a reply or mention holds one of their muted words.
use axum::http::StatusCode;
use serde_json::Value;
use sqlx::PgConnection;
use tokuly_core::{
    outbound::{self, Localized, NotificationRequest, named_emojis},
    prelude::*,
    text::excerpt,
};
use tokuly_media::remote::{self as remote_files, Kind as PictureKind};
use tokuly_proto::common::SubjectType;

use crate::{
    Federation,
    as2::id_of,
    delivery,
    documents::NamedNote,
    events::{INTERACTION_EDITED, INTERACTION_WITHDRAWN, InteractionEdited, InteractionWithdrawn},
    inbox::Answer,
    instances::covering_hosts,
    known_to,
    notes::RemoteEmoji,
    remote::RemoteActor,
    taken_back::{hold, usable_id, was_taken_back},
};

/// Accounts here one post may mention and be heard by.
pub(crate) const MAX_MENTIONS: usize = 5;
/// Mentions of accounts here one post is read for (the first ones).
pub(crate) const MENTIONS_READ: usize = 4 * MAX_MENTIONS;
/// The part of a reply or mention a notification quotes.
const EXCERPT_CHARS: usize = 100;

#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Kind {
    Like,
    Announce,
    Reply,
    Mention,
}

impl Kind {
    fn as_str(self) -> &'static str {
        match self {
            Self::Like => "like",
            Self::Announce => "announce",
            Self::Reply => "reply",
            Self::Mention => "mention",
        }
    }
}

/// One interaction, as it arrived.
pub(crate) struct Incoming<'a> {
    pub kind: Kind,
    /// The Like or Announce, or the post of a reply or mention.
    pub activity_id: &'a str,
    /// The note of ours (not for a mention).
    pub note: Option<NamedNote>,
    /// The account here (for a mention; for the others, the note's author).
    pub user_id: Option<Uuid>,
    /// Where it can be read (a reply or mention).
    pub url: &'a str,
    /// Its text (a reply or mention), plain: what muted words are matched
    /// against, and what a notification quotes.
    pub text: &'a str,
    /// Its content warning (a reply or mention), when it has one: a
    /// notification quotes that instead (empty: a warning without words).
    pub warning: Option<&'a str>,
    /// The custom emoji of its text and warning.
    pub emojis: &'a [RemoteEmoji],
    /// The version of its post (`updated`), when it has been edited.
    pub edited_at: Option<Time>,
}

/// What the notifications of a reply or mention quote of its post.
pub(crate) struct Quoted<'a> {
    pub text: &'a str,
    pub warning: Option<&'a str>,
    pub emojis: &'a [RemoteEmoji],
    /// Which version it is: later than the one before.
    pub edited_at: Time,
}

impl Federation {
    /// The author of a note of ours other servers were sent and may still have. Of a publication that ended there is
    /// none, also when the note came back as another: what is done to that one went with it.
    pub(crate) async fn published_author(&self, note: NamedNote) -> AppResult<Option<Uuid>> {
        Ok(sqlx::query_scalar(
            "SELECT author_id FROM federation_notes
             WHERE note_id = $1 AND state = 'published' AND generation = COALESCE($2, generation)",
        )
        .bind(note.note_id)
        .bind(note.generation)
        .fetch_optional(&self.core.db)
        .await?)
    }

    /// The note of ours an object ID names, if any.
    pub(crate) fn our_note(&self, object: &str) -> Option<NamedNote> {
        self.urls.named_note(object)
    }

    /// Takes one interaction (see the module documentation); a word for the answer.
    pub(crate) async fn interacted(&self, signer: &RemoteActor, incoming: Incoming<'_>) -> AppResult<Answer> {
        let ignored = Ok((StatusCode::ACCEPTED, "ignored"));
        if incoming.activity_id.is_empty() || incoming.activity_id.len() > 2048 {
            return Ok((StatusCode::BAD_REQUEST, "no activity ID"));
        }
        let note_id = incoming.note.map(|note| note.note_id);
        let user_id = match (incoming.note, incoming.user_id) {
            (Some(note), _) => match self.published_author(note).await? {
                Some(author) => author,
                None => return ignored,
            },
            (None, Some(user_id)) => user_id,
            (None, None) => return ignored,
        };
        // A suspended or deleted account's, one turned off: nothing.
        if self.federating(user_id).await?.is_none() {
            return ignored;
        }
        let (blocked, follows, hidden): (bool, bool, bool) = sqlx::query_as(
            "SELECT EXISTS (SELECT 1 FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = $2)
                 OR EXISTS (SELECT 1 FROM federation_blocked_by WHERE user_id = $1 AND actor_uri = $2),
                    EXISTS (SELECT 1 FROM federation_following WHERE user_id = $1 AND actor_uri = $2 AND state = 'accepted'),
                    EXISTS (SELECT 1 FROM federation_hidden_hosts WHERE user_id = $1 AND host = ANY($3))",
        )
        .bind(user_id)
        .bind(&signer.uri)
        .bind(covering_hosts(&signer.host))
        .fetch_one(&self.core.db)
        .await?;
        if blocked {
            return ignored;
        }
        let policy = self.policy_of(&signer.host).await?;
        let muted = !incoming.text.is_empty() && self.timeline().mutes(user_id, incoming.text).await?;
        let announce = !hidden && !muted && (follows || !policy.reaches_followers_only());

        let mut tx = self.core.db.begin().await?;
        if was_taken_back(&mut tx, &signer.uri, incoming.activity_id).await? {
            return ignored;
        }
        let stored: Option<Uuid> = sqlx::query_scalar(
            "INSERT INTO federation_interactions (kind, user_id, note_id, generation, actor_uri, activity_id, url)
             VALUES ($1, $2, $3, COALESCE((SELECT generation FROM federation_notes WHERE note_id = $3), 1), $4, $5, $6)
             ON CONFLICT DO NOTHING RETURNING id",
        )
        .bind(incoming.kind.as_str())
        .bind(user_id)
        .bind(note_id)
        .bind(&signer.uri)
        .bind(incoming.activity_id)
        .bind(incoming.url)
        .fetch_optional(&mut *tx)
        .await?;
        // A repeat (or a second like of the same note) is no new interaction and uses no cap.
        let Some(interaction_id) = stored else {
            if let Some(note_id) = note_id {
                self.liked_again(&mut tx, signer, &incoming, note_id).await?;
                tx.commit().await?;
            }
            return ignored;
        };
        if let Some(cap) = self.over_post_cap(&signer.uri).await? {
            tx.rollback().await?;
            self.dropped(&signer.uri, cap);
            return Ok((StatusCode::ACCEPTED, "dropped"));
        }
        if let Some(note_id) = note_id {
            // Who likes, boosts or answers a note has it, also one that was never sent there.
            delivery::has_note(&mut tx, note_id, &signer.uri).await?;
        }
        known_to::heard_from(&mut tx, user_id, signer).await?;
        if let Some(note_id) = note_id {
            self.recount(&mut tx, &[note_id]).await?;
        }
        if announce {
            let emojis = self.served_emojis(signer.emojis.iter().chain(incoming.emojis));
            outbound::notify(&mut *tx, &notice(signer, &incoming, user_id, interaction_id, emojis)).await?;
        }
        tx.commit().await?;
        Ok((StatusCode::ACCEPTED, "taken"))
    }

    /// Whoever liked or boosted the note before it was withdrawn does it again, now that it is back as another
    /// publication: that counts once, and is what an `Undo` takes back from now on.
    async fn liked_again(
        &self,
        tx: &mut PgConnection,
        signer: &RemoteActor,
        incoming: &Incoming<'_>,
        note_id: Uuid,
    ) -> AppResult<()> {
        let again = sqlx::query(
            "UPDATE federation_interactions x SET activity_id = $4, generation = n.generation
             FROM federation_notes n
             WHERE n.note_id = $2 AND x.note_id = n.note_id AND x.generation < n.generation
               AND x.kind = $1 AND x.kind IN ('like', 'announce') AND x.actor_uri = $3
               AND NOT EXISTS (SELECT 1 FROM federation_interactions o WHERE o.activity_id = $4 AND o.user_id = x.user_id)",
        )
        .bind(incoming.kind.as_str())
        .bind(note_id)
        .bind(&signer.uri)
        .bind(incoming.activity_id)
        .execute(&mut *tx)
        .await?;
        if again.rows_affected() > 0 {
            delivery::has_note(tx, note_id, &signer.uri).await?;
        }
        Ok(())
    }

    /// `Undo` of a Like or Announce (`object`), by its own actor.
    pub(crate) async fn undone(&self, signer: &RemoteActor, object: &Value) -> AppResult<Answer> {
        // Likes and boosts of what is not ours are never taken, whenever they arrive.
        let ours = id_of(&object["object"]).is_some_and(|note| self.our_note(note).is_some());
        let Some(id) = usable_id(object["id"].as_str()).filter(|_| ours) else {
            return Ok((StatusCode::ACCEPTED, "ignored"));
        };
        let mut tx = self.core.db.begin().await?;
        hold(&mut tx, &signer.uri, id).await?;
        let withdrawn = self.withdraw_interactions(&mut tx, signer, id, &["like", "announce"]).await?;
        self.remember_taken_back(&mut tx, signer, id).await?;
        tx.commit().await?;
        Ok((StatusCode::ACCEPTED, if withdrawn { "withdrawn" } else { "ignored" }))
    }

    /// Takes away what `signer` did with the activity or post `id`; whether there was anything. The caller holds it
    /// ([`hold`]).
    pub(crate) async fn withdraw_interactions(
        &self,
        tx: &mut PgConnection,
        signer: &RemoteActor,
        id: &str,
        kinds: &[&str],
    ) -> AppResult<bool> {
        let removed: Vec<Removed> = sqlx::query_as(
            "DELETE FROM federation_interactions WHERE actor_uri = $1 AND activity_id = $2 AND kind = ANY($3)
             RETURNING id, kind, user_id, note_id",
        )
        .bind(&signer.uri)
        .bind(id)
        .bind(kinds)
        .fetch_all(&mut *tx)
        .await?;
        let any = !removed.is_empty();
        self.removed(tx, removed).await?;
        Ok(any)
    }

    /// Interactions that went: the notes' counts are put right, and the
    /// notifications of replies and mentions withdrawn (those of likes and
    /// boosts quote nothing).
    async fn removed(&self, tx: &mut PgConnection, removed: Vec<Removed>) -> AppResult<()> {
        let withdrawn: Vec<InteractionWithdrawn> = removed
            .iter()
            .filter(|gone| gone.kind == "reply" || gone.kind == "mention")
            .map(|gone| InteractionWithdrawn { interaction_id: gone.id, user_id: gone.user_id })
            .collect();
        tokuly_core::events::emit_all(
            &mut *tx,
            INTERACTION_WITHDRAWN,
            |gone| Key::of("interaction", gone.interaction_id),
            |_| None,
            &withdrawn,
        )
        .await?;
        self.recount(tx, &removed.into_iter().filter_map(|gone| gone.note_id).collect::<Vec<_>>()).await
    }

    /// A reply or mention's post was edited by its author (`Update`, still
    /// public): its notifications quote it as it reads now. Never a new
    /// interaction or notification; which version wins is the notification
    /// domain's to decide, by `edited_at`.
    pub(crate) async fn post_edited(&self, signer: &RemoteActor, uri: &str, post: Quoted<'_>) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let told: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT id, user_id FROM federation_interactions
             WHERE actor_uri = $1 AND activity_id = $2 AND kind IN ('reply', 'mention')",
        )
        .bind(&signer.uri)
        .bind(uri)
        .fetch_all(&mut *tx)
        .await?;
        let body = preview(post.text, post.warning);
        let emojis = named_emojis(self.served_emojis(post.emojis), &[&body]);
        for (interaction_id, user_id) in told {
            let payload = InteractionEdited {
                interaction_id,
                user_id,
                body: body.clone(),
                emojis: emojis.clone(),
                edited_at: post.edited_at,
            };
            tokuly_core::events::emit(
                &mut *tx,
                INTERACTION_EDITED,
                Key::of("interaction", interaction_id),
                None,
                &payload,
            )
            .await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// Hands the notes domain this domain's counts of `note_ids` as they are now. Two that change one note's at once count
    /// one after the other, so the last to hand them over has seen both.
    pub(crate) async fn recount(&self, tx: &mut PgConnection, note_ids: &[Uuid]) -> AppResult<()> {
        let mut note_ids = note_ids.to_vec();
        note_ids.sort_unstable();
        note_ids.dedup();
        for note_id in note_ids {
            sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('federation-counts:' || $1::text, 0))")
                .bind(note_id)
                .execute(&mut *tx)
                .await?;
            let (likes, boosts, replies): (i64, i64, i64) = sqlx::query_as(
                "SELECT count(*) FILTER (WHERE kind = 'like'), count(*) FILTER (WHERE kind = 'announce'),
                        count(*) FILTER (WHERE kind = 'reply')
                 FROM federation_interactions WHERE note_id = $1",
            )
            .bind(note_id)
            .fetch_one(&mut *tx)
            .await?;
            self.timeline().set_counts(tx, note_id, likes, boosts, replies).await?;
        }
        Ok(())
    }

    /// `emojis` as notifications carry them: the pictures served by this server.
    pub(crate) fn served_emojis<'a>(&self, emojis: impl IntoIterator<Item = &'a RemoteEmoji>) -> Vec<(String, String)> {
        emojis
            .into_iter()
            .map(|emoji| (emoji.name.clone(), remote_files::proxy_url(&self.core, PictureKind::Icon, &emoji.url)))
            .collect()
    }

    /// The account elsewhere is gone, or its server suspended: its
    /// interactions go and the notes' counts are put right.
    pub(crate) async fn forget_interactions(&self, tx: &mut PgConnection, actor_uris: &[String]) -> AppResult<()> {
        self.withdraw_some(tx, actor_uris, i64::MAX).await?;
        // An inbox of its own, kept because of what it did to a note, says who did it.
        sqlx::query(
            "DELETE FROM federation_note_inboxes i USING federation_remote_actors a
             WHERE i.by_vote AND i.inbox = a.inbox AND a.shared_inbox IS NULL AND a.uri = ANY($1)",
        )
        .bind(actor_uris)
        .execute(&mut *tx)
        .await?;
        Ok(())
    }

    /// Takes away at most `limit` of the interactions of `actor_uris`; how many.
    pub(crate) async fn withdraw_some(
        &self,
        tx: &mut PgConnection,
        actor_uris: &[String],
        limit: i64,
    ) -> AppResult<usize> {
        let removed: Vec<Removed> = sqlx::query_as(
            "DELETE FROM federation_interactions WHERE id IN (
                 SELECT id FROM federation_interactions WHERE actor_uri = ANY($1) LIMIT $2)
             RETURNING id, kind, user_id, note_id",
        )
        .bind(actor_uris)
        .bind(limit)
        .fetch_all(&mut *tx)
        .await?;
        let count = removed.len();
        self.removed(tx, removed).await?;
        Ok(count)
    }
}

/// An interaction that went.
#[derive(sqlx::FromRow)]
struct Removed {
    id: Uuid,
    kind: String,
    user_id: Uuid,
    note_id: Option<Uuid>,
}

/// What the notification of a reply or mention quotes: behind a warning,
/// the warning, never what it covers.
fn preview(text: &str, warning: Option<&str>) -> Localized {
    match warning {
        Some("") => Localized::new("注意書きのついた投稿", "A post with a content warning"),
        Some(line) => Localized::same(format!("⚠️ {}", excerpt(line, EXCERPT_CHARS))),
        None => Localized::same(excerpt(text, EXCERPT_CHARS)),
    }
}

/// The notification of interaction `interaction_id` for `user_id`; `emojis`: those of the actor and the post.
fn notice(
    actor: &RemoteActor,
    incoming: &Incoming<'_>,
    user_id: Uuid,
    interaction_id: Uuid,
    emojis: Vec<(String, String)>,
) -> NotificationRequest {
    let name = if actor.display_name.is_empty() { actor.shown_address() } else { actor.display_name.clone() };
    let quoted = preview(incoming.text, incoming.warning);
    // Read by a person; what opens it and what travels keep the name on the wire.
    let shown = actor.shown_address();
    let address = actor.address();
    let (kind, title, body) = match incoming.kind {
        Kind::Like => (
            "note.remote_like",
            Localized::new(format!("{name}さんがいいねしたよ！"), format!("{name} liked your note")),
            Localized::same(shown),
        ),
        Kind::Announce => (
            "note.remote_boost",
            Localized::new(format!("{name}さんがブーストしたよ！"), format!("{name} boosted your note")),
            Localized::same(shown),
        ),
        Kind::Reply => (
            "note.remote_reply",
            Localized::new(format!("{name}さんから返信がきたよ！"), format!("{name} replied to your note")),
            quoted,
        ),
        Kind::Mention => (
            "note.remote_mention",
            Localized::new(format!("{name}さんがメンションしたよ！"), format!("{name} mentioned you")),
            quoted,
        ),
    };
    // Likes and boosts open the note; a reply or mention opens who wrote
    // it, where they can be blocked or their server hidden.
    let note_id = incoming.note.map(|note| note.note_id);
    let path = match (incoming.kind, note_id) {
        (Kind::Like | Kind::Announce, Some(note_id)) => tokuly_core::pages::NOTE.path(note_id),
        _ => tokuly_core::pages::fediverse(&address),
    };
    let mut data = serde_json::json!({ "actor_url": actor.uri, "address": address, "url": incoming.url });
    // A reply or mention names the interaction and the version of the post
    // it quotes, so that a Delete or Update there can withdraw or rewrite it.
    if matches!(incoming.kind, Kind::Reply | Kind::Mention) {
        data["interaction_id"] = serde_json::json!(interaction_id);
        data["edited_at"] = serde_json::json!(incoming.edited_at);
    }
    let mut request = NotificationRequest::new(user_id, kind, title, body, path).data(data).emojis(emojis);
    if let Some(note_id) = note_id {
        request = request.subject(SubjectType::SUBJECT_TYPE_NOTE, note_id);
        // Likes and boosts of one note gather into one notification.
        if matches!(incoming.kind, Kind::Like | Kind::Announce) {
            request = request.collapse(format!("{kind}:{note_id}"));
        }
    }
    request
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_person_reads_the_server_in_its_own_alphabet_and_a_path_keeps_its_wire_name() {
        let mut actor = RemoteActor::for_test("xn--w8j2f.com");
        let mut incoming = Incoming {
            kind: Kind::Like,
            activity_id: "",
            note: Some(NamedNote { note_id: Uuid::nil(), generation: None }),
            user_id: None,
            url: "",
            text: "",
            warning: None,
            emojis: &[],
            edited_at: None,
        };
        let request = notice(&actor, &incoming, Uuid::nil(), Uuid::nil(), Vec::new());
        assert_eq!(request.title.ja, "@bob@ゆき.comさんがいいねしたよ！");
        assert_eq!(request.body.ja, "@bob@ゆき.com");
        assert_eq!(request.data["address"], "@bob@xn--w8j2f.com");

        (incoming.kind, incoming.text) = (Kind::Reply, "やあ :blobcat:");
        actor.display_name = "ボブ :wave:".into();
        let served = |name: &str| (name.to_owned(), format!("/remote/{name}"));
        let emojis = ["wave", "blobcat", "unused"].map(served).into();
        let request = notice(&actor, &incoming, Uuid::nil(), Uuid::nil(), emojis);
        assert_eq!(request.path, "/fediverse/@bob@xn--w8j2f.com");
        assert_eq!(request.title.ja, "ボブ :wave:さんから返信がきたよ！");
        assert_eq!(request.emojis, ["wave", "blobcat"].map(served).into(), "those the text names");
    }
}
