//! How the personas of an anonymous group look, and who is told.
//!
//! What names a persona holds its ID only ([`crate::shown`]). How it looks is
//! said once beside that, in the `personas` of the answer or event, and again
//! when it changes ([`Chat::push_persona_changed`]) or when a client asks for
//! those it holds ([`Chat::get_personas`]).
//!
//! Who may know a persona is decided in one place, [`known`]. Where members
//! are shown, every member may know everybody. Where they are hidden, somebody
//! who never said a word is not known to be there: only the managers and they
//! themselves may know them, and otherwise whoever can read a message that
//! shows them ([`SHOWS`]).
use std::collections::BTreeSet;

use tokuly_core::prelude::*;
use tokuly_proto::chat::{self as pb, chat_event::Event as Push, person::Who};

use crate::{
    Chat,
    model::{request, role},
    shown::ensure_anonymous,
};

/// The messages (`x`) that show a persona (`p`): as their sender, among their
/// reactions, and in their mentions or in what a line of the conversation
/// tells. Not a post as the group: a new name would tell who wrote it. The
/// last one is what the index `chat_messages_naming` is for.
const SHOWS: [&str; 3] = [
    "FROM chat_live_messages x
     WHERE x.conversation_id = p.conversation_id AND x.sender_id = p.user_id AND NOT x.as_group",
    "FROM chat_reactions r JOIN chat_live_messages x ON x.id = r.message_id
     WHERE r.user_id = p.user_id AND x.conversation_id = p.conversation_id",
    "FROM chat_live_messages x
     WHERE x.conversation_id = p.conversation_id AND x.deleted_at IS NULL
       AND (x.system IS NOT NULL OR x.mentions <> '[]'::jsonb)
       AND (x.mentions @> jsonb_build_array(jsonb_build_object('user_id', p.user_id))
         OR x.system->>'actor_id' = p.user_id::text
         OR x.system->'target_ids' @> to_jsonb(p.user_id))",
];

/// Whose knowledge of whom is asked for.
enum Asked<'a> {
    /// Every member who may know this one account's persona.
    Everybody { conversation_id: Uuid, of: Uuid },
    /// Which of these personas one account may know, in any conversation.
    One { viewer: Uuid, personas: &'a [Uuid] },
}

#[derive(sqlx::FromRow)]
struct Known {
    viewer: Uuid,
    id: Uuid,
    conversation_id: Uuid,
    name: String,
    emoji: String,
    color: i16,
    version: i32,
}

impl Known {
    fn look(&self) -> pb::Persona {
        look(self.id, self.conversation_id, &self.name, &self.emoji, self.color, self.version)
    }
}

fn look(id: Uuid, conversation_id: Uuid, name: &str, emoji: &str, color: i16, version: i32) -> pb::Persona {
    pb::Persona {
        id: id.to_string(),
        conversation_id: conversation_id.to_string(),
        name: name.to_owned(),
        emoji: emoji.to_owned(),
        color: color.into(),
        version,
        // An erased account's persona has its ID left, and nothing they chose.
        deleted: name.is_empty(),
        ..Default::default()
    }
}

/// Who may know of which personas, and how these look: the one rule for what
/// is pushed, answered and asked for.
async fn known(core: &Core, asked: Asked<'_>) -> AppResult<Vec<Known>> {
    // Whether a message that `m` can read shows `p`. The latest one that does is
    // looked up once for all members; for one member the first found is enough.
    let (seen, latest, whose) = match asked {
        Asked::Everybody { .. } => (
            "m.history_from_seq < latest.seq".to_owned(),
            format!(
                "CROSS JOIN LATERAL (SELECT CASE WHEN c.members_hidden THEN GREATEST({}) END AS seq OFFSET 0) latest",
                SHOWS.map(|shows| format!("(SELECT max(x.seq) {shows})")).join(", ")
            ),
            "p.conversation_id = $3 AND p.user_id = $4",
        ),
        Asked::One { .. } => (
            SHOWS.map(|shows| format!("EXISTS (SELECT 1 {shows} AND x.seq > m.history_from_seq)")).join(" OR "),
            String::new(),
            "m.user_id = $3 AND p.id = ANY($4)",
        ),
    };
    let query = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT m.user_id AS viewer, p.id, p.conversation_id, p.name, p.emoji, p.color, p.version
         FROM chat_personas p
         JOIN chat_conversations c ON c.id = p.conversation_id
         {latest}
         JOIN chat_members m ON m.conversation_id = p.conversation_id
         WHERE {whose} AND m.request_state <> $1
           AND (NOT c.members_hidden OR m.user_id = p.user_id OR m.role > $2 OR {seen})"
    )))
    .bind(request::DECLINED)
    .bind(role::MEMBER);
    let query = match asked {
        Asked::Everybody { conversation_id, of } => query.bind(conversation_id).bind(of),
        Asked::One { viewer, personas } => query.bind(viewer).bind(personas),
    };
    Ok(query.fetch_all(&core.db).await?)
}

/// What names personas: every ID in it is one whose look the client needs.
pub(crate) trait Names {
    fn names(&self, into: &mut BTreeSet<Uuid>);
}

impl<T: Names> Names for [T] {
    fn names(&self, into: &mut BTreeSet<Uuid>) {
        self.iter().for_each(|item| item.names(into));
    }
}

impl<T: Names> Names for Vec<T> {
    fn names(&self, into: &mut BTreeSet<Uuid>) {
        self.as_slice().names(into);
    }
}

impl<T: Names> Names for Option<T> {
    fn names(&self, into: &mut BTreeSet<Uuid>) {
        self.iter().for_each(|item| item.names(into));
    }
}

impl Names for pb::Person {
    fn names(&self, into: &mut BTreeSet<Uuid>) {
        if let Some(Who::PersonaId(id)) = &self.who {
            into.extend(Uuid::parse_str(id));
        }
    }
}

impl Names for pb::Message {
    fn names(&self, into: &mut BTreeSet<Uuid>) {
        let quoted = self.reply_to.as_option().and_then(|quote| quote.sender.as_option());
        self.sender.as_option().into_iter().chain(quoted).for_each(|person| person.names(into));
        self.mentions.iter().filter_map(|mention| mention.user.as_option()).for_each(|person| person.names(into));
        if let Some(system) = self.system.as_option() {
            system.actor.as_option().into_iter().chain(&system.targets).for_each(|person| person.names(into));
        }
    }
}

impl Names for pb::Conversation {
    fn names(&self, into: &mut BTreeSet<Uuid>) {
        self.members.names(into);
        self.last_message.as_option().into_iter().for_each(|message| message.names(into));
        into.extend(self.viewer.as_option().and_then(|viewer| Uuid::parse_str(&viewer.persona_id).ok()));
    }
}

impl Names for pb::ConversationHits {
    fn names(&self, into: &mut BTreeSet<Uuid>) {
        self.conversation.as_option().into_iter().for_each(|conversation| conversation.names(into));
        self.messages.names(into);
    }
}

/// A row about one person, who is its `user`.
macro_rules! names_its_user {
    ($($row:ty),+) => {$(
        impl Names for $row {
            fn names(&self, into: &mut BTreeSet<Uuid>) {
                self.user.as_option().into_iter().for_each(|person| person.names(into));
            }
        }
    )+};
}
names_its_user!(pb::Member, pb::Reaction, pb::GroupJoinRequest, pb::RemovedMember);

impl Names for pb::SharedMedia {
    fn names(&self, into: &mut BTreeSet<Uuid>) {
        into.extend(Uuid::parse_str(&self.sender_id));
    }
}

fn named_in(rows: &(impl Names + ?Sized)) -> Vec<Uuid> {
    let mut ids = BTreeSet::new();
    rows.names(&mut ids);
    ids.into_iter().collect()
}

impl Chat {
    /// The `personas` of an answer to `viewer` that holds `rows`.
    pub(crate) async fn personas_in(&self, viewer: Uuid, rows: &(impl Names + ?Sized)) -> AppResult<Vec<pb::Persona>> {
        let ids = named_in(rows);
        if ids.is_empty() {
            return Ok(Vec::new());
        }
        let known = known(&self.core, Asked::One { viewer, personas: &ids }).await?;
        Ok(known.iter().map(Known::look).collect())
    }

    /// The `personas` of an event that holds `rows` and goes to people who can
    /// all read them. A message shows everybody it names, so whoever reads it
    /// may know them; what names somebody without a message goes through
    /// [`Self::who_knows`].
    pub(crate) async fn personas_read_in(&self, rows: &(impl Names + ?Sized)) -> AppResult<Vec<pb::Persona>> {
        let ids = named_in(rows);
        if ids.is_empty() {
            return Ok(Vec::new());
        }
        let rows: Vec<(Uuid, Uuid, String, String, i16, i32)> = sqlx::query_as(
            "SELECT id, conversation_id, name, emoji, color, version FROM chat_personas WHERE id = ANY($1)",
        )
        .bind(&ids)
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .iter()
            .map(|(id, conversation_id, name, emoji, color, version)| {
                look(*id, *conversation_id, name, emoji, *color, *version)
            })
            .collect())
    }

    /// Who may know the persona of `account`, themselves included, and how it
    /// looks. Nobody, where they have none.
    pub(crate) async fn who_knows(
        &self,
        conversation_id: Uuid,
        account: Uuid,
    ) -> AppResult<(BTreeSet<Uuid>, Option<pb::Persona>)> {
        let known = known(&self.core, Asked::Everybody { conversation_id, of: account }).await?;
        Ok((known.iter().map(|row| row.viewer).collect(), known.first().map(Known::look)))
    }

    /// Pushes an event that names `account` by an ID alone, without a message
    /// that shows them: how they look goes with it to those who may know.
    pub(crate) async fn push_naming<E: Into<Push>>(
        &self,
        conversation_id: Uuid,
        account: Uuid,
        recipients: Vec<Uuid>,
        event: impl Fn(Vec<pb::Persona>) -> E,
    ) -> AppResult<()> {
        let (knowing, persona) = self.who_knows(conversation_id, account).await?;
        let (told, others): (Vec<Uuid>, Vec<Uuid>) = recipients.into_iter().partition(|user| knowing.contains(user));
        if !told.is_empty() {
            self.push_to(told, event(persona.into_iter().collect())).await;
        }
        if !others.is_empty() {
            self.push_to(others, event(Vec::new())).await;
        }
        Ok(())
    }

    /// How the personas a client holds look now. One the caller may not know of
    /// is left out, as an unknown ID is.
    pub(crate) async fn get_personas(
        &self,
        viewer: Uuid,
        conversation_id: Uuid,
        personas: &[Uuid],
    ) -> AppResult<Vec<pb::Persona>> {
        ensure_anonymous(&self.access(viewer, conversation_id).await?.conv)?;
        let known = known(&self.core, Asked::One { viewer, personas }).await?;
        Ok(known.iter().filter(|row| row.conversation_id == conversation_id).map(Known::look).collect())
    }

    /// Tells a persona's new look to who may know of the persona. Nobody else
    /// gets anything at all at that moment: an event without content would
    /// tell that somebody silent changed their look just now.
    pub(crate) async fn push_persona_changed(&self, conversation_id: Uuid, account: Uuid) {
        match self.who_knows(conversation_id, account).await {
            Ok((told, persona)) => {
                self.push_to(told, pb::PersonaChanged { persona: persona.into(), ..Default::default() }).await;
            }
            Err(e) => tracing::warn!(%conversation_id, error = %e, "chat persona push failed"),
        }
    }
}
