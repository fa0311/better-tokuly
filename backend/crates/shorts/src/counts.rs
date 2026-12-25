//! How many public shorts are behind something, as one viewer sees it: the uses
//! of a sound, the remixes of a short.
//!
//! A count never disagrees with the list behind it: it leaves out the shorts of
//! who is in a block with the viewer or was locked or suspended a moment ago
//! ([`Apart`]), and those for adults only if they may not
//! see such, but for their own. How many there are and how many of them are
//! marked is stored and moved by [`crate::listing`]; beyond that only the
//! shorts of those accounts and the viewer's own are read ([`Apart::otherwise`]),
//! never all those behind the count, since every feed shows it for every short.
//! (Hashtags count views as well: [`crate::hashtags`].)
use std::collections::HashMap;

use sqlx::PgConnection;
use tokuly_core::{adults_only::Following, prelude::*};
use tokuly_social::sight;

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

/// Whose listed shorts count otherwise for one viewer than for everybody of
/// their age. Read once for all the counts of an answer.
#[derive(Debug)]
pub(crate) struct Apart {
    /// Everybody whose listed shorts may not be there for the viewer, and
    /// `own`.
    pub owners: Vec<Uuid>,
    /// The viewer, where their own marked shorts are there for them alone:
    /// they are not of age.
    pub own: Option<Uuid>,
    /// Whether they may see what is for adults only.
    pub adult: bool,
}

impl Apart {
    /// The lists behind the counts are the same for everybody: a locked
    /// account's shorts leave them for its followers, its friends and itself
    /// as well ([`tokuly_video::access::keep_for_everyone`]). So whoever was
    /// locked a moment ago is asked about as for a visitor.
    pub async fn load(core: &Core, viewer: &Viewer) -> AppResult<Self> {
        let mut owners = sight::maybe_miscounted(core, None).await?;
        let own = viewer.user_id.filter(|id| !viewer.adult && !owners.contains(id));
        owners.extend(viewer.blocked.iter().copied().chain(own));
        Ok(Self { owners, own, adult: viewer.adult })
    }

    /// Of the public shorts behind each of `ids`, how many fewer there are for
    /// the viewer than for everybody of their age. Below zero where their own,
    /// marked before they are of age, are there for them alone.
    pub async fn otherwise(&self, core: &Core, behind: Behind, ids: &[Uuid]) -> AppResult<HashMap<Uuid, i64>> {
        if self.owners.is_empty() || ids.is_empty() {
            return Ok(HashMap::new());
        }
        let column = behind.column();
        let sql = format!(
            "SELECT s.{column}, sum(CASE WHEN s.owner_id IS DISTINCT FROM $1 THEN 1 ELSE -1 END)::bigint FROM shorts s
             WHERE s.owner_id = ANY($3) AND s.listed AND s.{column} = ANY($4)
               AND CASE WHEN s.owner_id IS DISTINCT FROM $1 THEN $2 OR NOT s.adults_only ELSE s.adults_only END
             GROUP BY s.{column}"
        );
        let rows: Vec<(Uuid, i64)> = sqlx::query_as(sqlx::AssertSqlSafe(sql))
            .bind(self.own)
            .bind(self.adult)
            .bind(&self.owners)
            .bind(ids)
            .fetch_all(&core.db)
            .await?;
        Ok(rows.into_iter().collect())
    }
}

/// The count `viewer` sees of `all`, of which `adults_only` are marked.
/// `otherwise`: what [`Apart::otherwise`] says of it.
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
