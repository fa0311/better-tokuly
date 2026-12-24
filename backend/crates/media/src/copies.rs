//! Bringing the copies of an upload's addresses up to date after it got new
//! ones (`crate::assets`, "Narrowed assets"). Which columns have some, their
//! domains say (`tokuly_core::copies`).
use tokuly_core::{
    copies::{Copied, Rows},
    prelude::*,
};

use sqlx::{Executor as _, SqlSafeStr as _};

use crate::shown::{prefixes, shown_by};

/// The row whose ID the holder names.
const HELD_AS: &str = "id = $1::uuid";

/// Has every copy say the addresses at the place where the asset is, which this
/// returns. Safe to repeat.
///
/// Each row is a statement of its own on no transaction: the rows of a domain
/// are locked before the asset where it shows something, and never the other way round.
pub(crate) async fn follow(core: &Core, asset_id: Uuid) -> AppResult<String> {
    let place: String = sqlx::query_scalar("SELECT place FROM media_assets WHERE id = $1")
        .bind(asset_id)
        .fetch_optional(&core.db)
        .await?
        .unwrap_or_default();
    if place.is_empty() {
        return Ok(place);
    }
    // Also those that a takedown took it from: they come back.
    let holders: Vec<String> = sqlx::query_scalar(
        "SELECT holder FROM media_asset_holders WHERE asset_id = $1
         UNION SELECT holder FROM media_takedown_holders WHERE asset_id = $1",
    )
    .bind(asset_id)
    .fetch_all(&core.db)
    .await?;
    let copied = core.copies.all();
    for holder in &holders {
        for copied in &copied {
            let Some((condition, key, kind)) = rows_of(copied, holder) else { continue };
            sqlx::query(sqlx::AssertSqlSafe(statement(copied, condition)))
                .bind(key)
                .bind(asset_id)
                .bind(kind)
                .execute(&core.db)
                .await?;
        }
    }
    Ok(place)
}

/// The condition on the rows of `copied` that `holder` stands for, and what it asks for: `$1` and `$3`.
fn rows_of(copied: &Copied, holder: &str) -> Option<(&'static str, String, i32)> {
    match copied.rows {
        Rows::HeldAs(prefix) => {
            let id: Uuid = holder.strip_prefix(prefix)?.parse().ok()?;
            Some((HELD_AS, id.to_string(), 0))
        }
        Rows::HeldAsPart { prefix, condition } => Some((condition, holder.strip_prefix(prefix)?.to_owned(), 0)),
        Rows::About { condition } => {
            let (kind, id) = shown_by(holder)?;
            Some((condition, id.to_string(), kind as i32))
        }
    }
}

/// The place is read by the statement that writes it: of two at once, none writes one that is over.
fn statement(copied: &Copied, condition: &str) -> String {
    let columns = copied.json.iter().map(|column| (column, "::jsonb"));
    let columns: Vec<_> = columns.chain(copied.text.iter().map(|column| (column, ""))).collect();
    let now = |column: &str| format!("media_at_place({column}::text, $2, (SELECT place FROM asset))");
    let set: Vec<String> = columns.iter().map(|(column, kind)| format!("{column} = {}{kind}", now(column))).collect();
    let stale: Vec<String> = columns.iter().map(|(column, _)| format!("{} <> {column}::text", now(column))).collect();
    format!(
        "WITH asset AS (SELECT place FROM media_assets WHERE id = $2 AND $3::int IS NOT NULL)
         UPDATE {} SET {} WHERE ({condition}) AND ({})",
        copied.table,
        set.join(", "),
        stale.join(" OR "),
    )
}

/// What is wrong with the columns that the domains registered: a statement the database does not take,
/// and content that shows uploads without a line about what it copies of them.
pub(crate) async fn mistakes(core: &Core) -> AppResult<Vec<String>> {
    let copied = core.copies.all();
    let mut wrong = Vec::new();
    for one in &copied {
        let condition = match one.rows {
            Rows::HeldAs(_) => HELD_AS,
            Rows::HeldAsPart { condition, .. } | Rows::About { condition } => condition,
        };
        if let Err(e) = core.db.prepare(sqlx::AssertSqlSafe(statement(one, condition)).into_sql_str()).await {
            wrong.push(format!("{one:?}: {e}"));
        }
    }
    let covered = |prefix: &str| {
        copied.iter().any(|one| match one.rows {
            Rows::HeldAs(p) | Rows::HeldAsPart { prefix: p, .. } => p == prefix,
            Rows::About { .. } => false,
        })
    };
    // A replaced file of a video is shown to nobody any more.
    wrong.extend(prefixes().filter(|p| *p != "video:retired:" && !covered(p)).map(|p| format!("{p} has no columns")));
    Ok(wrong)
}

#[cfg(test)]
mod tests {
    use tokuly_proto::common::SubjectType;

    use super::*;

    #[test]
    fn a_holder_names_the_rows_with_its_copies() {
        let id = Uuid::now_v7();
        let notes = Copied::json("notes", "notes:note:", &["attachments"]);
        assert_eq!(rows_of(&notes, &format!("notes:note:{id}")), Some(("id = $1::uuid", id.to_string(), 0)));
        assert_eq!(rows_of(&notes, "notes:note:import:1"), None, "not an ID");
        assert_eq!(rows_of(&notes, &format!("notes:story:{id}")), None);
        let told = Copied { rows: Rows::About { condition: "of($1, $3)" }, ..notes };
        let note = Some(("of($1, $3)", id.to_string(), SubjectType::SUBJECT_TYPE_NOTE as i32));
        assert_eq!(rows_of(&told, &format!("notes:note:{id}")), note);
        assert_eq!(rows_of(&told, &format!("notes:draft:{id}")), None, "no content of its own");
    }
}
