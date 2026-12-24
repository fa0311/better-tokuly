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
#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub struct Restored {
    /// The takedown (`moderation_actions.id`).
    pub action_id: Uuid,
    /// `tokuly.common.v1.SubjectType`.
    pub subject_type: i32,
    pub subject_id: Uuid,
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

/// A foreign key as the catalog knows it, single columns only: the tables here
/// have no other.
#[derive(Debug, Clone, sqlx::FromRow)]
struct ForeignKey {
    child: String,
    column: String,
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
            "SELECT c.conrelid::regclass::text AS child, a.attname::text AS column, c.confrelid::regclass::text AS parent,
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

/// Copies what the takedown `action_id` is about to delete, on the transaction
/// that decides it and before any domain hears of it. Returns the holders of
/// the uploads that go with it, for media to keep; `None` when content of this
/// type cannot come back or it was gone already, and then nothing is kept.
pub async fn keep(
    takedowns: &Takedowns,
    conn: &mut PgConnection,
    action_id: Uuid,
    subject: (i32, Uuid),
    owner_id: Option<Uuid>,
) -> AppResult<Option<Vec<String>>> {
    if !takedowns.can_restore(subject.0) {
        return Ok(None);
    }
    sqlx::query(
        "INSERT INTO content_takedowns (action_id, subject_type, subject_id, owner_id) VALUES ($1, $2, $3, $4)",
    )
    .bind(action_id)
    .bind(subject.0)
    .bind(subject.1)
    .bind(owner_id)
    .execute(&mut *conn)
    .await?;
    let schema = Schema::load(&mut *conn).await?;
    let tables = takedowns.tables();
    let mut subjects = vec![(subject.0, vec![subject.1])];
    let mut depth = 0;
    while let Some((kind, ids)) = subjects.pop() {
        for kept in &tables {
            let condition = match kept.belongs {
                Belongs::Is(is) if is as i32 == kind => "id = ANY($4) AND $5::int IS NOT NULL",
                Belongs::Is(_) => continue,
                Belongs::HangsOnAny => "subject_id = ANY($4) AND subject_type = $5",
            };
            for (table, column) in kept.needs {
                let sql = format!(
                    "{} WHERE t.id IN (SELECT r.{} FROM (SELECT * FROM {} WHERE {condition}) r) ON CONFLICT DO NOTHING",
                    copy_from(&schema, table),
                    quoted(column),
                    kept.table,
                );
                insert(&mut *conn, &sql, action_id, kept.domain, depth, &ids, kind).await?;
            }
            depth += 1;
            let sql = format!("{} WHERE t.{condition} ON CONFLICT DO NOTHING", copy_from(&schema, kept.table));
            if insert(&mut *conn, &sql, action_id, kept.domain, depth, &ids, kind).await? == 0 {
                continue;
            }
            if kept.marked {
                continue;
            }
            depth = descend(&mut *conn, &schema, action_id, kept, depth).await?;
        }
        // Subjects found on the way, once each: those whose own turn has not come.
        for kept in &tables {
            let Some(is) = kept.rows_are else { continue };
            let found: Vec<Uuid> = sqlx::query_scalar(
                "UPDATE content_takedown_rows SET visited = true
                 WHERE action_id = $1 AND table_name = $2 AND NOT is_link AND NOT visited
                 RETURNING (data ->> 'id')::uuid",
            )
            .bind(action_id)
            .bind(kept.table)
            .fetch_all(&mut *conn)
            .await?;
            let found: Vec<Uuid> = found.into_iter().filter(|id| *id != subject.1).collect();
            if !found.is_empty() {
                subjects.push((is as i32, found));
            }
        }
    }
    // Gone before the takedown reached it: there is nothing to put back.
    if !takedowns.0.read().kept_by_domain.contains(&subject.0) {
        let found: bool = sqlx::query_scalar(
            "SELECT EXISTS (SELECT 1 FROM content_takedown_rows WHERE action_id = $1 AND NOT is_link)",
        )
        .bind(action_id)
        .fetch_one(&mut *conn)
        .await?;
        if !found {
            sqlx::query("DELETE FROM content_takedowns WHERE action_id = $1")
                .bind(action_id)
                .execute(&mut *conn)
                .await?;
            return Ok(None);
        }
    }
    let mut holders = Vec::new();
    for kept in tables.iter().filter(|kept| !kept.holders.is_empty()) {
        let ids: Vec<String> = sqlx::query_scalar(
            "SELECT data ->> 'id' FROM content_takedown_rows WHERE action_id = $1 AND table_name = $2 AND NOT is_link ORDER BY id",
        )
        .bind(action_id)
        .bind(kept.table)
        .fetch_all(&mut *conn)
        .await?;
        for prefix in kept.holders {
            holders.extend(ids.iter().map(|id| format!("{prefix}{id}")));
        }
    }
    Ok(Some(holders))
}

/// `INSERT … SELECT` of whole rows of `table` (aliased `t`), up to the condition.
fn copy_from(schema: &Schema, table: &str) -> String {
    format!(
        "INSERT INTO content_takedown_rows (action_id, domain, depth, table_name, row_key, is_link, data)
         SELECT $1, $2, $3, '{table}', {}, false, to_jsonb(t) FROM {table} t",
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
            let refers = format!(
                "t.{column} IN (SELECT (jsonb_populate_record(NULL::{parent}, p.data)).{parent_column}
                                FROM content_takedown_rows p
                                WHERE p.action_id = $1 AND p.table_name = '{parent}' AND p.depth = $3 - 1 AND NOT p.is_link)",
                parent = key.parent,
                parent_column = quoted(&key.parent_column),
            );
            let sql = match key.on_delete.as_str() {
                "c" => format!("{} WHERE {refers} ON CONFLICT DO NOTHING", copy_from(schema, child)),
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

/// Marks the takedown as reversed, on the transaction that decides it. `false`
/// when nothing was kept (any more), and then nothing comes back.
pub async fn reverse(conn: &mut PgConnection, action_id: Uuid) -> AppResult<bool> {
    let reversed: Option<Uuid> = sqlx::query_scalar(
        "UPDATE content_takedowns SET restored_at = now() WHERE action_id = $1 AND restored_at IS NULL RETURNING action_id",
    )
    .bind(action_id)
    .fetch_optional(conn)
    .await?;
    Ok(reversed.is_some())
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

/// Puts back the rows of `domain` that a reversed takedown deleted, on the
/// transaction the domain handles [`RESTORED_TOPIC`] in. Returns how many came
/// back: 0 when the event was handled before, or everything it was about is
/// gone (an erased account). `with` overrides columns of a table's rows.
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
    let groups: Vec<(String, i32, bool)> = sqlx::query_as(
        "SELECT table_name, depth, is_link FROM content_takedown_rows WHERE action_id = $1 AND domain = $2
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
    let mut back = 0;
    for (table, depth, is_link) in groups {
        if is_link {
            relink(&mut *conn, &schema, action_id, domain, &table).await?;
        } else {
            back += put_back_rows(&mut *conn, &schema, action_id, domain, &table, depth).await?;
        }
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

/// Forgets what was kept: nobody can reverse the takedown any more. Returns
/// what it was about, or `None` when it was reversed or forgotten before.
pub async fn forget(conn: &mut PgConnection, action_id: Uuid) -> AppResult<Option<Restored>> {
    let gone: Option<(i32, Uuid)> = sqlx::query_as(
        "DELETE FROM content_takedowns WHERE action_id = $1 AND restored_at IS NULL RETURNING subject_type, subject_id",
    )
    .bind(action_id)
    .fetch_optional(conn)
    .await?;
    Ok(gone.map(|(subject_type, subject_id)| Restored { action_id, subject_type, subject_id }))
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
    let gone: Vec<(Uuid, i32, Uuid)> = sqlx::query_as(
        "DELETE FROM content_takedowns WHERE owner_id = $1 RETURNING action_id, subject_type, subject_id",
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
        .map(|(action_id, subject_type, subject_id)| Restored { action_id, subject_type, subject_id })
        .collect())
}
