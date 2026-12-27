//! The card of the first link in a text people wrote, for every table that has
//! such texts ([`tokuly_core::text_tables`]): one way to write the link down,
//! to look it up, to look again at what was given up on, and to look once at
//! what was written before its table had cards.
//!
//! A text is written with [`posted`] or [`edited`], in its transaction, and
//! read with [`Link::shown`]: until the lookup is done the card says that it is
//! being looked up, and has its room.
use std::time::Duration;

use futures::{StreamExt as _, TryStreamExt as _};
use serde::{Deserialize, Serialize};
use sqlx::{AssertSqlSafe, Postgres, Transaction};
use tokuly_core::{
    host::server,
    jobs::{self, EnqueueOptions, JobKind, Kind, Retries, Tick, Turns},
    links,
    prelude::*,
    text_tables::TextTable,
};
use tokuly_proto::media::LinkPreview;
use url::Url;

use crate::link_preview::{self, Looked, Looks, Previews, embed, normalize_url};

/// Links one person's texts have looked up per minute; those beyond that get
/// the plain card for now, which asks nobody, and wait for their turn.
const LOOKUPS_PER_MINUTE: u32 = 30;
/// A card may be pushed as a change of its text: clients have to be told of
/// the text first, which happens right after it is stored.
const LOOK_AFTER: chrono::Duration = chrono::Duration::seconds(1);
/// How many lookups that were given up on are queued again at a time, per table.
const SWEEP_BATCH: i64 = 200;

/// Texts written earlier that are read per minute, over all tables.
const WALK_TEXTS: usize = 10_000;
/// Texts read, and written down as seen, at a time.
const WALK_PAGE: usize = 500;
/// Links of theirs looked up per minute, over all tables and sites.
const WALK_LINKS: usize = 120;
/// Links of theirs to one server per minute: half of what the lookup allows
/// ([`link_preview`]), so what is written now finds room.
const WALK_LINKS_PER_SERVER: u32 = 15;
const WALK_AT_ONCE: usize = 8;
const MINUTE: Duration = Duration::from_secs(60);

/// Looks up the link of one text.
pub struct LookUp;

impl Kind for LookUp {
    type Payload = LookUpJob;
    const KIND: JobKind = JobKind::worker("media.text_link");
    const RETRIES: Retries = Retries { tries: 3, first: Duration::from_secs(10), longest: Duration::from_secs(600) };

    fn key(job: &LookUpJob) -> Option<String> {
        Some(format!("{}:{}", job.table, job.id))
    }
}

/// Payload of [`LookUp`].
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct LookUpJob {
    /// The table, by the name it is registered under.
    pub table: String,
    pub id: Uuid,
    #[serde(flatten)]
    pub before: Looks,
}

/// Queues the lookups that were given up on again, every five minutes ([`sweep`]).
pub(crate) struct Sweep;

impl Kind for Sweep {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("media.text_links");
}

/// Looks once at the links of what was written before its table had cards, every minute until all is seen ([`walk`]).
pub(crate) struct Walk;

impl Kind for Walk {
    type Payload = Tick;
    const KIND: JobKind = JobKind::worker("media.text_links_before");
}

/// What a text's row knows of its first link: part of the row (`#[sqlx(flatten)]`).
#[derive(Debug, Clone, Default, sqlx::FromRow)]
pub struct Link {
    pub link_url: Option<String>,
    pub link_preview: Option<serde_json::Value>,
    pub link_checked_at: Option<Time>,
}

impl Link {
    fn is_looked_up(&self) -> bool {
        self.link_checked_at.is_some() || self.link_preview.is_some()
    }

    /// The card clients are given, at any moment (`link_preview::shown`).
    pub fn shown(&self, core: &Core) -> Option<LinkPreview> {
        let stored = self.link_preview.clone().and_then(|value| serde_json::from_value(value).ok());
        link_preview::shown(core, self.link_url.as_deref(), stored, self.is_looked_up())
    }
}

/// The first http(s) link in a text, normalised, or `None` (see [`tokuly_core::links`] for where a link ends).
pub fn first_url(text: &str) -> Option<String> {
    // Most texts have none: one string search.
    if !text.contains("://") {
        return None;
    }
    links::http_links(text).find_map(|link| normalize_url(&text[link]).ok()).map(String::from)
}

/// Writes down the link of a text that was just stored in `table`, on the
/// transaction that stores it, and has it looked up. Most texts have none: that costs nothing.
pub async fn posted(tx: &mut Transaction<'_, Postgres>, table: &TextTable, id: Uuid, text: &str) -> AppResult<Link> {
    if first_url(text).is_none() { Ok(Link::default()) } else { edited(tx, table, id, text).await }
}

/// [`posted`] for a text that may have had another link before. A link that stayed keeps its card.
pub async fn edited(tx: &mut Transaction<'_, Postgres>, table: &TextTable, id: Uuid, text: &str) -> AppResult<Link> {
    let TextTable { table, key, .. } = table;
    let link: Link = sqlx::query_as(AssertSqlSafe(format!(
        "UPDATE {table} x SET
             link_url = $2,
             link_preview = CASE WHEN x.link_url IS NOT DISTINCT FROM $2 THEN x.link_preview END,
             link_checked_at = CASE WHEN x.link_url IS NOT DISTINCT FROM $2 THEN x.link_checked_at END,
             link_set_at = CASE WHEN x.link_url IS NOT DISTINCT FROM $2 THEN x.link_set_at ELSE now() END
         WHERE x.{key} = $1
         RETURNING x.link_url, x.link_preview, x.link_checked_at"
    )))
    .bind(id)
    .bind(first_url(text))
    .fetch_one(&mut **tx)
    .await?;
    queue(tx, table, id, &link).await?;
    Ok(link)
}

/// Queues the lookup of a link that was not looked up, in the transaction that
/// stores its text; for a domain that writes the columns itself.
pub async fn queue(tx: &mut Transaction<'_, Postgres>, table: &'static str, id: Uuid, link: &Link) -> AppResult<()> {
    if link.link_url.is_none() || link.is_looked_up() {
        return Ok(());
    }
    let job = LookUpJob { table: table.to_owned(), id, before: Looks::default() };
    jobs::enqueue(tx, LookUp, &job, EnqueueOptions { run_at: Some(now() + LOOK_AFTER) }).await
}

/// Has a later look done now that a release from before [`LookUp`] queued under a kind of the domain's own, after the
/// looks `before`. A first look is left to the [`sweep`]: queued here it would take the place of a later one that waits.
pub async fn take_over(core: &Core, table: &'static str, id: Uuid, before: Looks) -> AppResult<()> {
    if before.is_first() {
        return Ok(());
    }
    let mut tx = core.db.begin().await?;
    let job = LookUpJob { table: table.to_owned(), id, before };
    jobs::enqueue(&mut tx, LookUp, &job, EnqueueOptions::default()).await?;
    tx.commit().await?;
    Ok(())
}

fn encoded(preview: Option<LinkPreview>) -> AppResult<Option<serde_json::Value>> {
    preview
        .map(|preview| serde_json::to_value(&preview))
        .transpose()
        .map_err(|e| AppError::internal(anyhow::anyhow!("preview encode: {e}")))
}

const NOTHING: Looked = Looked { preview: None, later: None };

/// The lookup; a link the fetcher will not touch has no preview, anything else that fails is worth a retry.
async fn asked(core: &Core, previews: &Previews, url: &str) -> AppResult<Looked> {
    match previews.look(core, url).await {
        Err(e) if e.reason == "URL_INVALID" => Ok(NOTHING),
        looked => looked,
    }
}

/// Looks up the link of one text and stores what comes of it: the handler of
/// [`LookUp`]; safe to run more than once.
///
/// A page that was not read for a reason that may pass gets its plain card now
/// and is looked at again later ([`Looked::again`]). The domain tells the
/// clients of each change ([`TextTable::changed`]): the card has its room from
/// the start, so nothing moves.
pub async fn look(core: &Core, previews: &Previews, job: LookUpJob) -> AppResult<()> {
    let LookUpJob { table: name, id, before } = job;
    let Some(TextTable { table, key, rows, author, live, changed, .. }) = core.text_tables.get(&name) else {
        return Err(AppError::internal(anyhow::anyhow!("no table of texts is called {name}")));
    };
    let pending: Option<(String, Option<Uuid>)> = sqlx::query_as(AssertSqlSafe(format!(
        "SELECT link_url, {author} FROM {rows}
         WHERE {key} = $1 AND link_url IS NOT NULL AND ($2 OR (link_checked_at IS NULL AND link_preview IS NULL)) AND {live}"
    )))
    .bind(id)
    .bind(!before.is_first())
    .fetch_optional(&core.db)
    .await?;
    let Some((url, author)) = pending else { return Ok(()) };
    let wait = match author {
        Some(author) => {
            let key = format!("media:text-link:{author}");
            core.cache.allowance(&key, LOOKUPS_PER_MINUTE, MINUTE).await.unwrap_or(Some(MINUTE))
        }
        None => None,
    };
    let looked = match wait {
        Some(wait) => link_preview::plain_unasked(core, &url, wait).unwrap_or(NOTHING),
        None => asked(core, previews, &url).await?,
    };
    let again = looked.again(before);
    let replaces = !before.is_first() && looked.replaces(before);
    let preview = encoded(looked.preview)?;
    let found = preview.is_some();
    let mut tx = core.db.begin().await?;
    // Only if the link is still the one that was looked up: the text may have been edited meanwhile, and the
    // lookup of its new link waits under the same key.
    let current: Option<i32> = sqlx::query_scalar(AssertSqlSafe(format!(
        "SELECT 1 FROM {table} WHERE {key} = $1 AND link_url = $2 AND {live} FOR NO KEY UPDATE"
    )))
    .bind(id)
    .bind(&url)
    .fetch_optional(&mut *tx)
    .await?;
    if current.is_none() {
        return Ok(());
    }
    let stored = sqlx::query(AssertSqlSafe(format!(
        "UPDATE {table} SET link_preview = $2, link_checked_at = now()
         WHERE {key} = $1
           AND ((link_checked_at IS NULL AND link_preview IS NULL) OR ($3 AND link_preview IS DISTINCT FROM $2))"
    )))
    .bind(id)
    .bind(preview)
    .bind(replaces)
    .execute(&mut *tx)
    .await?;
    if let Some((before, after)) = again {
        let next = LookUpJob { table: name, id, before };
        jobs::enqueue(&mut tx, LookUp, &next, EnqueueOptions { run_at: Some(now() + after) }).await?;
    }
    tx.commit().await?;
    match changed {
        Some(changed) if found && stored.rows_affected() > 0 => changed(id).await,
        _ => Ok(()),
    }
}

/// Queues the lookup again of links whose job failed as often as it is tried,
/// and gives up on those older than a day. Returns how many were queued.
pub async fn sweep(core: &Core) -> AppResult<usize> {
    let mut queued = 0;
    let mut turns = Turns::new("queueing lookups that were given up on");
    for table in core.text_tables.all() {
        queued += turns.took(table.table, sweep_table(core, &table).await).unwrap_or(0);
    }
    turns.end().map(|()| queued)
}

async fn sweep_table(core: &Core, table: &TextTable) -> AppResult<usize> {
    let TextTable { table, key, rows, live, .. } = table;
    sqlx::query(AssertSqlSafe(format!(
        "UPDATE {table} SET link_checked_at = now()
         WHERE link_url IS NOT NULL AND link_checked_at IS NULL AND link_preview IS NULL AND link_set_at <= now() - interval '1 day'"
    )))
    .execute(&core.db)
    .await?;
    let pending: Vec<Uuid> = sqlx::query_scalar(AssertSqlSafe(format!(
        "SELECT {key} FROM {rows}
         WHERE link_url IS NOT NULL AND link_checked_at IS NULL AND link_preview IS NULL AND link_set_at <= now() - interval '2 minutes' AND {live}
         ORDER BY link_set_at LIMIT $1"
    )))
    .bind(SWEEP_BATCH)
    .fetch_all(&core.db)
    .await?;
    let lookups: Vec<LookUpJob> =
        pending.into_iter().map(|id| LookUpJob { table: (*table).to_owned(), id, before: Looks::default() }).collect();
    let mut tx = core.db.begin().await?;
    jobs::enqueue_all(&mut tx, LookUp, &lookups, EnqueueOptions::default()).await?;
    tx.commit().await?;
    Ok(lookups.len())
}

/// What is left of a minute for the texts written earlier.
struct Left {
    texts: usize,
    links: usize,
}

/// A text written earlier, with its link.
struct Earlier {
    id: Uuid,
    text: String,
    url: Url,
}

/// Looks once at the links of what was written before its table had cards: one
/// minute's worth ([`WALK_TEXTS`], [`WALK_LINKS`]) from where the last run
/// stopped. Where it is stands in `media_text_walks`, so a restart goes on, and
/// a table that was seen to its end is not read again. Returns how many links
/// were looked up.
pub async fn walk(core: &Core, previews: &Previews) -> AppResult<usize> {
    let mut left = Left { texts: WALK_TEXTS, links: WALK_LINKS };
    let mut turns = Turns::new("looking at links written earlier");
    for table in core.text_tables.all().into_iter().filter(|table| table.walked) {
        let went = walk_table(core, previews, &table, &mut left).await;
        turns.took(table.table, went);
    }
    turns.end().map(|()| WALK_LINKS - left.links)
}

async fn walk_table(core: &Core, previews: &Previews, table: &TextTable, left: &mut Left) -> AppResult<()> {
    let TextTable { table: name, key, rows, text, live, .. } = table;
    let seen: Option<(Uuid, bool)> =
        sqlx::query_as("SELECT last_id, done_at IS NOT NULL FROM media_text_walks WHERE table_name = $1")
            .bind(name)
            .fetch_optional(&core.db)
            .await?;
    let (mut last, done) = seen.unwrap_or_default();
    if done {
        return Ok(());
    }
    while left.texts > 0 && left.links > 0 {
        let size = WALK_PAGE.min(left.texts);
        let page: Vec<(Uuid, Option<String>)> = sqlx::query_as(AssertSqlSafe(format!(
            "SELECT {key}, CASE WHEN link_url IS NULL AND link_checked_at IS NULL AND {text} LIKE '%://%' AND {live} THEN {text} END
             FROM {rows} WHERE {key} > $1 ORDER BY {key} LIMIT $2"
        )))
        .bind(last)
        .bind(size as i64)
        .fetch_all(&core.db)
        .await?;
        let end = page.len() < size;
        let mut found = Vec::new();
        // The first link there is no room for this minute is where the next run starts.
        let mut full = false;
        for (id, text) in page {
            if let Some(text) = text
                && let Some(url) = first_url(&text).and_then(|url| Url::parse(&url).ok())
            {
                // This instance's own pages are not asked for.
                if !embed::is_own(&url, core.cfg.public_url()) {
                    full = left.links == 0 || !has_room(core, &url).await;
                    if full {
                        break;
                    }
                    left.links -= 1;
                }
                found.push(Earlier { id, text, url });
            }
            last = id;
            left.texts -= 1;
        }
        futures::stream::iter(found)
            .map(|earlier| look_at_earlier(core, previews, table, earlier))
            .buffer_unordered(WALK_AT_ONCE)
            .try_collect::<Vec<()>>()
            .await?;
        sqlx::query(
            "INSERT INTO media_text_walks (table_name, last_id, done_at) VALUES ($1, $2, CASE WHEN $3 THEN now() END)
             ON CONFLICT (table_name) DO UPDATE SET last_id = EXCLUDED.last_id, done_at = EXCLUDED.done_at",
        )
        .bind(name)
        .bind(last)
        .bind(end && !full)
        .execute(&core.db)
        .await?;
        if end || full {
            break;
        }
    }
    Ok(())
}

/// Whether the walk may ask the server of `url` for one more page this minute.
async fn has_room(core: &Core, url: &Url) -> bool {
    let key = format!("media:text-walk:{}", server(url));
    matches!(core.cache.allowance(&key, WALK_LINKS_PER_SERVER, MINUTE).await, Ok(None))
}

/// Looks up the link of a text written earlier. Its card is stored with the
/// link: until it is there, the text shows as it always did.
async fn look_at_earlier(core: &Core, previews: &Previews, table: &TextTable, earlier: Earlier) -> AppResult<()> {
    let TextTable { table: name, key, text, .. } = table;
    let looked = asked(core, previews, earlier.url.as_str()).await?;
    let again = looked.again(Looks::default());
    let mut tx = core.db.begin().await?;
    // Only if nobody wrote the text anew meanwhile.
    let stored = sqlx::query(AssertSqlSafe(format!(
        "UPDATE {name} SET link_url = $2, link_preview = $3, link_checked_at = now(), link_set_at = now()
         WHERE {key} = $1 AND {text} = $4 AND link_url IS NULL AND link_checked_at IS NULL"
    )))
    .bind(earlier.id)
    .bind(earlier.url.as_str())
    .bind(encoded(looked.preview)?)
    .bind(&earlier.text)
    .execute(&mut *tx)
    .await?;
    if let Some((before, after)) = again.filter(|_| stored.rows_affected() > 0) {
        let next = LookUpJob { table: (*name).to_owned(), id: earlier.id, before };
        jobs::enqueue(&mut tx, LookUp, &next, EnqueueOptions { run_at: Some(now() + after) }).await?;
    }
    tx.commit().await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::first_url;

    #[test]
    fn the_first_link_is_found_without_its_punctuation() {
        assert_eq!(first_url("見て https://example.com/a?b=1。すごい").as_deref(), Some("https://example.com/a?b=1"));
        assert_eq!(
            first_url("これhttps://youtu.be/dQw4w9WgXcQ見て！").as_deref(),
            Some("https://youtu.be/dQw4w9WgXcQ")
        );
        assert_eq!(first_url("(see http://Example.com/x).").as_deref(), Some("http://example.com/x"));
        assert_eq!(
            first_url("wiki: https://en.wikipedia.org/wiki/Rust_(programming_language)!").as_deref(),
            Some("https://en.wikipedia.org/wiki/Rust_(programming_language)")
        );
        assert_eq!(
            first_url("first https://a.example/1 then https://b.example/2").as_deref(),
            Some("https://a.example/1")
        );
    }

    #[test]
    fn text_without_a_usable_link_has_none() {
        for text in [
            "no link here",
            "xhttps://example.com",
            "https://",
            "http:// broken",
            "ftp://example.com/file",
            "httpsomething",
        ] {
            assert_eq!(first_url(text), None, "{text}");
        }
    }

    #[test]
    fn a_link_to_a_japanese_host_is_kept_in_its_ascii_form() {
        for text in ["https://日本語.example/a を見て", "https://xn--wgv71a119e.example/a"] {
            assert_eq!(first_url(text).as_deref(), Some("https://xn--wgv71a119e.example/a"), "{text}");
        }
    }
}
