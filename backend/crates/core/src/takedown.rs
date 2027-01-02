//! Taking content down so that it can come back.
//!
//! A moderator's removal (`admin.content.removed`) deletes the content in the
//! domain that owns it and whatever other domains keep about it. Its owner may
//! appeal, and an appeal that is answered with "this was wrong" has to put
//! back what was taken. So the rows are copied before anything is told to
//! delete them, and kept until nobody can reverse the takedown any more:
//!
//! ```text
//! admin, one transaction          domains, at `admin.content.removed`
//! ┌─────────────────────────┐     ┌──────────────────────────────┐
//! │ keep() ─ log ─ event    │ ──▶ │ delete as they always did    │
//! └─────────────────────────┘     └──────────────────────────────┘
//! admin, one transaction          domains, at `admin.content.restored`
//! ┌─────────────────────────┐     ┌──────────────────────────────┐
//! │ reverse() ─ log ─ event │ ──▶ │ put_back(), counters, search │
//! └─────────────────────────┘     └──────────────────────────────┘
//! ```
//!
//! Both events have the content as their key, so a domain that consumes them
//! with one durable name handles them in order.
//!
//! A domain says which of its tables hold content ([`Kept`], through
//! [`Takedowns::register`]); what hangs on their rows is found through the
//! foreign keys that would delete it, so a table added later is kept without
//! anyone thinking of it. A subject type nobody registered cannot be restored
//! ([`Takedowns::can_restore`]): its owner is told so, and so is the moderator
//! before they answer.
//!
//! # What goes with it
//!
//! Content that cannot stand without other content of the same ID (the answer
//! to a question) is a part of its takedown ([`Takedowns::register_part`]): it
//! goes with an `admin.content.removed` of its own, is kept under an ID of its
//! own ([`Taken`]), and comes back with it. Nothing is decided about whose it is.
//!
//! # Taken down apart
//!
//! What hangs on content can be taken down by itself (a comment on a video, a
//! reply to a comment), before the content is, while it is, or in the same
//! moment. Of all takedowns, the rows of such a thing, with what hangs on it,
//! are kept by one: its own while that stands, and otherwise by the one that
//! took what it hangs on. So content that comes back brings only what nothing
//! else keeps away, and a thing whose own takedown is reversed while what it
//! hangs on is down waits for that:
//!
//! ```text
//! taken down itself:  its rows go   content's takedown ──▶ its own       (keep)
//! reversed itself:    its rows go   its own ──▶ content's takedown       (reverse)
//! ```
//!
//! Both happen on the transaction that decides, one decision at a time, and
//! media hands the uploads over with them ([`HandedOver`]). What a takedown only
//! marks ([`Kept::marked`]) has a mark of its own on every row and needs none
//! of this. A reference to something that is away (the reply that a reply
//! answers) is kept with both, and is there again when both are.
//!
//! # Taken down twice
//!
//! Two decisions can be about the same content: two moderators at once, or one
//! about an answer and one about its question. Each keeps all of it. Reversing
//! one leaves the content where the other put it, and hands what it kept to the
//! other, which gives it back when it is reversed itself ([`reverse`]).
//!
//! The copies are personal data: they are erased with the account of the owner
//! and lose the rows of everyone else whose account is deleted
//! ([`erase_user`]).
use std::{
    collections::{BTreeSet, HashMap},
    sync::Arc,
};

use chrono::{DateTime, Utc};
use parking_lot::RwLock;
use sqlx::{AssertSqlSafe, PgConnection};
use tokuly_proto::common::SubjectType;
use uuid::Uuid;

use crate::{
    copies::{Copied, Rows},
    error::{AppError, AppResult},
};

/// A takedown was reversed ([`Restored`]).
pub const RESTORED_TOPIC: &str = "admin.content.restored";
/// Nobody can reverse the takedown any more ([`Restored`] names it): what was
/// kept outside the database (uploads, files) goes for good.
pub const EXPUNGED_TOPIC: &str = "admin.content.expunged";

/// What was copied comes back with the addresses its uploads have by then.
pub(crate) const COPIED: Copied = Copied {
    table: "content_takedown_rows",
    rows: Rows::HeldAsPart { prefix: "admin:takedown:", condition: "action_id = $1::uuid" },
    json: &["data"],
    text: &[],
};

/// Payload of [`RESTORED_TOPIC`] and [`EXPUNGED_TOPIC`].
#[derive(Debug, Clone, PartialEq, Eq, serde::Serialize, serde::Deserialize)]
pub struct Restored {
    /// The takedown: `moderation_actions.id`, or the ID of a part of one ([`Taken`]).
    pub action_id: Uuid,
    /// `tokuly.common.v1.SubjectType`.
    pub subject_type: i32,
    pub subject_id: Uuid,
    /// What comes back with it after a takedown of its own ([`Reversal::handed_over`]):
    /// its removal was announced, and nothing else says that it is back.
    #[serde(default)]
    pub with: Vec<Uuid>,
    /// It went with other content, and comes back or goes for good with that.
    #[serde(default)]
    pub part: bool,
}

/// Which rows of a table belong to a subject.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Belongs {
    /// The row whose `id` is the subject's.
    Is(SubjectType),
    /// The rows with its `subject_type` and `subject_id`, whatever it is.
    HangsOnAny,
}

/// A table with content, or with what hangs on content.
#[derive(Debug, Clone, Copy)]
pub struct Kept {
    /// Who puts it back ([`put_back`]).
    pub domain: &'static str,
    pub table: &'static str,
    pub belongs: Belongs,
    /// The rows of this table are subjects themselves: what hangs on them goes
    /// and comes back with them (the likes of the comments of a video).
    pub rows_are: Option<SubjectType>,
    /// What media calls the holder of a row's uploads, before the row's ID.
    pub holders: &'static [&'static str],
    /// Rows the row refers to that may be deleted with it: `(table, column)`.
    pub needs: &'static [(&'static str, &'static str)],
    /// Tables below it that are not worth putting back.
    pub except: &'static [&'static str],
    /// A takedown marks the row and keeps it, with what hangs on it in this
    /// domain: it is not put back, its domain takes the mark off
    /// ([`claim_marked`]).
    pub marked: bool,
    /// Columns that a takedown of the row itself empties for good: the pin of a
    /// comment, whose place another one may take.
    pub ends: &'static [&'static str],
    /// The column with whose a row is, where a takedown may be about one that is
    /// kept with other content by then ([`owner_kept`]).
    pub owner: Option<&'static str>,
    /// Columns that are not copied: who sent something without their name. (A
    /// copy goes with the account of everybody it names.)
    pub without: &'static [&'static str],
    /// The content is something the row holds for a while, not the row.
    pub within: Option<Within>,
    /// The content is shown on other content, with an ID and takedowns of its own.
    pub stands_on: Option<StandsOn>,
}

/// Content that is shown on other content without being a part of it: a
/// response on its prompt. Each comes back to its row by itself; what a person
/// is told of the one also says how it is with the other.
#[derive(Debug, Clone, Copy)]
pub struct StandsOn {
    pub subject_type: SubjectType,
    /// The column with its ID.
    pub column: &'static str,
    /// SQL condition on the row `t`: what it stands on is there, or can come back.
    pub there: &'static str,
}

/// One row holds one thing after another under its ID: the answers to a
/// question. Each is content of its own for a takedown.
#[derive(Debug, Clone, Copy)]
pub struct Within {
    /// The column that tells them apart; NULL while there is none.
    pub version: &'static str,
    /// SQL condition on the row `t`: it can take back what it held. Something
    /// newer in its place, or a row for which this does not hold, and what was
    /// taken down stays away.
    pub takes_back: &'static str,
}

impl Kept {
    pub const fn content(domain: &'static str, table: &'static str, subject_type: SubjectType) -> Self {
        Self {
            domain,
            table,
            belongs: Belongs::Is(subject_type),
            rows_are: None,
            holders: &[],
            needs: &[],
            except: &[],
            marked: false,
            ends: &[],
            owner: None,
            without: &[],
            within: None,
            stands_on: None,
        }
    }

    pub const fn hanging(domain: &'static str, table: &'static str) -> Self {
        Self {
            domain,
            table,
            belongs: Belongs::HangsOnAny,
            rows_are: None,
            holders: &[],
            needs: &[],
            except: &[],
            marked: false,
            ends: &[],
            owner: None,
            without: &[],
            within: None,
            stands_on: None,
        }
    }
}

/// What the domains registered. Cheap to clone.
#[derive(Clone, Default)]
pub struct Takedowns(Arc<RwLock<Registered>>);

#[derive(Default)]
struct Registered {
    tables: Vec<Kept>,
    /// Subject types whose domain keeps what it needs itself.
    kept_by_domain: BTreeSet<i32>,
    parts: Vec<Part>,
}

/// Content that goes with other content of the same ID.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
struct Part {
    of: SubjectType,
    is: SubjectType,
    /// The column of its row that says whose it is: a part goes with their account.
    owner: &'static str,
}

impl Takedowns {
    pub fn register(&self, tables: &[Kept]) {
        self.0.write().tables.extend_from_slice(tables);
    }

    /// Content of this type comes back, and its domain keeps what that needs
    /// itself. What hangs on it is kept as for any other.
    pub fn register_kept_by_domain(&self, subject_type: SubjectType) {
        self.0.write().kept_by_domain.insert(subject_type as i32);
    }

    /// Content of the type `is` cannot stand without that of the type `of` with
    /// the same ID, and goes with its takedown. `owner`: the column of its row
    /// that says whose it is.
    pub fn register_part(&self, of: SubjectType, is: SubjectType, owner: &'static str) {
        self.0.write().parts.push(Part { of, is, owner });
    }

    /// The types of what goes with content of this type. Each is told with an
    /// `admin.content.removed` of its own, also where nothing is kept.
    pub fn parts_of(&self, subject_type: i32) -> Vec<i32> {
        self.parts(subject_type).into_iter().map(|part| part.is as i32).collect()
    }

    fn parts(&self, of: i32) -> Vec<Part> {
        self.0.read().parts.iter().filter(|part| part.of as i32 == of).copied().collect()
    }

    /// Whether content of this type comes back when its takedown is reversed.
    pub fn can_restore(&self, subject_type: i32) -> bool {
        let registered = self.0.read();
        registered.kept_by_domain.contains(&subject_type)
            || registered.tables.iter().any(|t| matches!(t.belongs, Belongs::Is(kind) if kind as i32 == subject_type))
    }

    fn tables(&self) -> Vec<Kept> {
        self.0.read().tables.clone()
    }
}

/// The tables whose rows are subjects that a takedown can be about, each with
/// the type. Not those that are only marked: they never change hands.
struct Subjects(Vec<(&'static str, i32)>);

impl Subjects {
    fn of(tables: &[Kept]) -> Self {
        let pairs = tables.iter().filter(|kept| !kept.marked).filter_map(|kept| match kept.belongs {
            Belongs::Is(kind) => Some((kept.table, kind as i32)),
            Belongs::HangsOnAny => kept.rows_are.map(|kind| (kept.table, kind as i32)),
        });
        Self(pairs.collect::<BTreeSet<_>>().into_iter().collect())
    }

    fn tables(&self, kind: i32) -> Vec<&'static str> {
        self.0.iter().filter(|(_, is)| *is == kind).map(|(table, _)| *table).collect()
    }

    /// For `unnest($n::text[], $m::int[])`.
    fn columns(&self) -> (Vec<&'static str>, Vec<i32>) {
        self.0.iter().copied().unzip()
    }
}

/// A foreign key as the catalog knows it, single columns only: the tables here
/// have no other.
#[derive(Debug, Clone, sqlx::FromRow)]
struct ForeignKey {
    child: String,
    column: String,
    column_type: String,
    parent: String,
    parent_column: String,
    /// `c` CASCADE, `n` SET NULL, anything else refuses.
    on_delete: String,
}

/// The part of the schema that keeping and putting back need.
struct Schema {
    keys: Vec<ForeignKey>,
    primary: HashMap<String, Vec<String>>,
}

impl Schema {
    async fn load(conn: &mut PgConnection) -> AppResult<Self> {
        let keys = sqlx::query_as(
            "SELECT c.conrelid::regclass::text AS child, a.attname::text AS column,
                    format_type(a.atttypid, a.atttypmod) AS column_type, c.confrelid::regclass::text AS parent,
                    p.attname::text AS parent_column, c.confdeltype::text AS on_delete
             FROM pg_constraint c
             JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
             JOIN pg_attribute p ON p.attrelid = c.confrelid AND p.attnum = c.confkey[1]
             WHERE c.contype = 'f' AND cardinality(c.conkey) = 1 AND c.connamespace = 'public'::regnamespace
             ORDER BY 1, 2",
        )
        .fetch_all(&mut *conn)
        .await?;
        let columns: Vec<(String, String)> = sqlx::query_as(
            "SELECT i.indrelid::regclass::text, a.attname::text
             FROM pg_index i JOIN pg_class t ON t.oid = i.indrelid AND t.relnamespace = 'public'::regnamespace,
                  unnest(i.indkey) WITH ORDINALITY AS k(attnum, place)
             JOIN pg_attribute a ON a.attnum = k.attnum
             WHERE i.indisprimary AND a.attrelid = i.indrelid ORDER BY 1, k.place",
        )
        .fetch_all(&mut *conn)
        .await?;
        let mut primary: HashMap<String, Vec<String>> = HashMap::new();
        for (table, column) in columns {
            primary.entry(table).or_default().push(column);
        }
        Ok(Self { keys, primary })
    }

    fn primary(&self, table: &str) -> AppResult<&[String]> {
        self.primary
            .get(table)
            .map(Vec::as_slice)
            .ok_or_else(|| AppError::internal(anyhow::anyhow!("{table} has no primary key; a takedown cannot keep it")))
    }

    /// `jsonb_build_array(t."a", t."b")::text`: names a row of the table; one
    /// of a table without a primary key by all it holds.
    fn row_key(&self, table: &str) -> String {
        let Some(primary) = self.primary.get(table) else { return "md5(to_jsonb(t)::text)".to_owned() };
        let columns: Vec<String> = primary.iter().map(|column| format!("t.{}", quoted(column))).collect();
        format!("jsonb_build_array({})::text", columns.join(", "))
    }
}

fn quoted(name: &str) -> String {
    format!("\"{}\"", name.replace('"', "\"\""))
}

/// What a takedown keeps of one piece of content.
#[derive(Debug, Clone)]
pub struct Taken {
    /// Under which it is kept, by media too: the takedown's ID, or that of a part of it.
    pub id: Uuid,
    pub subject: (i32, Uuid),
    /// The holders of the uploads that go with it, for media to keep.
    pub holders: Vec<String>,
    /// What changed hands with it, for media to follow first.
    pub handed_over: Vec<HandedOver>,
}

/// Rows that the takedown `from` had kept are kept by `to` from now on, and so
/// are the uploads that `holders` show.
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct HandedOver {
    pub from: Uuid,
    pub to: Uuid,
    pub holders: Vec<String>,
    /// Both are about the same content: every upload of `from` is `to`'s, which
    /// had its holders before, and whatever waited for `from` waits for `to`.
    pub same: bool,
    /// The reversed takedowns whose content is among the rows: it waits for `to`.
    pub waiting: Vec<Uuid>,
}

/// One decision at a time, for the rest of the transaction: each looks at what
/// the others keep. ([`keep`], [`reverse`] and [`forget`] do so themselves.)
pub async fn one_at_a_time(conn: &mut PgConnection) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended('core:takedowns', 0))").execute(conn).await?;
    Ok(())
}

/// Waits for a domain that is putting back what this takedown kept, and has the
/// next one wait. What is read of the rows after this stays true.
async fn hold(conn: &mut PgConnection, action_id: Uuid) -> AppResult<()> {
    sqlx::query("SELECT 1 FROM content_takedowns WHERE action_id = $1 FOR UPDATE")
        .bind(action_id)
        .execute(conn)
        .await?;
    Ok(())
}

/// Copies what the takedown `action_id` is about to delete, on the transaction
/// that decides it and before any domain hears of it. What another takedown had
/// kept of it, with content it hangs on, goes over to this one. Returns the
/// content itself first, then what goes with it; empty when content of this type
/// cannot come back or it was gone already, and then nothing is kept.
pub async fn keep(
    takedowns: &Takedowns,
    conn: &mut PgConnection,
    action_id: Uuid,
    subject: (i32, Uuid),
    owner_id: Option<Uuid>,
) -> AppResult<Vec<Taken>> {
    if !takedowns.can_restore(subject.0) {
        return Ok(Vec::new());
    }
    one_at_a_time(&mut *conn).await?;
    let schema = Schema::load(&mut *conn).await?;
    let Some(itself) = keep_one(takedowns, &mut *conn, &schema, (action_id, None), subject, owner_id).await? else {
        return Ok(Vec::new());
    };
    let mut taken = vec![itself];
    for part in takedowns.parts(subject.0) {
        let (id, content) = (Uuid::now_v7(), (part.is as i32, subject.1));
        let kept = keep_one(takedowns, &mut *conn, &schema, (id, Some(action_id)), content, None).await?;
        let Some(kept) = kept else { continue };
        sqlx::query(
            "UPDATE content_takedowns SET owner_id =
                 (SELECT (data ->> $3)::uuid FROM content_takedown_rows
                  WHERE action_id = $1 AND NOT is_link AND data ->> 'id' = $2::text AND data ? $3 LIMIT 1)
             WHERE action_id = $1",
        )
        .bind(id)
        .bind(subject.1)
        .bind(part.owner)
        .execute(&mut *conn)
        .await?;
        taken.push(kept);
    }
    Ok(taken)
}

/// Keeps one piece of content under `id`; `None` when there is nothing of it.
async fn keep_one(
    takedowns: &Takedowns,
    conn: &mut PgConnection,
    schema: &Schema,
    (id, part_of): (Uuid, Option<Uuid>),
    subject: (i32, Uuid),
    owner_id: Option<Uuid>,
) -> AppResult<Option<Taken>> {
    let tables = takedowns.tables();
    let subjects = Subjects::of(&tables);
    let holding = holding(&mut *conn, &subjects, subject).await?;
    for from in &holding {
        hold(&mut *conn, *from).await?;
    }
    let held = held_now(&mut *conn, &tables, subject).await?;
    sqlx::query(
        "INSERT INTO content_takedowns (action_id, subject_type, subject_id, owner_id, part_of, version)
         VALUES ($1, $2, $3, $4, $5, $6)",
    )
    .bind(id)
    .bind(subject.0)
    .bind(subject.1)
    .bind(owner_id)
    .bind(part_of)
    .bind(held.clone().flatten())
    .execute(&mut *conn)
    .await?;
    let hands = Hands { schema, tables: &tables, subjects: &subjects };
    if held != Some(None) {
        let coming_back = hands.coming_back(&mut *conn).await?;
        copy(&mut *conn, schema, &tables, id, subject).await?;
        if hands.came_back(&mut *conn, id, subject.1, &coming_back).await? {
            copy(&mut *conn, schema, &tables, id, subject).await?;
        }
    }

    let mut handed_over = Vec::new();
    for from in holding {
        let rows = hands.rows_under(&mut *conn, from, subject).await?;
        handed_over.extend(hands.over(&mut *conn, from, id, &rows).await?);
    }
    handed_over.extend(hands.over_to_their_own(&mut *conn, id, subject).await?);
    handed_over.extend(hands.over_from_reversed(&mut *conn, id).await?);
    // Gone before the takedown reached it: another one of the same content may have what there was.
    if !takedowns.0.read().kept_by_domain.contains(&subject.0)
        && !has_rows(&mut *conn, id).await?
        && !share(&mut *conn, id, subject).await?
    {
        sqlx::query("DELETE FROM content_takedowns WHERE action_id = $1").bind(id).execute(&mut *conn).await?;
        return Ok(None);
    }
    keep_references(&mut *conn, schema, id).await?;
    for kept in of_type(&tables, subject.0).filter(|kept| !kept.ends.is_empty()) {
        sqlx::query(
            "UPDATE content_takedown_rows SET data = data || (SELECT jsonb_object_agg(name, NULL) FROM unnest($4::text[]) AS e(name))
             WHERE action_id = $1 AND table_name = $2 AND NOT is_link AND data ->> 'id' = $3::text",
        )
        .bind(id)
        .bind(kept.table)
        .bind(subject.1)
        .bind(kept.ends)
        .execute(&mut *conn)
        .await?;
    }
    Ok(Some(Taken { id, subject, holders: hands.holders(&mut *conn, id, None).await?, handed_over }))
}

/// The version of the content its row holds now ([`Within`]): `Some(None)` when
/// it holds none, `None` when the content is no such thing.
async fn held_now(conn: &mut PgConnection, tables: &[Kept], subject: (i32, Uuid)) -> AppResult<Option<Option<String>>> {
    for (kept, within) in of_type(tables, subject.0).filter_map(|kept| Some((kept, kept.within?))) {
        let sql =
            format!("SELECT to_jsonb(t.{}) #>> '{{}}' FROM {} t WHERE t.id = $1", quoted(within.version), kept.table);
        let held: Option<Option<String>> =
            sqlx::query_scalar(AssertSqlSafe(sql)).bind(subject.1).fetch_optional(&mut *conn).await?;
        if held.is_some() {
            return Ok(held);
        }
    }
    Ok(None)
}

fn of_type(tables: &[Kept], subject_type: i32) -> impl Iterator<Item = &Kept> {
    tables.iter().filter(move |kept| matches!(kept.belongs, Belongs::Is(kind) if kind as i32 == subject_type))
}

async fn has_rows(conn: &mut PgConnection, action_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM content_takedown_rows WHERE action_id = $1 AND NOT is_link)")
        .bind(action_id)
        .fetch_one(conn)
        .await?)
}

/// Keeps what the newest other takedown of the same content does, for when that
/// is reversed first. `false` when there is none.
async fn share(conn: &mut PgConnection, id: Uuid, subject: (i32, Uuid)) -> AppResult<bool> {
    let other: Option<Uuid> = sqlx::query_scalar(
        "UPDATE content_takedowns t SET version = o.version
         FROM (SELECT action_id, version FROM content_takedowns
               WHERE subject_type = $2 AND subject_id = $3 AND restored_at IS NULL AND action_id <> $1
               ORDER BY taken_at DESC, action_id DESC LIMIT 1) o
         WHERE t.action_id = $1 RETURNING o.action_id",
    )
    .bind(id)
    .bind(subject.0)
    .bind(subject.1)
    .fetch_optional(&mut *conn)
    .await?;
    let Some(other) = other else { return Ok(false) };
    sqlx::query(
        "INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
         SELECT $1, domain, depth, table_name, row_key, is_link, data FROM content_takedown_rows
         WHERE action_id = $2 ORDER BY id",
    )
    .bind(id)
    .bind(other)
    .execute(&mut *conn)
    .await?;
    has_rows(conn, id).await
}

/// The takedowns of other content that have this among what they kept, also
/// reversed ones whose domain has yet to put it back.
async fn holding(conn: &mut PgConnection, subjects: &Subjects, subject: (i32, Uuid)) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT DISTINCT t.action_id FROM content_takedown_rows r JOIN content_takedowns t ON t.action_id = r.action_id
         WHERE r.table_name = ANY($1) AND r.data ->> 'id' = $3::text AND NOT r.is_link
           AND (t.subject_type, t.subject_id) <> ($2, $3) ORDER BY t.action_id",
    )
    .bind(subjects.tables(subject.0))
    .bind(subject.0)
    .bind(subject.1)
    .fetch_all(conn)
    .await?)
}

/// Whose this is, as the row says that a takedown of other content keeps: its
/// domain does not know it while it is away with that content.
pub async fn owner_kept(
    takedowns: &Takedowns,
    conn: &mut PgConnection,
    subject: (i32, Uuid),
) -> AppResult<Option<Uuid>> {
    for kept in of_type(&takedowns.tables(), subject.0) {
        let Some(column) = kept.owner else { continue };
        let owner: Option<Uuid> = sqlx::query_scalar(
            "SELECT (r.data ->> $4)::uuid FROM content_takedown_rows r JOIN content_takedowns t ON t.action_id = r.action_id
             WHERE r.table_name = $1 AND r.data ->> 'id' = $3::text AND NOT r.is_link AND r.data ->> $4 IS NOT NULL
               AND (t.subject_type, t.subject_id) <> ($2, $3) LIMIT 1",
        )
        .bind(kept.table)
        .bind(subject.0)
        .bind(subject.1)
        .bind(column)
        .fetch_optional(&mut *conn)
        .await?;
        if owner.is_some() {
            return Ok(owner);
        }
    }
    Ok(None)
}

/// Whether a takedown of other content has this among what it kept, and would
/// bring it back ([`keep`] takes it over).
pub async fn is_held_by_another(
    takedowns: &Takedowns,
    conn: &mut PgConnection,
    subject: (i32, Uuid),
) -> AppResult<bool> {
    Ok(!holding(conn, &Subjects::of(&takedowns.tables()), subject).await?.is_empty())
}

/// Copies the rows of the content and of all that hangs on it.
async fn copy(
    conn: &mut PgConnection,
    schema: &Schema,
    tables: &[Kept],
    action_id: Uuid,
    subject: (i32, Uuid),
) -> AppResult<()> {
    let mut subjects = vec![(subject.0, vec![subject.1])];
    let mut depth = 0;
    // The newest row of each table that was looked at for subjects.
    let mut seen: HashMap<&str, i64> = HashMap::new();
    while let Some((kind, ids)) = subjects.pop() {
        for kept in tables {
            let condition = match kept.belongs {
                Belongs::Is(is) if is as i32 == kind => "id = ANY($4) AND $5::int IS NOT NULL",
                Belongs::Is(_) => continue,
                Belongs::HangsOnAny => "subject_id = ANY($4) AND subject_type = $5",
            };
            for (table, column) in kept.needs {
                let sql = format!(
                    "{} WHERE t.id IN (SELECT r.{} FROM (SELECT * FROM {} WHERE {condition}) r) ON CONFLICT DO NOTHING",
                    copy_from(schema, table, &[]),
                    quoted(column),
                    kept.table,
                );
                insert(&mut *conn, &sql, action_id, kept.domain, depth, &ids, kind).await?;
            }
            depth += 1;
            let sql =
                format!("{} WHERE t.{condition} ON CONFLICT DO NOTHING", copy_from(schema, kept.table, kept.without));
            if insert(&mut *conn, &sql, action_id, kept.domain, depth, &ids, kind).await? == 0 {
                continue;
            }
            if kept.marked {
                continue;
            }
            depth = descend(&mut *conn, schema, action_id, kept, depth).await?;
        }
        // Subjects found on the way, once each: those whose own turn has not come.
        for kept in tables {
            let Some(is) = kept.rows_are else { continue };
            let seen = seen.entry(kept.table).or_default();
            let new: Vec<(i64, Uuid)> = sqlx::query_as(
                "SELECT id, (data ->> 'id')::uuid FROM content_takedown_rows
                 WHERE action_id = $1 AND table_name = $2 AND NOT is_link AND id > $3",
            )
            .bind(action_id)
            .bind(kept.table)
            .bind(*seen)
            .fetch_all(&mut *conn)
            .await?;
            *seen = new.iter().map(|(row, _)| *row).max().unwrap_or(*seen);
            let found: Vec<Uuid> = new.into_iter().map(|(_, id)| id).filter(|id| *id != subject.1).collect();
            if !found.is_empty() {
                subjects.push((is as i32, found));
            }
        }
    }
    Ok(())
}

/// Moves what is kept from one takedown to another (module docs, "Taken down
/// apart"). The caller decides alone ([`one_at_a_time`]).
struct Hands<'a> {
    schema: &'a Schema,
    tables: &'a [Kept],
    subjects: &'a Subjects,
}

impl Hands<'_> {
    /// The rows (`content_takedown_rows.id`) that `action_id` keeps of this
    /// subject and of all that hangs on it, found as [`copy`] and [`descend`]
    /// find them where they live.
    async fn rows_under(&self, conn: &mut PgConnection, action_id: Uuid, subject: (i32, Uuid)) -> AppResult<Vec<i64>> {
        let mut new: Vec<i64> = sqlx::query_scalar(
            "SELECT id FROM content_takedown_rows
             WHERE action_id = $1 AND table_name = ANY($2) AND data ->> 'id' = $3::text AND NOT is_link",
        )
        .bind(action_id)
        .bind(self.subjects.tables(subject.0))
        .bind(subject.1)
        .fetch_all(&mut *conn)
        .await?;
        let mut found = BTreeSet::new();
        while !new.is_empty() {
            found.extend(new.iter().copied());
            let next = self.directly_under(&mut *conn, action_id, &new).await?;
            new = next.into_iter().filter(|id| !found.contains(id)).collect();
        }
        Ok(found.into_iter().collect())
    }

    /// The rows that refer to one of `rows`, hang on it as on any subject, or
    /// are needed by it.
    async fn directly_under(&self, conn: &mut PgConnection, action_id: Uuid, rows: &[i64]) -> AppResult<BTreeSet<i64>> {
        const UNDER: &str =
            "SELECT c.id FROM content_takedown_rows p JOIN content_takedown_rows c ON c.action_id = p.action_id
             WHERE p.action_id = $1 AND p.id = ANY($2) AND NOT p.is_link";
        let tables: BTreeSet<String> = sqlx::query_scalar(
            "SELECT DISTINCT table_name FROM content_takedown_rows WHERE id = ANY($1) AND NOT is_link",
        )
        .bind(rows)
        .fetch_all(&mut *conn)
        .await?
        .into_iter()
        .collect();
        let mut under = BTreeSet::new();
        for key in self.schema.keys.iter().filter(|key| tables.contains(&key.parent)) {
            let is_link = match key.on_delete.as_str() {
                "c" => false,
                "n" => true,
                _ => continue,
            };
            let sql = format!(
                "{UNDER} AND p.table_name = $3 AND c.table_name = $4 AND c.is_link = $5 AND c.data ->> $6 = p.data ->> $7"
            );
            let found: Vec<i64> = sqlx::query_scalar(AssertSqlSafe(sql))
                .bind(action_id)
                .bind(rows)
                .bind(&key.parent)
                .bind(&key.child)
                .bind(is_link)
                .bind(&key.column)
                .bind(&key.parent_column)
                .fetch_all(&mut *conn)
                .await?;
            under.extend(found);
        }
        let hanging: Vec<&str> =
            self.tables.iter().filter(|kept| kept.belongs == Belongs::HangsOnAny).map(|kept| kept.table).collect();
        let (of_table, of_kind) = self.subjects.columns();
        let sql = format!(
            "{UNDER} AND c.table_name = ANY($3) AND NOT c.is_link AND c.data ->> 'subject_id' = p.data ->> 'id'
               AND EXISTS (SELECT 1 FROM unnest($4::text[], $5::int[]) AS s(of_table, kind)
                           WHERE s.of_table = p.table_name AND s.kind = (c.data ->> 'subject_type')::int)"
        );
        let found: Vec<i64> = sqlx::query_scalar(AssertSqlSafe(sql))
            .bind(action_id)
            .bind(rows)
            .bind(hanging)
            .bind(of_table)
            .bind(of_kind)
            .fetch_all(&mut *conn)
            .await?;
        under.extend(found);
        for kept in self.tables {
            for (table, column) in kept.needs {
                let sql = format!(
                    "{UNDER} AND p.table_name = $3 AND c.table_name = $4 AND NOT c.is_link AND c.data ->> 'id' = p.data ->> $5"
                );
                let found: Vec<i64> = sqlx::query_scalar(AssertSqlSafe(sql))
                    .bind(action_id)
                    .bind(rows)
                    .bind(kept.table)
                    .bind(table)
                    .bind(column)
                    .fetch_all(&mut *conn)
                    .await?;
                under.extend(found);
            }
        }
        Ok(under)
    }

    /// [`move_rows`], for media to follow. `None` when there are none.
    async fn over(&self, conn: &mut PgConnection, from: Uuid, to: Uuid, rows: &[i64]) -> AppResult<Option<HandedOver>> {
        if rows.is_empty() {
            return Ok(None);
        }
        let holders = self.holders(&mut *conn, from, Some(rows)).await?;
        let waiting = self.reversed_among(&mut *conn, from, rows).await?;
        move_rows(conn, from, to, rows).await?;
        Ok(Some(HandedOver { from, to, holders, same: false, waiting }))
    }

    /// The reversed takedowns whose content is among these rows of `from`.
    async fn reversed_among(&self, conn: &mut PgConnection, from: Uuid, rows: &[i64]) -> AppResult<Vec<Uuid>> {
        let (of_table, of_kind) = self.subjects.columns();
        Ok(sqlx::query_scalar(
            "SELECT DISTINCT t.action_id FROM content_takedown_rows r
             JOIN unnest($3::text[], $4::int[]) AS s(of_table, kind) ON s.of_table = r.table_name
             JOIN content_takedowns t ON t.subject_type = s.kind AND t.subject_id::text = r.data ->> 'id'
             WHERE r.action_id = $1 AND r.id = ANY($2) AND NOT r.is_link AND t.action_id <> $1
               AND t.restored_at IS NOT NULL
             ORDER BY t.action_id",
        )
        .bind(from)
        .bind(rows)
        .bind(of_table)
        .bind(of_kind)
        .fetch_all(conn)
        .await?)
    }

    /// The takedown in force that took what this one's subject hangs on, with
    /// the type of what that is about.
    async fn above(&self, conn: &mut PgConnection, action_id: Uuid, kind: i32) -> AppResult<Option<(Uuid, i32)>> {
        for kept in of_type(self.tables, kind).filter(|kept| !kept.marked) {
            let above = above_standing(&mut *conn, self.schema, action_id, kept.table).await?;
            if above.is_some() {
                return Ok(above);
            }
        }
        Ok(None)
    }

    /// What was copied for this takedown although it is down by itself: its own
    /// takedown keeps it.
    async fn over_to_their_own(
        &self,
        conn: &mut PgConnection,
        action_id: Uuid,
        subject: (i32, Uuid),
    ) -> AppResult<Vec<HandedOver>> {
        let (of_table, of_kind) = self.subjects.columns();
        let apart: Vec<(Uuid, i32, Uuid)> = sqlx::query_as(
            "SELECT DISTINCT t.action_id, t.subject_type, t.subject_id
             FROM content_takedown_rows r
             JOIN unnest($2::text[], $3::int[]) AS s(of_table, kind) ON s.of_table = r.table_name
             JOIN content_takedowns t ON t.subject_type = s.kind AND t.subject_id::text = r.data ->> 'id'
             WHERE r.action_id = $1 AND NOT r.is_link AND t.restored_at IS NULL AND t.action_id <> $1
               AND (t.subject_type, t.subject_id) <> ($4, $5)",
        )
        .bind(action_id)
        .bind(of_table)
        .bind(of_kind)
        .bind(subject.0)
        .bind(subject.1)
        .fetch_all(&mut *conn)
        .await?;
        let mut theirs = Vec::new();
        for (own, kind, id) in apart {
            theirs.push((own, self.rows_under(&mut *conn, action_id, (kind, id)).await?));
        }
        // One may hang on another: the inner one first, which has fewer rows.
        theirs.sort_by_key(|(own, rows)| (rows.len(), *own));
        let mut handed_over = Vec::new();
        for (own, rows) in theirs {
            handed_over.extend(self.over(&mut *conn, action_id, own, &rows).await?);
        }
        Ok(handed_over)
    }

    /// What reversed takedowns have yet to put back that hangs on something.
    async fn coming_back(&self, conn: &mut PgConnection) -> AppResult<Vec<ComingBack>> {
        let mut coming = Vec::new();
        for (from, kind) in reversed(&mut *conn).await? {
            for kept in of_type(self.tables, kind).filter(|kept| !kept.marked) {
                let on = hangs_on(&mut *conn, self.schema, from, kept.table).await?;
                if !on.is_empty() {
                    coming.push(ComingBack { from, table: kept.table, on });
                }
            }
        }
        Ok(coming)
    }

    /// Whether some of that came back while this takedown copied what it hangs
    /// on, unseen by the copy. Waits for the domains that are at it.
    async fn came_back(
        &self,
        conn: &mut PgConnection,
        action_id: Uuid,
        subject_id: Uuid,
        coming_back: &[ComingBack],
    ) -> AppResult<bool> {
        let mut came = false;
        for ComingBack { from, table, on } in coming_back {
            let is_ours: bool = sqlx::query_scalar(
                "SELECT $2 = ANY($3) OR EXISTS (SELECT 1 FROM content_takedown_rows
                                               WHERE action_id = $1 AND NOT is_link AND data ->> 'id' = ANY($3::uuid[]::text[]))",
            )
            .bind(action_id)
            .bind(subject_id)
            .bind(on)
            .fetch_one(&mut *conn)
            .await?;
            if is_ours {
                hold(&mut *conn, *from).await?;
                came |= hangs_on(&mut *conn, self.schema, *from, table).await?.is_empty();
            }
        }
        Ok(came)
    }

    /// What hangs on what this takedown takes and is on its way back from one of
    /// its own, which was reversed a moment ago: it waits for this one now.
    async fn over_from_reversed(&self, conn: &mut PgConnection, action_id: Uuid) -> AppResult<Vec<HandedOver>> {
        let mut handed_over = Vec::new();
        for (from, kind) in reversed(&mut *conn).await? {
            for kept in of_type(self.tables, kind).filter(|kept| !kept.marked) {
                if above_standing(&mut *conn, self.schema, from, kept.table).await?.map(|(above, _)| above)
                    == Some(action_id)
                {
                    // Its domain may be putting it back this moment.
                    hold(&mut *conn, from).await?;
                    let rows = rows_of(&mut *conn, from, Some(kept.domain)).await?;
                    handed_over.extend(self.over(&mut *conn, from, action_id, &rows).await?);
                }
            }
        }
        Ok(handed_over)
    }

    /// What `action_id` keeps that had a takedown of its own, which was reversed
    /// while this one stood ([`Restored::with`]).
    async fn back_with(&self, conn: &mut PgConnection, action_id: Uuid) -> AppResult<Vec<Uuid>> {
        let (of_table, of_kind) = self.subjects.columns();
        Ok(sqlx::query_scalar(
            "SELECT DISTINCT t.subject_id FROM content_takedown_rows r
             JOIN unnest($2::text[], $3::int[]) AS s(of_table, kind) ON s.of_table = r.table_name
             JOIN content_takedowns t ON t.subject_type = s.kind AND t.subject_id::text = r.data ->> 'id'
             WHERE r.action_id = $1 AND NOT r.is_link AND t.action_id <> $1 AND t.restored_at IS NOT NULL
               AND t.subject_id <> (SELECT subject_id FROM content_takedowns WHERE action_id = $1)
             ORDER BY t.subject_id",
        )
        .bind(action_id)
        .bind(of_table)
        .bind(of_kind)
        .fetch_all(conn)
        .await?)
    }

    /// The holders of the uploads of what `action_id` keeps, or of these rows of it.
    async fn holders(&self, conn: &mut PgConnection, action_id: Uuid, rows: Option<&[i64]>) -> AppResult<Vec<String>> {
        let mut holders = Vec::new();
        for kept in self.tables.iter().filter(|kept| !kept.holders.is_empty()) {
            // The row of an answer is that of its question: only what the takedown is about goes.
            let kind = if let Belongs::Is(kind) = kept.belongs { Some(kind as i32) } else { None };
            let ids: Vec<String> = sqlx::query_scalar(
                "SELECT r.data ->> 'id' FROM content_takedown_rows r JOIN content_takedowns t ON t.action_id = r.action_id
                 WHERE r.action_id = $1 AND r.table_name = $2 AND NOT r.is_link AND ($3::bigint[] IS NULL OR r.id = ANY($3))
                   AND ($4::int IS NULL OR t.subject_type = $4 OR r.data ->> 'id' <> t.subject_id::text)
                 ORDER BY r.id",
            )
            .bind(action_id)
            .bind(kept.table)
            .bind(rows)
            .bind(kind)
            .fetch_all(&mut *conn)
            .await?;
            for prefix in kept.holders {
                holders.extend(ids.iter().map(|id| format!("{prefix}{id}")));
            }
        }
        Ok(holders)
    }
}

/// The subject of a reversed takedown that its domain has yet to put back.
struct ComingBack {
    from: Uuid,
    table: &'static str,
    /// What it hangs on ([`hangs_on`]).
    on: Vec<Uuid>,
}

/// The reversed takedowns that still keep something, each with the type of its subject.
async fn reversed(conn: &mut PgConnection) -> AppResult<Vec<(Uuid, i32)>> {
    Ok(sqlx::query_as(
        "SELECT action_id, subject_type FROM content_takedowns t
         WHERE restored_at IS NOT NULL AND EXISTS (SELECT 1 FROM content_takedown_rows r WHERE r.action_id = t.action_id)
         ORDER BY action_id",
    )
    .fetch_all(conn)
    .await?)
}

/// Has `to` keep these rows of `from`; what it has already stays as it has it.
async fn move_rows(conn: &mut PgConnection, from: Uuid, to: Uuid, rows: &[i64]) -> AppResult<()> {
    // Below everything that is there, which is mostly what they hang on.
    sqlx::query(
        "UPDATE content_takedown_rows r
         SET action_id = $2, depth = r.depth + (SELECT COALESCE(max(depth), 0) FROM content_takedown_rows WHERE action_id = $2)
         WHERE r.action_id = $1 AND r.id = ANY($3)
           AND NOT EXISTS (SELECT 1 FROM content_takedown_rows o
                           WHERE o.action_id = $2 AND o.table_name = r.table_name AND o.is_link = r.is_link
                             AND o.row_key = r.row_key)",
    )
    .bind(from)
    .bind(to)
    .bind(rows)
    .execute(&mut *conn)
    .await?;
    sqlx::query("DELETE FROM content_takedown_rows WHERE action_id = $1 AND id = ANY($2)")
        .bind(from)
        .bind(rows)
        .execute(conn)
        .await?;
    Ok(())
}

/// What the row that the takedown `action_id` is about, in `table`, refers to
/// and is not without: nearest first, the comment that a reply answers, then
/// the content of both.
async fn hangs_on(conn: &mut PgConnection, schema: &Schema, action_id: Uuid, table: &str) -> AppResult<Vec<Uuid>> {
    let row: Option<serde_json::Value> = sqlx::query_scalar(
        "SELECT r.data FROM content_takedowns t JOIN content_takedown_rows r ON r.action_id = t.action_id
         WHERE t.action_id = $1 AND r.table_name = $2 AND NOT r.is_link AND r.data ->> 'id' = t.subject_id::text",
    )
    .bind(action_id)
    .bind(table)
    .fetch_optional(conn)
    .await?;
    let Some(row) = row else { return Ok(Vec::new()) };
    let refers =
        schema.keys.iter().filter(|key| key.child == table && key.on_delete == "c").map(|key| key.column.as_str());
    Ok(refers.chain(["subject_id"]).filter_map(|column| Uuid::parse_str(row[column].as_str()?).ok()).collect())
}

/// The takedown in force that took what the subject of `action_id` hangs on.
async fn above_standing(
    conn: &mut PgConnection,
    schema: &Schema,
    action_id: Uuid,
    table: &str,
) -> AppResult<Option<(Uuid, i32)>> {
    for id in hangs_on(&mut *conn, schema, action_id, table).await? {
        // A question and its answer have one ID: the comments are under the answer.
        let above: Option<(Uuid, i32)> = sqlx::query_as(
            "SELECT action_id, subject_type FROM content_takedowns
             WHERE action_id <> $1 AND restored_at IS NULL
               AND (subject_id = $2
                    OR action_id IN (SELECT action_id FROM content_takedown_rows
                                     WHERE data ->> 'id' = $2::text AND NOT is_link))
             ORDER BY subject_id = $2 AND NOT EXISTS (SELECT 1 FROM content_takedown_rows r
                                                      WHERE r.action_id = $1 AND r.table_name = $3 AND NOT r.is_link
                                                        AND r.data ->> 'subject_type' = subject_type::text),
                      taken_at, action_id LIMIT 1",
        )
        .bind(action_id)
        .bind(id)
        .bind(table)
        .fetch_optional(&mut *conn)
        .await?;
        if above.is_some() {
            return Ok(above);
        }
    }
    Ok(None)
}

/// The rows of `domain` that a reversed takedown kept wait for those of another
/// reversed one, which have what they hang on, and are put back with them: the
/// domain hears of the two in any order. `false` when there is nothing to wait
/// for.
async fn joins_above(conn: &mut PgConnection, schema: &Schema, action_id: Uuid, domain: &str) -> AppResult<bool> {
    let table: Option<String> = sqlx::query_scalar(
        "SELECT r.table_name FROM content_takedowns t JOIN content_takedown_rows r ON r.action_id = t.action_id
         WHERE t.action_id = $1 AND r.domain = $2 AND NOT r.is_link AND r.data ->> 'id' = t.subject_id::text LIMIT 1",
    )
    .bind(action_id)
    .bind(domain)
    .fetch_optional(&mut *conn)
    .await?;
    let Some(table) = table else { return Ok(false) };
    for id in hangs_on(&mut *conn, schema, action_id, &table).await? {
        const ABOVE: &str = "FROM content_takedowns t
             WHERE t.action_id <> $1 AND t.restored_at IS NOT NULL
               AND EXISTS (SELECT 1 FROM content_takedown_rows r WHERE r.action_id = t.action_id AND r.domain = $3)
               AND (t.subject_id = $2
                    OR t.action_id IN (SELECT action_id FROM content_takedown_rows
                                       WHERE data ->> 'id' = $2::text AND NOT is_link))";
        let find = |lock: &str| AssertSqlSafe(format!("SELECT t.action_id {ABOVE} ORDER BY t.action_id LIMIT 1{lock}"));
        let above: Option<Uuid> =
            sqlx::query_scalar(find("")).bind(action_id).bind(id).bind(domain).fetch_optional(&mut *conn).await?;
        if above.is_none() {
            continue;
        }
        // Somebody at it is putting it back, or deciding about it. Waiting here could be waiting for each other.
        let ours: Option<Uuid> = sqlx::query_scalar(find(" FOR UPDATE OF t SKIP LOCKED"))
            .bind(action_id)
            .bind(id)
            .bind(domain)
            .fetch_optional(&mut *conn)
            .await?;
        let Some(to) = ours else {
            // The event is tried again.
            return Err(AppError::internal(anyhow::anyhow!("what this hangs on is being put back or decided about")));
        };
        let rows = rows_of(&mut *conn, action_id, Some(domain)).await?;
        move_rows(&mut *conn, action_id, to, &rows).await?;
        return Ok(true);
    }
    Ok(false)
}

async fn rows_of(conn: &mut PgConnection, action_id: Uuid, domain: Option<&str>) -> AppResult<Vec<i64>> {
    Ok(sqlx::query_scalar(
        "SELECT id FROM content_takedown_rows WHERE action_id = $1 AND ($2::text IS NULL OR domain = $2)",
    )
    .bind(action_id)
    .bind(domain)
    .fetch_all(conn)
    .await?)
}

/// References that are emptied where the content goes (the reply that a reply
/// answers), between what this takedown took and what others keep: each side has
/// them, so they are there again whichever comes back last.
///
/// The statistics know nothing of the rows this takedown has just copied, and a
/// join with them may be planned as if there were one: it then goes through what
/// the others keep once per row. So its rows are read first, and the others are
/// asked for all of them at once, which each plan does in one go.
async fn keep_references(conn: &mut PgConnection, schema: &Schema, action_id: Uuid) -> AppResult<()> {
    let tables: BTreeSet<String> = sqlx::query_scalar(
        "SELECT DISTINCT table_name FROM content_takedown_rows WHERE action_id = $1 AND NOT is_link",
    )
    .bind(action_id)
    .fetch_all(&mut *conn)
    .await?
    .into_iter()
    .collect();
    for key in schema.keys.iter().filter(|key| key.on_delete == "n") {
        let Some(primary) = schema.primary.get(&key.child) else { continue };
        if tables.contains(&key.child) {
            fill_emptied(&mut *conn, key, action_id).await?;
        }
        if tables.contains(&key.parent) {
            link_kept(&mut *conn, key, primary, action_id).await?;
        }
    }
    Ok(())
}

/// Emptied before this takedown came, by one that has the reference.
async fn fill_emptied(conn: &mut PgConnection, key: &ForeignKey, action_id: Uuid) -> AppResult<()> {
    // The key of a reference names the column, then the row that lost it.
    let emptied: HashMap<String, i64> = sqlx::query_as(
        "SELECT $3 || row_key, id FROM content_takedown_rows
         WHERE action_id = $1 AND table_name = $2 AND NOT is_link AND data ->> $3 IS NULL",
    )
    .bind(action_id)
    .bind(&key.child)
    .bind(&key.column)
    .fetch_all(&mut *conn)
    .await?
    .into_iter()
    .collect();
    if emptied.is_empty() {
        return Ok(());
    }
    let keys: Vec<&str> = emptied.keys().map(String::as_str).collect();
    let kept: Vec<(String, serde_json::Value)> = sqlx::query_as(
        "SELECT DISTINCT ON (row_key) row_key, data -> $3 FROM content_takedown_rows
         WHERE is_link AND row_key = ANY($4) AND table_name = $2 AND action_id <> $1 AND data ->> $3 IS NOT NULL
         ORDER BY row_key, id",
    )
    .bind(action_id)
    .bind(&key.child)
    .bind(&key.column)
    .bind(keys)
    // Planned for these keys, not for any number of them.
    .persistent(false)
    .fetch_all(&mut *conn)
    .await?;
    let (ids, values): (Vec<i64>, Vec<serde_json::Value>) =
        kept.into_iter().filter_map(|(row_key, value)| Some((*emptied.get(&row_key)?, value))).unzip();
    sqlx::query(
        "UPDATE content_takedown_rows r SET data = r.data || jsonb_build_object($1::text, k.value)
         FROM unnest($2::bigint[], $3::jsonb[]) AS k(id, value) WHERE r.id = k.id",
    )
    .bind(&key.column)
    .bind(ids)
    .bind(values)
    .persistent(false)
    .execute(conn)
    .await?;
    Ok(())
}

/// From what is away already, which would come back without it.
async fn link_kept(conn: &mut PgConnection, key: &ForeignKey, primary: &[String], action_id: Uuid) -> AppResult<()> {
    let ForeignKey { child, column, parent, parent_column, .. } = key;
    let taken: HashMap<String, (String, i32)> = sqlx::query_as::<_, (String, String, i32)>(
        "SELECT data ->> $3, domain, depth FROM content_takedown_rows
         WHERE action_id = $1 AND table_name = $2 AND NOT is_link AND data ->> $3 IS NOT NULL",
    )
    .bind(action_id)
    .bind(parent)
    .bind(parent_column)
    .fetch_all(&mut *conn)
    .await?
    .into_iter()
    .map(|(value, domain, depth)| (value, (domain, depth)))
    .collect();
    if taken.is_empty() {
        return Ok(());
    }
    let values: Vec<&str> = taken.keys().map(String::as_str).collect();
    let columns: BTreeSet<&str> = primary.iter().chain([column]).map(String::as_str).collect();
    let pairs: Vec<String> = columns.iter().map(|column| format!("'{column}', data -> '{column}'")).collect();
    // The column is written out: that is how an index has it (`content_takedown_rows_reply_to`).
    let sql = format!(
        "SELECT DISTINCT ON (row_key) data ->> '{column}', row_key, jsonb_build_object({}) FROM content_takedown_rows
         WHERE NOT is_link AND data ->> '{column}' = ANY($3) AND table_name = $2 AND action_id <> $1
         ORDER BY row_key, id",
        pairs.join(", "),
    );
    let kept: Vec<(String, String, serde_json::Value)> = sqlx::query_as(AssertSqlSafe(sql))
        .bind(action_id)
        .bind(child)
        .bind(values)
        .persistent(false)
        .fetch_all(&mut *conn)
        .await?;
    let (mut domains, mut depths, mut row_keys, mut links) = (Vec::new(), Vec::new(), Vec::new(), Vec::new());
    for (value, row_key, link) in kept {
        let Some((domain, depth)) = taken.get(&value) else { continue };
        domains.push(domain.as_str());
        depths.push(*depth);
        row_keys.push(row_key);
        links.push(link);
    }
    sqlx::query(
        "INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
         SELECT $1, k.domain, k.depth, $2, $3 || k.row_key, true, k.data
         FROM unnest($4::text[], $5::int[], $6::text[], $7::jsonb[]) AS k(domain, depth, row_key, data)
         ON CONFLICT DO NOTHING",
    )
    .bind(action_id)
    .bind(child)
    .bind(column)
    .bind(domains)
    .bind(depths)
    .bind(row_keys)
    .bind(links)
    .execute(conn)
    .await?;
    Ok(())
}

/// `INSERT … SELECT` of the rows of `table` (aliased `t`) but for the columns
/// `without`, up to the condition.
fn copy_from(schema: &Schema, table: &str, without: &[&str]) -> String {
    let without: String = without.iter().map(|column| format!(" - '{column}'")).collect();
    format!(
        "INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
         SELECT $1, $2, $3, '{table}', {}, false, to_jsonb(t){without} FROM {table} t",
        schema.row_key(table)
    )
}

async fn insert(
    conn: &mut PgConnection,
    sql: &str,
    action_id: Uuid,
    domain: &str,
    depth: i32,
    ids: &[Uuid],
    kind: i32,
) -> AppResult<u64> {
    Ok(sqlx::query(AssertSqlSafe(sql.to_owned()))
        .bind(action_id)
        .bind(domain)
        .bind(depth)
        .bind(ids)
        .bind(kind)
        // Planned for these IDs, not for any number of them.
        .persistent(false)
        .execute(conn)
        .await?
        .rows_affected())
}

/// Copies what hangs on the rows copied at `depth`, and on those, until there
/// is nothing more. Returns the deepest depth used.
async fn descend(
    conn: &mut PgConnection,
    schema: &Schema,
    action_id: Uuid,
    kept: &Kept,
    mut depth: i32,
) -> AppResult<i32> {
    let mut level = vec![kept.table.to_owned()];
    while !level.is_empty() {
        let mut next = BTreeSet::new();
        for key in schema.keys.iter().filter(|key| level.contains(&key.parent)) {
            let (child, column) = (&key.child, quoted(&key.column));
            if kept.except.contains(&child.as_str()) {
                continue;
            }
            // Read first, as in `keep_references`.
            let above: Vec<String> = sqlx::query_scalar(
                "SELECT DISTINCT data ->> $3 FROM content_takedown_rows
                 WHERE action_id = $1 AND table_name = $2 AND depth = $4 AND NOT is_link AND data ->> $3 IS NOT NULL",
            )
            .bind(action_id)
            .bind(&key.parent)
            .bind(&key.parent_column)
            .bind(depth)
            .fetch_all(&mut *conn)
            .await?;
            if above.is_empty() {
                continue;
            }
            let refers = format!("t.{column} = ANY($4::text[]::{}[])", key.column_type);
            let sql = match key.on_delete.as_str() {
                "c" => format!("{} WHERE {refers} ON CONFLICT DO NOTHING", copy_from(schema, child, &[])),
                "n" => {
                    let columns: BTreeSet<&str> =
                        schema.primary(child)?.iter().map(String::as_str).chain([key.column.as_str()]).collect();
                    let pairs: Vec<String> = columns
                        .iter()
                        .map(|column| format!("'{}', t.{}", column.replace('\'', "''"), quoted(column)))
                        .collect();
                    format!(
                        "INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
                         SELECT $1, $2, $3, '{child}', '{column}' || {}, true, jsonb_build_object({}) FROM {child} t
                         WHERE {refers} ON CONFLICT DO NOTHING",
                        schema.row_key(child),
                        pairs.join(", "),
                        column = key.column.replace('\'', "''"),
                    )
                }
                _ => continue,
            };
            let copied = sqlx::query(AssertSqlSafe(sql))
                .bind(action_id)
                .bind(kept.domain)
                .bind(depth + 1)
                .bind(above)
                .persistent(false)
                .execute(&mut *conn)
                .await?
                .rows_affected();
            if copied > 0 && key.on_delete == "c" {
                next.insert(child.clone());
            }
        }
        depth += 1;
        level = next.into_iter().collect();
    }
    Ok(depth)
}

/// What a reversed takedown comes to for the content it was about.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Return {
    /// It comes back now.
    Now,
    /// Another takedown stands, of it or of what it hangs or stands on, and it is
    /// shown again when that is reversed.
    Waits(Waits),
    /// It cannot be brought back.
    Never,
}

/// What content waits for whose own takedown was reversed.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Waits {
    /// The takedown, or the part of one, that keeps it from being shown.
    pub on: Uuid,
    /// The type of what it hangs or stands on, which is down; `None` when it is the
    /// content itself that somebody else took down as well.
    pub stands_on: Option<i32>,
}

/// What reversing a takedown comes to, for the content itself and for each part.
#[derive(Debug, Default)]
pub struct Reversal {
    /// Of the takedown itself and of each part, what it comes to for whoever wrote it.
    comes_to: Vec<(Uuid, Return)>,
    /// It comes back: [`RESTORED_TOPIC`] tells of each, in this order.
    pub given_back: Vec<Restored>,
    /// Another takedown of the same content stands, or one of what it hangs on:
    /// that has what this one kept from now on, and gives it back. No domain is
    /// told anything now.
    pub handed_over: Vec<HandedOver>,
    /// Its place is taken, or gone: it does not come back, and
    /// [`EXPUNGED_TOPIC`] tells of each.
    pub lost: Vec<Restored>,
}

impl Reversal {
    /// What it comes to for the content the takedown was about.
    pub fn itself(&self) -> Return {
        self.comes_to.first().map_or(Return::Never, |(_, comes_to)| *comes_to)
    }

    /// The same for one of [`Self::given_back`]: it is in its place again, and
    /// what it stands on may be down or gone.
    pub fn comes_to(&self, action_id: Uuid) -> Return {
        self.comes_to.iter().find(|(id, _)| *id == action_id).map_or(Return::Never, |(_, comes_to)| *comes_to)
    }
}

/// Reverses the takedown, on the transaction that decides it. Nothing comes
/// back when nothing was kept (any more).
pub async fn reverse(takedowns: &Takedowns, conn: &mut PgConnection, action_id: Uuid) -> AppResult<Reversal> {
    one_at_a_time(&mut *conn).await?;
    let mut reversal = Reversal::default();
    let standing = standing(&mut *conn, action_id).await?;
    if standing.is_empty() {
        return Ok(reversal);
    }
    let schema = Schema::load(&mut *conn).await?;
    let tables = takedowns.tables();
    let hands = Hands { schema: &schema, tables: &tables, subjects: &Subjects::of(&tables) };
    for standing in standing {
        let from = standing.action_id;
        let fate = fate(takedowns, &mut *conn, &hands, &standing).await?;
        reversal.comes_to.push((from, shown(&tables, &mut *conn, &standing, fate).await?));
        if !matches!(fate, Fate::Lost) {
            // Also where it is handed over: who hears of the takedown only now has nothing to delete
            // ([`was_restored_after`]).
            sqlx::query("UPDATE content_takedowns SET restored_at = now() WHERE action_id = $1")
                .bind(from)
                .execute(&mut *conn)
                .await?;
        }
        match fate {
            Fate::ToSame(Waits { on: to, .. }) => {
                hand_all_over(&mut *conn, from, to).await?;
                let handed = HandedOver { from, to, holders: Vec::new(), same: true, waiting: Vec::new() };
                reversal.handed_over.push(handed);
            }
            Fate::ToAbove(Waits { on: to, .. }) => {
                let rows = rows_of(&mut *conn, from, None).await?;
                reversal.handed_over.extend(hands.over(&mut *conn, from, to, &rows).await?);
            }
            Fate::Lost => reversal.lost.push(standing.content()),
            Fate::Back => {
                let with = hands.back_with(&mut *conn, from).await?;
                reversal.given_back.push(Restored { with, ..standing.content() });
            }
        }
    }
    let lost: Vec<Uuid> = reversal.lost.iter().map(|content| content.action_id).collect();
    sqlx::query("DELETE FROM content_takedowns WHERE action_id = ANY($1)").bind(&lost).execute(&mut *conn).await?;
    Ok(reversal)
}

/// What reversing this takedown now would come to for its content.
pub async fn outlook(takedowns: &Takedowns, conn: &mut PgConnection, action_id: Uuid) -> AppResult<Return> {
    let standing = standing(&mut *conn, action_id).await?;
    let Some(standing) = standing.first() else { return Ok(Return::Never) };
    let schema = Schema::load(&mut *conn).await?;
    let tables = takedowns.tables();
    let hands = Hands { schema: &schema, tables: &tables, subjects: &Subjects::of(&tables) };
    let fate = fate(takedowns, &mut *conn, &hands, standing).await?;
    shown(&tables, conn, standing, fate).await
}

/// A takedown, or a part of one, that nobody has reversed.
#[derive(Debug, sqlx::FromRow)]
struct Standing {
    action_id: Uuid,
    subject_type: i32,
    subject_id: Uuid,
    version: Option<String>,
    part: bool,
}

impl Standing {
    fn content(&self) -> Restored {
        let Self { action_id, subject_type, subject_id, part, .. } = *self;
        Restored { action_id, subject_type, subject_id, with: Vec::new(), part }
    }
}

/// The takedown and its parts, itself first.
async fn standing(conn: &mut PgConnection, action_id: Uuid) -> AppResult<Vec<Standing>> {
    Ok(sqlx::query_as(
        "SELECT action_id, subject_type, subject_id, version, part_of IS NOT NULL AS part FROM content_takedowns
         WHERE (action_id = $1 OR part_of = $1) AND restored_at IS NULL ORDER BY part_of IS NOT NULL, action_id",
    )
    .bind(action_id)
    .fetch_all(conn)
    .await?)
}

/// Where the content goes when the takedown is reversed now.
#[derive(Debug, Clone, Copy)]
enum Fate {
    Back,
    /// To another takedown of the same content.
    ToSame(Waits),
    /// To the takedown of what it hangs on.
    ToAbove(Waits),
    Lost,
}

impl Fate {
    fn comes_to(self) -> Return {
        match self {
            Self::Back => Return::Now,
            Self::ToSame(waits) | Self::ToAbove(waits) => Return::Waits(waits),
            Self::Lost => Return::Never,
        }
    }
}

async fn fate(takedowns: &Takedowns, conn: &mut PgConnection, hands: &Hands<'_>, taken: &Standing) -> AppResult<Fate> {
    if taken.version.is_some() && !has_its_place(takedowns, &mut *conn, taken).await? {
        return Ok(Fate::Lost);
    }
    // Its rows went with the account of somebody else: whose box a question was in.
    if !takedowns.0.read().kept_by_domain.contains(&taken.subject_type)
        && !has_rows(&mut *conn, taken.action_id).await?
    {
        return Ok(Fate::Lost);
    }
    // Of several, one that was decided about it comes before one it only went with.
    let other: Option<(Uuid, Option<i32>)> = sqlx::query_as(
        "SELECT o.action_id, w.subject_type
         FROM content_takedowns t JOIN content_takedowns o ON o.subject_type = t.subject_type AND o.subject_id = t.subject_id
              LEFT JOIN content_takedowns w ON w.action_id = o.part_of
         WHERE t.action_id = $1 AND o.action_id <> t.action_id AND o.restored_at IS NULL
           AND o.version IS NOT DISTINCT FROM t.version
         ORDER BY o.part_of IS NOT NULL, o.taken_at, o.action_id LIMIT 1",
    )
    .bind(taken.action_id)
    .fetch_optional(&mut *conn)
    .await?;
    if let Some((on, stands_on)) = other {
        return Ok(Fate::ToSame(Waits { on, stands_on }));
    }
    let above = hands.above(conn, taken.action_id, taken.subject_type).await?;
    Ok(above.map_or(Fate::Back, |(on, kind)| Fate::ToAbove(Waits { on, stands_on: Some(kind) })))
}

/// What `fate` comes to for whoever wrote the content: back in its place it is
/// shown only where what it stands on is.
async fn shown(tables: &[Kept], conn: &mut PgConnection, taken: &Standing, fate: Fate) -> AppResult<Return> {
    let comes_to = fate.comes_to();
    if comes_to != Return::Now {
        return Ok(comes_to);
    }
    for (kept, on) in of_type(tables, taken.subject_type).filter_map(|kept| Some((kept, kept.stands_on?))) {
        let sql = format!(
            "SELECT ({}), (SELECT o.action_id FROM content_takedowns o
                           WHERE o.subject_type = $2 AND o.subject_id = t.{} AND o.restored_at IS NULL
                           ORDER BY o.taken_at, o.action_id LIMIT 1)
             FROM {} t WHERE t.id = $1",
            on.there,
            quoted(on.column),
            kept.table,
        );
        let below: Option<(bool, Option<Uuid>)> = sqlx::query_as(AssertSqlSafe(sql))
            .bind(taken.subject_id)
            .bind(on.subject_type as i32)
            .fetch_optional(&mut *conn)
            .await?;
        match below {
            Some((false, _)) => return Ok(Return::Never),
            Some((true, Some(down))) => {
                return Ok(Return::Waits(Waits { on: down, stands_on: Some(on.subject_type as i32) }));
            }
            Some((true, None)) | None => {}
        }
    }
    Ok(Return::Now)
}

/// Whether the row that held the content can take it back, now or once the row
/// is back itself, and nothing newer came in its place ([`Within`]).
async fn has_its_place(takedowns: &Takedowns, conn: &mut PgConnection, taken: &Standing) -> AppResult<bool> {
    // What came later may be down as well.
    let newer: bool = sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM content_takedowns t JOIN content_takedowns o
                            ON o.subject_type = t.subject_type AND o.subject_id = t.subject_id
                        WHERE t.action_id = $1 AND o.restored_at IS NULL
                          AND o.version IS DISTINCT FROM t.version AND o.taken_at > t.taken_at)",
    )
    .bind(taken.action_id)
    .fetch_one(&mut *conn)
    .await?;
    if newer {
        return Ok(false);
    }
    for (kept, within) in of_type(&takedowns.tables(), taken.subject_type).filter_map(|kept| Some((kept, kept.within?)))
    {
        // (Its own version: its domain has yet to hear of the takedown.)
        let sql = format!(
            "SELECT (t.{version} IS NULL OR to_jsonb(t.{version}) #>> '{{}}' = $2) AND ({}) FROM {} t WHERE t.id = $1",
            within.takes_back,
            kept.table,
            version = quoted(within.version),
        );
        let free: Option<Option<bool>> = sqlx::query_scalar(AssertSqlSafe(sql))
            .bind(taken.subject_id)
            .bind(&taken.version)
            .fetch_optional(&mut *conn)
            .await?;
        if let Some(free) = free {
            return Ok(free == Some(true));
        }
    }
    Ok(false)
}

/// What the takedown `from` kept belongs to `to` now. Of what both kept, the
/// older copy counts: the domains may have deleted some of it since.
async fn hand_all_over(conn: &mut PgConnection, from: Uuid, to: Uuid) -> AppResult<()> {
    const SAME: &str = "a.table_name = b.table_name AND a.is_link = b.is_link AND a.row_key = b.row_key";
    let sql = format!(
        "DELETE FROM content_takedown_rows b USING content_takedown_rows a, content_takedowns f, content_takedowns t
         WHERE b.action_id = $2 AND a.action_id = $1 AND {SAME}
           AND f.action_id = $1 AND t.action_id = $2 AND f.taken_at < t.taken_at"
    );
    sqlx::query(AssertSqlSafe(sql)).bind(from).bind(to).execute(&mut *conn).await?;
    let sql = format!(
        "UPDATE content_takedown_rows a SET action_id = $2
         WHERE a.action_id = $1
           AND NOT EXISTS (SELECT 1 FROM content_takedown_rows b WHERE b.action_id = $2 AND {SAME})"
    );
    sqlx::query(AssertSqlSafe(sql)).bind(from).bind(to).execute(&mut *conn).await?;
    // The takedown itself is remembered, its copies are not.
    sqlx::query("DELETE FROM content_takedown_rows WHERE action_id = $1").bind(from).execute(&mut *conn).await?;
    Ok(())
}

/// Whether what this takedown took is still kept, and [`reverse`] gives it back.
pub async fn is_kept<'e, E: sqlx::PgExecutor<'e>>(executor: E, action_id: Uuid) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM content_takedowns WHERE action_id = $1 AND restored_at IS NULL)",
    )
    .bind(action_id)
    .fetch_one(executor)
    .await?)
}

/// Whether a takedown of this subject can still be reversed.
pub async fn is_subject_kept<'e, E: sqlx::PgExecutor<'e>>(
    executor: E,
    subject_type: i32,
    subject_id: Uuid,
) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM content_takedowns
                        WHERE subject_type = $1 AND subject_id = $2 AND restored_at IS NULL)",
    )
    .bind(subject_type)
    .bind(subject_id)
    .fetch_one(executor)
    .await?)
}

/// Whether the takedown of this subject was reversed after `at` (`Event::committed_at`): an event of
/// its removal that is only handled now must not delete it again.
pub async fn was_restored_after<'e, E: sqlx::PgExecutor<'e>>(
    executor: E,
    subject_type: i32,
    subject_id: Uuid,
    at: DateTime<Utc>,
) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (SELECT 1 FROM content_takedowns
                        WHERE subject_type = $1 AND subject_id = $2 AND taken_at <= $3 AND restored_at > $3)",
    )
    .bind(subject_type)
    .bind(subject_id)
    .bind(at)
    .fetch_one(executor)
    .await?)
}

/// Which of these rows of `table` a reversed takedown keeps and has yet to put
/// back. What they hold elsewhere (their uploads) is theirs again already, or
/// is any moment: whoever deletes the rows only now leaves it.
pub async fn on_their_way_back(conn: &mut PgConnection, table: &str, ids: &[Uuid]) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT DISTINCT (r.data ->> 'id')::uuid FROM content_takedown_rows r
         JOIN content_takedowns t ON t.action_id = r.action_id AND t.restored_at IS NOT NULL
         WHERE r.table_name = $1 AND NOT r.is_link AND r.data ->> 'id' = ANY($2::uuid[]::text[])",
    )
    .bind(table)
    .bind(ids)
    .fetch_all(conn)
    .await?)
}

/// Puts back the rows of `domain` that a reversed takedown deleted, on the
/// transaction the domain handles [`RESTORED_TOPIC`] in. Returns how many came
/// back: 0 when the event was handled before, everything it was about is gone
/// (an erased account), or the rows wait for another takedown that is on its
/// way back. The transaction is committed in each case. `with` overrides
/// columns of a table's rows.
///
/// A row whose place was taken meanwhile, or that belongs to something that no
/// longer exists, stays away; a reference to something that is gone and may
/// be empty is emptied.
pub async fn put_back(
    conn: &mut PgConnection,
    action_id: Uuid,
    domain: &str,
    with: &[(&str, serde_json::Value)],
) -> AppResult<u64> {
    // Serializes two deliveries of the same event.
    let reversed: Option<Uuid> = sqlx::query_scalar(
        "SELECT action_id FROM content_takedowns WHERE action_id = $1 AND restored_at IS NOT NULL FOR UPDATE",
    )
    .bind(action_id)
    .fetch_optional(&mut *conn)
    .await?;
    if reversed.is_none() {
        return Ok(0);
    }
    for (table, values) in with {
        sqlx::query(
            "UPDATE content_takedown_rows SET data = data || $4
             WHERE action_id = $1 AND domain = $2 AND table_name = $3 AND NOT is_link",
        )
        .bind(action_id)
        .bind(domain)
        .bind(table)
        .bind(values)
        .execute(&mut *conn)
        .await?;
    }
    let groups: Vec<(String, i32, bool, i64)> = sqlx::query_as(
        "SELECT table_name, depth, is_link, count(*) FROM content_takedown_rows WHERE action_id = $1 AND domain = $2
         GROUP BY 1, 2, 3 ORDER BY is_link, depth, min(id)",
    )
    .bind(action_id)
    .bind(domain)
    .fetch_all(&mut *conn)
    .await?;
    if groups.is_empty() {
        return Ok(0);
    }
    let schema = Schema::load(&mut *conn).await?;
    if joins_above(&mut *conn, &schema, action_id, domain).await? {
        return Ok(0);
    }
    let (links, rows): (Vec<_>, Vec<_>) = groups.into_iter().partition(|(_, _, is_link, _)| *is_link);
    let kept: i64 = rows.iter().map(|(_, _, _, count)| count).sum();
    let mut back = 0;
    // Rows that were handed over may lie above what they hang on, which came after them: once more, while that
    // brings more back.
    loop {
        let before = back;
        for (table, depth, ..) in &rows {
            back += put_back_rows(&mut *conn, &schema, action_id, domain, table, *depth).await?;
        }
        if back == before || back >= kept.unsigned_abs() {
            break;
        }
    }
    for (table, ..) in &links {
        relink(&mut *conn, &schema, action_id, domain, table).await?;
    }
    sqlx::query("DELETE FROM content_takedown_rows WHERE action_id = $1 AND domain = $2")
        .bind(action_id)
        .bind(domain)
        .execute(&mut *conn)
        .await?;
    Ok(back)
}

/// The distinct values of a UUID column among the rows kept of `table`.
pub async fn values(conn: &mut PgConnection, action_id: Uuid, table: &str, column: &str) -> AppResult<Vec<Uuid>> {
    hold(&mut *conn, action_id).await?;
    Ok(sqlx::query_scalar(
        "SELECT DISTINCT (data ->> $3)::uuid AS value FROM content_takedown_rows
         WHERE action_id = $1 AND table_name = $2 AND NOT is_link AND data ->> $3 IS NOT NULL ORDER BY value",
    )
    .bind(action_id)
    .bind(table)
    .bind(column)
    .fetch_all(conn)
    .await?)
}

/// The rows kept of `table`, as they were when they were taken down.
pub async fn kept_rows(conn: &mut PgConnection, action_id: Uuid, table: &str) -> AppResult<Vec<serde_json::Value>> {
    hold(&mut *conn, action_id).await?;
    Ok(sqlx::query_scalar(
        "SELECT data FROM content_takedown_rows WHERE action_id = $1 AND table_name = $2 AND NOT is_link ORDER BY id",
    )
    .bind(action_id)
    .bind(table)
    .fetch_all(conn)
    .await?)
}

/// Moves a number on the row (its `id` the subject's) that a reversed takedown has yet
/// to put back. For a number that another domain counts and may count again
/// before the content's own domain has handled [`RESTORED_TOPIC`]: `false` when
/// there is no such row, and when it came back while this waited for it.
pub async fn move_kept_count<'e, E: sqlx::PgExecutor<'e>>(
    executor: E,
    table: &str,
    subject: (SubjectType, Uuid),
    column: &str,
    delta: i64,
) -> AppResult<bool> {
    let moved = sqlx::query(
        "UPDATE content_takedown_rows k
         SET data = jsonb_set(k.data, ARRAY[$3], to_jsonb(GREATEST((k.data ->> $3)::bigint + $4, 0)))
         FROM content_takedowns t
         WHERE t.subject_type = $5 AND t.subject_id = $2 AND t.restored_at IS NOT NULL AND k.action_id = t.action_id
           AND k.table_name = $1 AND NOT k.is_link AND k.data ->> 'id' = $2::text",
    )
    .bind(table)
    .bind(subject.1)
    .bind(column)
    .bind(delta)
    .bind(subject.0 as i32)
    .execute(executor)
    .await?;
    Ok(moved.rows_affected() > 0)
}

/// For content that a takedown only marks ([`Kept::marked`]): the row as it was
/// when it was taken down, the first time its domain asks after the takedown
/// was reversed. The domain then takes its mark off, unless the row says that
/// the content was gone before.
pub async fn claim_marked(
    conn: &mut PgConnection,
    action_id: Uuid,
    domain: &str,
) -> AppResult<Option<serde_json::Value>> {
    Ok(sqlx::query_scalar(
        "DELETE FROM content_takedown_rows k USING content_takedowns t
         WHERE t.action_id = $1 AND t.restored_at IS NOT NULL AND k.action_id = t.action_id AND k.domain = $2
         RETURNING k.data",
    )
    .bind(action_id)
    .bind(domain)
    .fetch_optional(conn)
    .await?)
}

async fn put_back_rows(
    conn: &mut PgConnection,
    schema: &Schema,
    action_id: Uuid,
    domain: &str,
    table: &str,
    depth: i32,
) -> AppResult<u64> {
    // Columns added since the takedown take their default, generated ones are computed.
    let columns: Vec<(String, bool)> = sqlx::query_as(
        "SELECT a.attname::text, a.attnotnull AND a.atttypid = 'jsonb'::regtype FROM pg_attribute a
         WHERE a.attrelid = $1::regclass AND a.attnum > 0 AND NOT a.attisdropped AND a.attgenerated = ''
           AND EXISTS (SELECT 1 FROM content_takedown_rows k
                       WHERE k.action_id = $2 AND k.domain = $3 AND k.table_name = $1 AND k.depth = $4
                         AND NOT k.is_link AND k.data ? a.attname::text)
         ORDER BY a.attnum",
    )
    .bind(table)
    .bind(action_id)
    .bind(domain)
    .bind(depth)
    .fetch_all(&mut *conn)
    .await?;
    let mut conditions = String::new();
    let mut emptied: HashMap<&str, String> = HashMap::new();
    for key in schema.keys.iter().filter(|key| key.child == table) {
        let (column, parent, parent_column) = (quoted(&key.column), &key.parent, quoted(&key.parent_column));
        let there = format!("EXISTS (SELECT 1 FROM {parent} x WHERE x.{parent_column} = r.{column})");
        if key.on_delete == "n" {
            // Linked once everything is back.
            emptied.insert(&key.column, format!("CASE WHEN {there} THEN r.{column} END"));
        } else {
            conditions.push_str(&format!(" AND (r.{column} IS NULL OR {there})"));
        }
    }
    let values: Vec<String> = columns
        .iter()
        .map(|(column, needs_json)| match emptied.get(column.as_str()) {
            Some(value) => value.clone(),
            // A row as JSON has one null for both: a column that must have a value held JSON's.
            None if *needs_json => format!("COALESCE(r.{}, 'null')", quoted(column)),
            None => format!("r.{}", quoted(column)),
        })
        .collect();
    let names: Vec<String> = columns.iter().map(|(column, _)| quoted(column)).collect();
    let sql = format!(
        "INSERT INTO {table} ({}) OVERRIDING SYSTEM VALUE
         SELECT {} FROM content_takedown_rows k, LATERAL jsonb_populate_record(NULL::{table}, k.data) r
         WHERE k.action_id = $1 AND k.domain = $2 AND k.table_name = $3 AND k.depth = $4 AND NOT k.is_link{conditions}
         ORDER BY k.id
         ON CONFLICT DO NOTHING",
        names.join(", "),
        values.join(", "),
    );
    // Rows of one depth may hang on each other (the replies to a comment that
    // hung on the content with it): each turn puts back what now has its parent.
    let nested = schema.keys.iter().any(|key| key.child == table && key.parent == table && key.on_delete != "n");
    let mut back = 0;
    loop {
        let added = sqlx::query(AssertSqlSafe(sql.clone()))
            .bind(action_id)
            .bind(domain)
            .bind(table)
            .bind(depth)
            .execute(&mut *conn)
            .await?
            .rows_affected();
        back += added;
        if added == 0 || !nested {
            break;
        }
    }
    // References among the rows themselves, which were not all there yet.
    for key in schema.keys.iter().filter(|key| key.child == table && key.on_delete == "n" && key.parent == table) {
        point_again(&mut *conn, schema, key, action_id, domain, false).await?;
    }
    Ok(back)
}

/// Has the rows that lost a reference to something that is back refer to it again.
async fn relink(conn: &mut PgConnection, schema: &Schema, action_id: Uuid, domain: &str, table: &str) -> AppResult<()> {
    for key in schema.keys.iter().filter(|key| key.child == table && key.on_delete == "n") {
        point_again(&mut *conn, schema, key, action_id, domain, true).await?;
    }
    Ok(())
}

async fn point_again(
    conn: &mut PgConnection,
    schema: &Schema,
    key: &ForeignKey,
    action_id: Uuid,
    domain: &str,
    is_link: bool,
) -> AppResult<()> {
    let ForeignKey { child, column, parent, parent_column, .. } = key;
    let same: Vec<String> =
        schema.primary(child)?.iter().map(|column| format!("t.{0} = r.{0}", quoted(column))).collect();
    let sql = format!(
        "UPDATE {child} t SET {column} = r.{column}
         FROM content_takedown_rows k, LATERAL jsonb_populate_record(NULL::{child}, k.data) r
         WHERE k.action_id = $1 AND k.domain = $2 AND k.table_name = $3 AND k.is_link = $4 AND k.data ? $5
           AND {} AND t.{column} IS NULL AND r.{column} IS NOT NULL
           AND EXISTS (SELECT 1 FROM {parent} x WHERE x.{} = r.{column})",
        same.join(" AND "),
        quoted(parent_column),
        column = quoted(column),
    );
    sqlx::query(AssertSqlSafe(sql))
        .bind(action_id)
        .bind(domain)
        .bind(child)
        .bind(is_link)
        .bind(column)
        .execute(conn)
        .await?;
    Ok(())
}

/// Forgets what was kept: nobody can reverse the takedown any more, and what it
/// removed is gone for good, whatever else had taken it down as well. Returns
/// every takedown and part that ends with it; nothing when it was reversed or
/// forgotten before.
pub async fn forget(conn: &mut PgConnection, action_id: Uuid) -> AppResult<Vec<Restored>> {
    one_at_a_time(&mut *conn).await?;
    let gone: Vec<(Uuid, i32, Uuid, bool)> = sqlx::query_as(
        "WITH over AS (
             SELECT * FROM content_takedowns WHERE (action_id = $1 OR part_of = $1) AND restored_at IS NULL
         ), same AS (
             SELECT o.action_id FROM content_takedowns o JOIN over t USING (subject_type, subject_id)
             WHERE o.restored_at IS NULL AND o.version IS NOT DISTINCT FROM t.version
         )
         DELETE FROM content_takedowns
         WHERE restored_at IS NULL AND (action_id IN (SELECT action_id FROM same) OR part_of IN (SELECT action_id FROM same))
         RETURNING action_id, subject_type, subject_id, part_of IS NOT NULL",
    )
    .bind(action_id)
    .fetch_all(conn)
    .await?;
    Ok(gone
        .into_iter()
        .map(|(action_id, subject_type, subject_id, part)| Restored {
            action_id,
            subject_type,
            subject_id,
            with: Vec::new(),
            part,
        })
        .collect())
}

/// Something ended that a takedown may keep a copy of (a person deleted their
/// location history, or blocked somebody): the statement that deletes the copies of rows of
/// `table` for which `condition` holds. It names the row `r`, its entry among
/// the copies `k` and its binds from `$1`.
pub fn forget_copies(
    table: &'static str,
    condition: &'static str,
) -> sqlx::query::Query<'static, sqlx::Postgres, sqlx::postgres::PgArguments> {
    sqlx::query(AssertSqlSafe(format!(
        "DELETE FROM content_takedown_rows k WHERE k.table_name = '{table}' AND NOT k.is_link
           AND EXISTS (SELECT 1 FROM jsonb_populate_record(NULL::{table}, k.data) r WHERE {condition})"
    )))
}

/// Forgets takedowns reversed more than `days` ago: every domain has long put
/// its rows back.
pub async fn forget_restored<'e, E: sqlx::PgExecutor<'e>>(executor: E, days: i32) -> AppResult<u64> {
    Ok(sqlx::query("DELETE FROM content_takedowns WHERE restored_at < now() - make_interval(days => $1)")
        .bind(days)
        .execute(executor)
        .await?
        .rows_affected())
}

/// An account was erased: what was kept of its content goes, and so does every
/// row of it among what was kept of other people's (its likes and comments).
/// Returns the takedowns that went.
pub async fn erase_user(conn: &mut PgConnection, user_id: Uuid) -> AppResult<Vec<Restored>> {
    one_at_a_time(&mut *conn).await?;
    // Their own, also as a part of what somebody else's takedown took, and what went with theirs.
    let gone: Vec<(Uuid, i32, Uuid, bool)> = sqlx::query_as(
        "DELETE FROM content_takedowns
         WHERE owner_id = $1 OR part_of IN (SELECT action_id FROM content_takedowns WHERE owner_id = $1)
         RETURNING action_id, subject_type, subject_id, part_of IS NOT NULL",
    )
    .bind(user_id)
    .fetch_all(&mut *conn)
    .await?;
    let named = format!("%{user_id}%");
    sqlx::query(
        "DELETE FROM content_takedown_rows
         WHERE data::text LIKE $2 AND EXISTS (SELECT 1 FROM jsonb_each_text(data) AS f(name, value) WHERE f.value = $1)",
    )
    .bind(user_id.to_string())
    .bind(&named)
    .execute(&mut *conn)
    .await?;
    // Named in a list (who a post mentions): only the name goes.
    sqlx::query(
        "UPDATE content_takedown_rows
         SET data = (SELECT jsonb_object_agg(f.name, CASE WHEN jsonb_typeof(f.value) = 'array' THEN f.value - $1 ELSE f.value END)
                     FROM jsonb_each(data) AS f(name, value))
         WHERE data::text LIKE $2",
    )
    .bind(user_id.to_string())
    .bind(&named)
    .execute(&mut *conn)
    .await?;
    Ok(gone
        .into_iter()
        .map(|(action_id, subject_type, subject_id, part)| Restored {
            action_id,
            subject_type,
            subject_id,
            with: Vec::new(),
            part,
        })
        .collect())
}
