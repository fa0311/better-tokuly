//! The accounts elsewhere a note names (`@name@host`): found when the note
//! goes out, remembered in `federation_note_mentions`, and told of it like the
//! followers.
//!
//! An address is looked up through WebFinger like one a person types in the
//! search, by the caps of [`crate::remote`], counted against the author. One that is not
//! found then stays plain text; an edit looks again. What was found stays known
//! until the note is deleted, also when an edit takes the name out: that server
//! has the note, and must hear of its deletion.
use std::collections::HashMap;

use sqlx::PgConnection;
use tokuly_core::prelude::*;

use crate::{
    Federation,
    documents::{Mentioned, Named, Published},
    notes::PublicNote,
    remote::{self, RemoteActor},
    rich_text,
};

#[derive(sqlx::FromRow)]
struct KnownRow {
    note_id: Uuid,
    address: String,
    actor_uri: String,
    profile_url: String,
}

fn named(address: &str, actor: &str, profile_url: &str) -> Named {
    let page = if profile_url.is_empty() { actor } else { profile_url };
    Named { actor: actor.to_owned(), page: page.to_owned(), address: address.to_owned() }
}

impl Federation {
    /// What the notes name that other servers know, as remembered: accounts, and the note each answers. Nothing is
    /// asked of another server. Notes in no order, each by its ID.
    pub(crate) async fn mentioned_in(
        &self,
        notes: impl IntoIterator<Item = &PublicNote>,
    ) -> AppResult<HashMap<Uuid, Mentioned>> {
        let mut found: HashMap<Uuid, Mentioned> = HashMap::new();
        let mut accounts: HashMap<Uuid, Vec<Uuid>> = HashMap::new();
        let mut naming: Vec<Uuid> = Vec::new();
        let mut answering: Vec<(Uuid, Uuid)> = Vec::new();
        for note in notes {
            found.entry(note.id).or_default();
            answering.extend(note.reply_to_id.map(|parent| (note.id, parent)));
            for user_id in rich_text::accounts(&note.body) {
                accounts.entry(user_id).or_default().push(note.id);
            }
            if !rich_text::addresses(&note.body).is_empty() {
                naming.push(note.id);
            }
        }
        if !answering.is_empty() {
            let sent: HashMap<Uuid, i32> =
                sqlx::query_as("SELECT note_id, generation FROM federation_notes WHERE note_id = ANY($1)")
                    .bind(answering.iter().map(|(_, parent)| *parent).collect::<Vec<_>>())
                    .fetch_all(&self.core.db)
                    .await?
                    .into_iter()
                    .collect();
            for (note_id, parent) in answering {
                let answers = sent.get(&parent).map(|&generation| Published { note_id: parent, generation });
                found.entry(note_id).or_default().answers = answers;
            }
        }
        if !accounts.is_empty() {
            // Those that federate: anyone else is nobody's business elsewhere.
            let here: Vec<(Uuid, Uuid, String)> = sqlx::query_as(
                "SELECT a.user_id, a.actor_id, u.handle::text FROM federation_accounts a JOIN users u ON u.id = a.user_id
                 WHERE a.user_id = ANY($1) AND a.enabled AND u.banned_at IS NULL AND u.deleted_at IS NULL",
            )
            .bind(accounts.keys().copied().collect::<Vec<_>>())
            .fetch_all(&self.core.db)
            .await?;
            for (user_id, actor_id, handle) in here {
                let named = Named {
                    actor: self.urls.actor(actor_id),
                    page: self.urls.profile_page(&handle),
                    address: self.urls.address(&handle),
                };
                for note_id in accounts.remove(&user_id).unwrap_or_default() {
                    found.entry(note_id).or_default().local.insert(user_id, named.clone());
                }
            }
        }
        if !naming.is_empty() {
            let elsewhere: Vec<KnownRow> = sqlx::query_as(
                "SELECT m.note_id, m.address, m.actor_uri, a.profile_url
                 FROM federation_note_mentions m
                 JOIN federation_notes n ON n.note_id = m.note_id
                 JOIN federation_remote_actors a ON a.uri = m.actor_uri
                 WHERE m.note_id = ANY($1)
                   AND NOT EXISTS (SELECT 1 FROM federation_blocked_actors b
                                   WHERE b.user_id = n.author_id AND b.actor_uri = m.actor_uri)
                   AND NOT EXISTS (SELECT 1 FROM federation_blocked_by b
                                   WHERE b.user_id = n.author_id AND b.actor_uri = m.actor_uri)",
            )
            .bind(naming)
            .fetch_all(&self.core.db)
            .await?;
            for row in elsewhere {
                let named = named(&row.address, &row.actor_uri, &row.profile_url);
                found.entry(row.note_id).or_default().remote.insert(row.address, named);
            }
        }
        Ok(found)
    }

    /// Like [`Self::mentioned_in`] for a note about to go out, with the addresses
    /// not known yet looked up; and what [`remember`] is to keep of those.
    pub(crate) async fn find_mentioned(&self, note: &PublicNote) -> AppResult<(Mentioned, Vec<(String, String)>)> {
        let mut mentioned = self.mentioned_in([note]).await?.remove(&note.id).unwrap_or_default();
        let unknown: Vec<String> = rich_text::addresses(&note.body)
            .into_iter()
            .filter(|address| !mentioned.remote.contains_key(address))
            .collect();
        let asked_by = note.author_id.to_string();
        let answers = futures::future::join_all(unknown.iter().map(|address| async {
            let (name, host) = remote::parse_address(address)?;
            if host == self.urls.host() {
                return None;
            }
            match self.actor_by_address(&name, &host, Some(&asked_by)).await {
                // Hidden by its own server: nobody to lead to, or to tell.
                Ok(actor) if actor.suspended_there_at.is_some() => None,
                Ok(actor) => Some((address.clone(), actor)),
                Err(error) => {
                    tracing::debug!(%error, "federation: an address in a note was not found");
                    None
                }
            }
        }))
        .await;
        let answers: Vec<(String, RemoteActor)> = answers.into_iter().flatten().collect();
        if answers.is_empty() {
            return Ok((mentioned, Vec::new()));
        }
        let blocked: Vec<String> = sqlx::query_scalar(
            "SELECT actor_uri FROM federation_blocked_actors WHERE user_id = $1 AND actor_uri = ANY($2)
             UNION SELECT actor_uri FROM federation_blocked_by WHERE user_id = $1 AND actor_uri = ANY($2)",
        )
        .bind(note.author_id)
        .bind(answers.iter().map(|(_, actor)| actor.uri.as_str()).collect::<Vec<_>>())
        .fetch_all(&self.core.db)
        .await?;
        let mut new = Vec::new();
        for (address, actor) in answers {
            if !blocked.contains(&actor.uri) {
                let named = named(&address, &actor.uri, &actor.profile_url);
                mentioned.remote.insert(address.clone(), named);
                new.push((address, actor.uri));
            }
        }
        Ok((mentioned, new))
    }
}

/// Keeps who the note names, before it is sent to them.
pub(crate) async fn remember(tx: &mut PgConnection, note_id: Uuid, found: &[(String, String)]) -> AppResult<()> {
    if found.is_empty() {
        return Ok(());
    }
    let (addresses, actors): (Vec<&str>, Vec<&str>) =
        found.iter().map(|(address, actor)| (address.as_str(), actor.as_str())).unzip();
    sqlx::query(
        "INSERT INTO federation_note_mentions (note_id, address, actor_uri)
         SELECT $1, address, actor_uri FROM unnest($2::text[], $3::text[]) AS t (address, actor_uri)
         ON CONFLICT (note_id, address) DO NOTHING",
    )
    .bind(note_id)
    .bind(addresses)
    .bind(actors)
    .execute(&mut *tx)
    .await?;
    Ok(())
}
