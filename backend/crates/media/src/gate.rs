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
//! does: a case opens about the attempt, which has to outlive the transaction
//! of the caller, who rolls back. An upload that nothing uses is withheld with
//! it; one that chosen people see stays with them, and only opening it is
//! refused until the case is decided ("in private content a score alone hides
//! nothing"). Nothing is recorded for chosen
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
            Visibility::VISIBILITY_CHOSEN,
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
    /// passed for the one read before; or where the gate was passed behind a
    /// trait that cannot hand its answer on. Not a way around the gate:
    /// `attach` refuses here too what it would have refused, only without the
    /// case, which opens at the next try.
    pub const fn as_admitted(audience: Audience) -> Self {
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

/// SQL condition on `s` (`media_screenings`): its score forbids showing the
/// upload to everyone. A moderator who let it go settles that, and so does
/// being open somewhere already: what is open is withheld by `settle` or
/// stays, and saving it again changes nothing.
macro_rules! score_forbids {
    () => {
        "s.verdict = 2 AND NOT s.matched AND s.decided_at IS NULL \
         AND NOT EXISTS (SELECT 1 FROM media_asset_holders o \
                         WHERE o.asset_id = s.asset_id AND o.open AND o.taken_down_by IS NULL)"
    };
}
pub(crate) use score_forbids;

/// What the gate does with an upload whose score forbids open content.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub(crate) enum Stop {
    /// The request is refused. People the uploader chose see it already: they
    /// keep it. One that nobody uses is withheld.
    Refuse,
    /// Its audience is everyone by now, so it is withheld from all of them.
    Withhold,
}

/// Whether these uploads may be shown to `audience`: call it last before the
/// transaction that attaches them. Fails with `ASSET_BEING_CHECKED` for open
/// content when one of them was not screened yet, or scored above the hold
/// threshold; the latter is a case from then on, and withheld unless something
/// uses it already. What is withheld already, or does not exist, is for
/// `attach` to refuse.
pub async fn admit(core: &Core, asset_ids: &[Uuid], audience: Audience) -> AppResult<Shown> {
    pass(core, asset_ids, audience, Stop::Refuse).await
}

/// [`admit`] for everything `holder` holds, before what it is becomes
/// visible to `audience`; but for `leaving`, which the same change takes away
/// (then [`set_shown`](crate::assets::set_shown) comes after the detach).
pub async fn admit_held_by(core: &Core, holder: &str, leaving: &[Uuid], audience: Audience) -> AppResult<Shown> {
    if !audience.open {
        return Ok(Shown(audience));
    }
    pass(core, &not_open_of(core, holder, leaving).await?, audience, Stop::Refuse).await
}

/// [`admit_held_by`] for a holder that is visible to whoever sees something
/// else (a clip follows its stream), once that has changed: there is nobody to
/// refuse, so what may not be shown to everyone is withheld, also from the
/// people who saw it before.
pub async fn admit_opened(core: &Core, holder: &str, audience: Audience) -> AppResult<Shown> {
    if !audience.open {
        return Ok(Shown(audience));
    }
    pass(core, &not_open_of(core, holder, &[]).await?, audience, Stop::Withhold).await
}

async fn not_open_of(core: &Core, holder: &str, leaving: &[Uuid]) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT asset_id FROM media_asset_holders WHERE holder = $1 AND open IS DISTINCT FROM true AND asset_id <> ALL($2)",
    )
    .bind(holder)
    .bind(leaving)
    .fetch_all(&core.db)
    .await?)
}

async fn pass(core: &Core, asset_ids: &[Uuid], audience: Audience, stop: Stop) -> AppResult<Shown> {
    if !audience.open || asset_ids.is_empty() {
        return Ok(Shown(audience));
    }
    let stopped: Vec<(Uuid, bool)> = sqlx::query_as(concat!(
        "SELECT a.id, s.asset_id IS NOT NULL AND a.screening_since IS NULL
         FROM media_assets a LEFT JOIN media_screenings s ON s.asset_id = a.id AND ",
        score_forbids!(),
        " WHERE a.id = ANY($1) AND a.deleted_at IS NULL AND a.held_at IS NULL
           AND ((a.status IN (3, 5) AND a.screening_since IS NOT NULL) OR s.asset_id IS NOT NULL)
         ORDER BY a.id",
    ))
    .bind(asset_ids)
    .fetch_all(&core.db)
    .await?;
    let mut refused = false;
    for (asset_id, scored) in stopped {
        if scored {
            // On the heap: it goes on into a case and what a case takes down, the longest way there is from here,
            // and every future that shows a picture would hold all of it for the few that come this far.
            Box::pin(screening::stop(core, asset_id, audience, stop)).await?;
        }
        refused |= !scored || stop == Stop::Refuse;
    }
    if refused { Err(being_checked()) } else { Ok(Shown(audience)) }
}

/// The second look, on assets the caller has locked: whether the score of one
/// of them forbids open content.
pub(crate) async fn forbidden(conn: &mut PgConnection, asset_ids: &[Uuid]) -> AppResult<bool> {
    Ok(sqlx::query_scalar(concat!(
        "SELECT EXISTS (
             SELECT 1 FROM media_screenings s JOIN media_assets a ON a.id = s.asset_id
             WHERE s.asset_id = ANY($1) AND a.held_at IS NULL AND ",
        score_forbids!(),
        ")",
    ))
    .bind(asset_ids)
    .fetch_one(conn)
    .await?)
}
