//! How many public shorts are behind something, as one viewer sees it: the uses
//! of a sound, the remixes of a short.
//!
//! A count never disagrees with the list behind it: it leaves out the shorts of
//! who is in a block with the viewer, and those for adults only if they may not
//! see such, but for their own. How many there are and how many of them are
//! marked is stored and moved by [`crate::listing`]; beyond that only the
//! shorts of the blocked and the viewer's own are read ([`otherwise`]), never
//! all those behind the count, since every feed shows it for every short.
//! (Hashtags count views as well: [`crate::hashtags`].)
use std::collections::HashMap;

use sqlx::PgConnection;
use tokuly_core::{adults_only::Following, prelude::*};

use crate::{access::Viewer, hashtags};

/// What a count is of.
#[derive(Debug, Clone, Copy)]
pub(crate) enum Behind {
    Sound,
    Original,
}

impl Behind {
    /// The column of a short that names it.
    fn column(self) -> &'static str {
        match self {
            Self::Sound => "sound_id",
            Self::Original => "remix_of_id",
        }
    }
}

/// Of the public shorts behind each of `ids`, how many fewer there are for
/// `viewer` than for everybody of their age. Below zero where their own,
/// marked before they are of age, are there for them alone.
pub(crate) async fn otherwise(
    core: &Core,
    viewer: &Viewer,
    behind: Behind,
    ids: &[Uuid],
) -> AppResult<HashMap<Uuid, i64>> {
    let owners: Vec<Uuid> = viewer.blocked.iter().copied().chain(viewer.user_id.filter(|_| !viewer.adult)).collect();
    if owners.is_empty() || ids.is_empty() {
        return Ok(HashMap::new());
    }
    let column = behind.column();
    let sql = format!(
        "SELECT s.{column}, sum(CASE WHEN s.owner_id IS DISTINCT FROM $1 THEN 1 ELSE -1 END)::bigint FROM shorts s
         WHERE s.owner_id = ANY($3) AND s.listed AND s.{column} = ANY($4)
           AND CASE WHEN s.owner_id IS DISTINCT FROM $1 THEN $2 OR NOT s.adults_only ELSE s.adults_only AND NOT $2 END
         GROUP BY s.{column}"
    );
    let rows: Vec<(Uuid, i64)> = sqlx::query_as(sqlx::AssertSqlSafe(sql))
        .bind(viewer.user_id)
        .bind(viewer.adult)
        .bind(owners)
        .bind(ids)
        .fetch_all(&core.db)
        .await?;
    Ok(rows.into_iter().collect())
}

/// The count `viewer` sees of `all`, of which `adults_only` are marked.
/// `otherwise`: what [`otherwise`] says of it.
pub(crate) fn seen(viewer: &Viewer, all: i64, adults_only: i64, otherwise: i64) -> i64 {
    (all - if viewer.adult { 0 } else { adults_only } - otherwise).max(0)
}

/// A short was marked as for adults only, or its mark taken off
/// ([`tokuly_core::adults_only::Marks::follow`]): what it is counted in counts
/// one more or one less marked.
pub(crate) fn follow_mark(conn: &mut PgConnection, short_id: Uuid, adults_only: bool) -> Following<'_> {
    Box::pin(async move {
        let by: i64 = if adults_only { 1 } else { -1 };
        // In the order in which `listing` moves the counts.
        for sql in [
            "UPDATE short_sounds d SET adults_only_count = GREATEST(d.adults_only_count + $2, 0)
             FROM shorts s WHERE s.id = $1 AND s.listed AND d.id = s.sound_id",
            "UPDATE shorts o SET adults_only_remix_count = GREATEST(o.adults_only_remix_count + $2, 0)
             FROM shorts s WHERE s.id = $1 AND s.listed AND o.id = s.remix_of_id",
        ] {
            sqlx::query(sql).bind(short_id).bind(by).execute(&mut *conn).await?;
        }
        hashtags::follow_mark(conn, short_id, adults_only).await
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn a_count_leaves_out_what_the_viewer_may_not_see() {
        let minor = Viewer::default();
        let adult = Viewer { adult: true, ..Viewer::default() };
        assert_eq!((seen(&minor, 10, 4, 0), seen(&adult, 10, 4, 0)), (6, 10));
        assert_eq!((seen(&minor, 10, 4, 2), seen(&adult, 10, 4, 3)), (4, 7));
        assert_eq!(seen(&minor, 10, 4, -1), 7, "their own marked short is there for them");
        assert_eq!(seen(&minor, 1, 1, 1), 0);
    }
}
