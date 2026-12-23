//! The gate every upload passes on its way to people who did not choose to
//! see it: the one place where the classifier's score of an upload counts
//! (docs/domains/media.md, "Screening").
//!
//! The score is known soon after the upload; who will see it only once
//! something uses it. So a domain says who that is ([`Audience`]) before it
//! opens the transaction that stores the reference, and gets back what
//! [`attach`](crate::assets::attach) and
//! [`set_shown`](crate::assets::set_shown) take ([`Shown`]):
//!
//! ```text
//! let shown = assets::admit(core, &[asset_id], Audience::OPEN).await?;   // new uploads
//! let shown = assets::admit_held_by(core, &holder, &[], audience).await?;  // what a holder has, for a new audience
//! let mut tx = core.db.begin().await?;
//! assets::attach(&mut *tx, asset_id, &holder, shown).await?;
//! ```
//!
//! It is a step of its own, not a part of `attach`, because of what a refusal
//! does: the upload is withheld and a case opens, which has to outlive the
//! transaction of the caller, who rolls back. Nothing is recorded for chosen
//! people, and nothing about an upload that nobody tried to open.
//!
//! `attach` and `set_shown` look once more under their lock and refuse what
//! would not have been admitted, so nothing gets past the gate when an
//! audience or a score changes in between ([`Shown::as_admitted`]).
use sqlx::PgConnection;
use tokuly_core::prelude::*;
use tokuly_proto::common::Visibility;

use crate::screening;

/// Who something that uses uploads is for.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Audience {
    pub(crate) open: bool,
    pub(crate) unnamed: bool,
}

impl Audience {
    /// People who did not choose to see this person's content: whatever
    /// anyone may find, follow or join (a public note, a profile picture, a
    /// community post, a followers' post).
    pub const OPEN: Self = Self { open: true, unnamed: false };
    /// People the uploader chose (a chat, friends, a circle), or nobody yet
    /// (a draft).
    pub const CHOSEN: Self = Self { open: false, unnamed: false };

    /// The audience of content with this `tokuly.common.v1.Visibility`. One
    /// this build does not know counts as open.
    pub fn with_visibility(visibility: i32) -> Self {
        let chosen = [
            Visibility::VISIBILITY_FRIENDS,
            Visibility::VISIBILITY_PRIVATE,
            Visibility::VISIBILITY_CLOSE_FRIENDS,
            Visibility::VISIBILITY_CIRCLE,
        ];
        if chosen.iter().any(|v| *v as i32 == visibility) { Self::CHOSEN } else { Self::OPEN }
    }

    /// Without the uploader's name, which a case then hides as well.
    pub fn unnamed_if(self, unnamed: bool) -> Self {
        Self { unnamed, ..self }
    }
}

/// Who a holder shows an asset to. For chosen people anyone may say so
/// ([`Shown::CHOSEN`]); for everybody else it comes from the gate.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Shown(Audience);

impl Shown {
    /// To people the uploader chose, or to nobody yet: nothing to pass.
    pub const CHOSEN: Self = Self(Audience::CHOSEN);

    /// [`Shown::CHOSEN`], without the uploader's name where `unnamed`.
    pub fn chosen_unnamed_if(unnamed: bool) -> Self {
        Self(Audience::CHOSEN.unnamed_if(unnamed))
    }

    /// The audience as it is under the caller's lock, after the gate was
    /// passed for the one read before; where the gate was passed behind a trait
    /// that cannot hand its answer on; or where the audience is a fact already
    /// and what the gate stopped is withheld by now. Not a way around the gate:
    /// `attach` refuses here too what it would have refused, only without the
    /// case, which opens at the next try.
    pub fn as_admitted(audience: Audience) -> Self {
        Self(audience)
    }

    pub(crate) fn audience(self) -> Audience {
        self.0
    }
}

/// The refusal of an upload whose check is not over: the same whether it waits
/// or is withheld, and whatever was found.
pub(crate) fn being_checked() -> AppError {
    AppError::precondition("ASSET_BEING_CHECKED", "the upload is being checked and cannot be used yet")
}

/// Whether these uploads may be shown to `audience`: call it last before the
/// transaction that attaches them. Fails with `ASSET_BEING_CHECKED` for open
/// content when one of them was not screened yet, or scored above the hold
/// threshold; the latter is withheld and a case from then on. What is
/// withheld already, or does not exist, is for `attach` to refuse.
pub async fn admit(core: &Core, asset_ids: &[Uuid], audience: Audience) -> AppResult<Shown> {
    if !audience.open || asset_ids.is_empty() {
        return Ok(Shown(audience));
    }
    let stopped: Vec<(Uuid, bool)> = sqlx::query_as(
        "SELECT a.id, s.asset_id IS NOT NULL AND a.screening_since IS NULL
         FROM media_assets a LEFT JOIN media_screenings s ON s.asset_id = a.id AND s.verdict = 2 AND NOT s.matched
              AND s.case_opened_at IS NULL AND s.decided_at IS NULL
         WHERE a.id = ANY($1) AND a.deleted_at IS NULL AND a.held_at IS NULL
           AND ((a.status IN (3, 5) AND a.screening_since IS NOT NULL) OR s.asset_id IS NOT NULL)
         ORDER BY a.id",
    )
    .bind(asset_ids)
    .fetch_all(&core.db)
    .await?;
    if stopped.is_empty() {
        return Ok(Shown(audience));
    }
    for (asset_id, _) in stopped.into_iter().filter(|(_, scored)| *scored) {
        screening::withhold(core, asset_id, audience).await?;
    }
    Err(being_checked())
}

/// [`admit`] for everything `holder` holds, before what it is becomes
/// visible to `audience`; but for `leaving`, which the same change takes away
/// (then [`set_shown`](crate::assets::set_shown) comes after the detach).
pub async fn admit_held_by(core: &Core, holder: &str, leaving: &[Uuid], audience: Audience) -> AppResult<Shown> {
    if !audience.open {
        return Ok(Shown(audience));
    }
    let held: Vec<Uuid> = sqlx::query_scalar(
        "SELECT asset_id FROM media_asset_holders WHERE holder = $1 AND open IS DISTINCT FROM true AND asset_id <> ALL($2)",
    )
    .bind(holder)
    .bind(leaving)
    .fetch_all(&core.db)
    .await?;
    admit(core, &held, audience).await
}

/// The second look, on assets the caller has locked: whether the score of one
/// of them forbids open content and nobody was asked about it yet.
pub(crate) async fn score_forbids(conn: &mut PgConnection, asset_ids: &[Uuid]) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (
             SELECT 1 FROM media_screenings s JOIN media_assets a ON a.id = s.asset_id
             WHERE s.asset_id = ANY($1) AND a.held_at IS NULL AND s.verdict = 2 AND NOT s.matched
               AND s.case_opened_at IS NULL AND s.decided_at IS NULL)",
    )
    .bind(asset_ids)
    .fetch_one(conn)
    .await?)
}
