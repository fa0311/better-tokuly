//! Screening: every stored picture, and frames of every stored video, are
//! looked at before a person has to report them (docs/domains/media.md,
//! "Screening").
//!
//! ```text
//! recipe done ──▶ waits for screening ──job (models role)──▶ record ──▶ settle
//!                                                                        │
//!               nothing ◀───────────────┬────────────────┬───────────────┤
//!                                       ▼                ▼               │
//!                              case, still shown   case and held  ◀── a new holder, a wider
//!                                       └──── a moderator ────┘       audience, or one refused
//! ```
//!
//! - [`job`] reads our own renditions, compares their perceptual hashes with
//!   the operator's list ([`hashes`]) and, without a match, asks the
//!   [`Classifier`].
//! - [`settle`] is the only place that decides whether an asset is held and
//!   whether it is a case. It runs when a screening is recorded, whenever who
//!   sees the asset changes (`crate::holders`), and when somebody tries to show
//!   openly what its score forbids (`crate::gate`, [`stop`]). An upload that nobody meant
//!   for others has no case, whatever its score. Once there is a case, only the
//!   case changes the hold ([`release`], or a takedown).
//! - A held asset is withheld by moving its objects out of the public bucket
//!   ([`placement`]), so that every URL any domain stored stops answering at
//!   once and answers again after a release.
use async_trait::async_trait;
use buffa::Enumeration as _;
use chrono::{DateTime, Utc};
use image::RgbImage;
use sqlx::{PgConnection, Postgres, Transaction};
use tokuly_core::{events, prelude::*, subject::Authorship};
use tokuly_proto::media::{AssetPurpose, AssetStatus};

use crate::{
    assets::{ASSET_COLUMNS, AssetRow, STORED_COLUMNS},
    config::MediaConfig,
    events::{ASSET_FLAGGED, ASSET_HOLD_CHANGED, AssetFlagged, AssetRef, Became, push_update, tell},
    gate::{Audience, Stop, forbidden, score_forbids},
    recipe,
};

pub mod hashes;
pub(crate) mod job;
pub(crate) mod model;
pub(crate) mod placement;

pub use job::{Backfill, ScreenAsset, ScreenBackfill, ScreenJob};

/// The holder that keeps an asset with an open case from being collected or
/// deleted by its owner until the case is decided.
const REVIEW_HOLDER: &str = "media:review";

/// What the holders of moderation cases (`tokuly_admin::evidence`), and of
/// reports on their way to one (`tokuly_engagement`), start with.
const EVIDENCE_HOLDERS: [&str; 2] = ["admin:case:%", "engagement:report:%"];

/// An upload that waits longer than this is not just in the queue (the
/// `ScreeningStalled` alert counts the same).
const STALLED_AFTER_MINUTES: i64 = 10;

/// How sure the classifier is of each category, 0 to 1.
#[derive(Debug, Clone, Copy, Default, PartialEq)]
pub struct Scores {
    pub sexual: f32,
    pub violence: f32,
}

/// Scores pictures. The server's own is an ONNX model; tests bring theirs
/// ([`crate::Media::set_classifier`]).
#[async_trait]
pub trait Classifier: Send + Sync + 'static {
    /// Name and version, stored with every score it gives.
    fn version(&self) -> &str;

    /// One score per picture, in order.
    async fn classify(&self, pictures: Vec<RgbImage>) -> anyhow::Result<Vec<Scores>>;
}

/// What the scores of an asset ask for.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord)]
pub enum Verdict {
    Nothing = 0,
    /// A moderator should look.
    Review = 1,
    /// A moderator should look before anyone else sees it.
    Hold = 2,
}

impl Verdict {
    pub fn of(scores: Scores, cfg: &MediaConfig) -> Self {
        let of = |score: f32, review: f32, hold: f32| {
            if score >= hold {
                Self::Hold
            } else if score >= review {
                Self::Review
            } else {
                Self::Nothing
            }
        };
        of(scores.sexual, cfg.screening_sexual_review, cfg.screening_sexual_hold).max(of(
            scores.violence,
            cfg.screening_violence_review,
            cfg.screening_violence_hold,
        ))
    }
}

/// What one screening found.
#[derive(Debug, Clone, Default)]
pub(crate) struct Finding {
    pub hashes: Vec<[u8; 32]>,
    pub matched: bool,
    /// Without a match: the classifier's version and scores.
    pub classified: Option<(String, Scores)>,
}

/// Whether an asset of this purpose is shown only after it was screened. The
/// others go to people the sender chose, are shown at once, and are withdrawn
/// when they turn out to be held. A purpose whose audience is not known at
/// upload (a note's picture may be public) waits.
pub(crate) fn waits(purpose: AssetPurpose) -> bool {
    use AssetPurpose::*;
    match purpose {
        ASSET_PURPOSE_CHAT_IMAGE
        | ASSET_PURPOSE_CHAT_VIDEO
        | ASSET_PURPOSE_CHAT_FILE
        // Ciphertext: nothing in it can be screened.
        | ASSET_PURPOSE_CHAT_SECRET
        // Nobody is shown it but who looks into the report.
        | ASSET_PURPOSE_REPORT_EVIDENCE
        | ASSET_PURPOSE_STORY
        | ASSET_PURPOSE_DAY_MEMO
        | ASSET_PURPOSE_DROP
        | ASSET_PURPOSE_MOMENT
        | ASSET_PURPOSE_REALMOJI
        | ASSET_PURPOSE_VLOG => false,
        ASSET_PURPOSE_AVATAR
        | ASSET_PURPOSE_AVATAR_VIDEO
        | ASSET_PURPOSE_BANNER
        | ASSET_PURPOSE_NOTE_IMAGE
        | ASSET_PURPOSE_NOTE_VIDEO
        | ASSET_PURPOSE_VIDEO
        | ASSET_PURPOSE_SHORT
        | ASSET_PURPOSE_LIVE_ARCHIVE
        | ASSET_PURPOSE_THUMBNAIL
        | ASSET_PURPOSE_STAMP
        | ASSET_PURPOSE_CUSTOM_EMOJI
        | ASSET_PURPOSE_PLACE_PHOTO
        | ASSET_PURPOSE_COMMENT_IMAGE
        | ASSET_PURPOSE_CHANNEL_ICON
        | ASSET_PURPOSE_CHANNEL_BANNER
        | ASSET_PURPOSE_COMMUNITY_ICON
        | ASSET_PURPOSE_COMMUNITY_BANNER
        | ASSET_PURPOSE_REMOTE
        // Text and data: nothing in them is screened.
        | ASSET_PURPOSE_CHAT_AUDIO
        | ASSET_PURPOSE_SUBTITLE
        | ASSET_PURPOSE_LOCATION_IMPORT
        | ASSET_PURPOSE_UNSPECIFIED => true,
    }
}

#[derive(sqlx::FromRow)]
struct State {
    held: bool,
    shown_unnamed: bool,
    matched: bool,
    verdict: i16,
    owner_id: Option<Uuid>,
    kind: i32,
    purpose: i32,
    model: String,
    sexual: Option<f32>,
    violence: Option<f32>,
}

/// Decides, from what screening found, who sees the asset now and what the gate
/// just `stopped`, whether it is a case and whether it is held, and announces
/// what changed. Does nothing for assets that were not
/// screened, that nothing was found in, and whose case is open or decided.
/// Whatever is held has a case: nothing new may use it
/// ([`crate::assets::attach`]), so nobody would ever decide otherwise.
///
/// | found | shown to | case | held |
/// |---|---|---|---|
/// | a known hash | anyone or no one | yes | yes |
/// | hold | open (also one the gate withholds, [`Stop::Withhold`]) | yes | yes |
/// | hold | no one yet, and opening it was refused | yes | yes |
/// | hold | chosen people, and opening it was refused | yes | no: they keep it |
/// | review | open | yes | no |
/// | review, hold | chosen people only, or no one yet | no | no |
/// | a known hash | the moderation team, with a report ([`recipe::is_evidence`]) | that of the report, told of it | no: nobody else has it |
pub(crate) async fn settle(
    conn: &mut PgConnection,
    asset_id: Uuid,
    stopped: Option<(Audience, Stop)>,
) -> AppResult<()> {
    let state: Option<State> = sqlx::query_as(
        "SELECT a.held_at IS NOT NULL AS held, a.shown_unnamed, s.matched, s.verdict, a.owner_id, a.kind, a.purpose, s.model, s.sexual, s.violence
         FROM media_assets a JOIN media_screenings s ON s.asset_id = a.id
         WHERE a.id = $1 AND a.deleted_at IS NULL AND a.taken_down_by IS NULL
           AND s.case_opened_at IS NULL AND s.decided_at IS NULL
           AND (s.matched OR s.verdict > 0 OR a.held_at IS NOT NULL)
         FOR UPDATE OF a",
    )
    .bind(asset_id)
    .fetch_optional(&mut *conn)
    .await?;
    let Some(state) = state else { return Ok(()) };
    if AssetPurpose::from_i32(state.purpose).is_some_and(recipe::is_evidence) {
        // Whoever handed it in reports it. A case about the upload would be one about them.
        if state.matched {
            flag(&mut *conn, asset_id, &state, Flagged { evidence: true, ..Default::default() }).await?;
        }
        return Ok(());
    }
    // Holds from before screening do not say who they show it to: not open.
    let (used, open): (bool, bool) = sqlx::query_as(
        "SELECT COALESCE(bool_or(NOT keeps), false), COALESCE(bool_or(open), false)
         FROM media_asset_holders WHERE asset_id = $1 AND taken_down_by IS NULL",
    )
    .bind(asset_id)
    .fetch_one(&mut *conn)
    .await?;
    // Also when what showed it without a name is gone.
    let unnamed = state.shown_unnamed || stopped.is_some_and(|(meant, _)| meant.unnamed);
    let withhold = open || stopped.is_some_and(|(_, stop)| stop == Stop::Withhold || !used);
    let hold = state.matched || (state.verdict == Verdict::Hold as i16 && withhold);
    let case = hold || (state.verdict > 0 && (open || stopped.is_some()));
    if hold != state.held {
        set_held(&mut *conn, asset_id, hold).await?;
    }
    if case {
        if unnamed {
            shown_unnamed(&mut *conn, &[asset_id]).await?;
        }
        sqlx::query(
            "WITH kept AS (
                 INSERT INTO media_asset_holders (asset_id, holder, open, keeps) VALUES ($1, $2, false, true)
                 ON CONFLICT DO NOTHING RETURNING asset_id
             )
             UPDATE media_assets SET holder_count = holder_count + 1, detached_at = NULL
             WHERE id IN (SELECT asset_id FROM kept)",
        )
        .bind(asset_id)
        .bind(REVIEW_HOLDER)
        .execute(&mut *conn)
        .await?;
        let flagged = Flagged { unnamed, held: hold, refused: !hold && stopped.is_some(), evidence: false };
        flag(&mut *conn, asset_id, &state, flagged).await?;
    }
    Ok(())
}

/// How an upload is flagged, beside what was found.
#[derive(Default)]
struct Flagged {
    unnamed: bool,
    held: bool,
    refused: bool,
    evidence: bool,
}

/// Tells the moderation team what was found, once: from now on the case decides.
async fn flag(conn: &mut PgConnection, asset_id: Uuid, state: &State, how: Flagged) -> AppResult<()> {
    sqlx::query("UPDATE media_screenings SET case_opened_at = now() WHERE asset_id = $1")
        .bind(asset_id)
        .execute(&mut *conn)
        .await?;
    let flagged = AssetFlagged {
        asset_id,
        owner_id: state.owner_id.filter(|_| !how.unnamed),
        kind: state.kind,
        matched: state.matched,
        held: how.held,
        refused: how.refused,
        evidence: how.evidence,
        model: state.model.clone(),
        sexual: state.sexual,
        violence: state.violence,
    };
    // Nobody did this: the server noticed.
    events::emit(&mut *conn, ASSET_FLAGGED, Key::of("asset", asset_id), None, &flagged).await?;
    Ok(())
}

/// These uploads are shown without their uploader's name now, or were to be
/// when the gate stopped them. That stays known when what shows them is gone:
/// screening may look at one only then, and its case must not name the owner
/// either ([`settle`], [`authorship_of`]).
pub(crate) async fn shown_unnamed(conn: &mut PgConnection, assets: &[Uuid]) -> AppResult<()> {
    sqlx::query("UPDATE media_assets SET shown_unnamed = true WHERE id = ANY($1) AND NOT shown_unnamed")
        .bind(assets)
        .execute(conn)
        .await?;
    Ok(())
}

/// The gate stopped an upload on its way to everyone, because of its score:
/// from now on it is a case, and withheld where [`settle`] says so. On a
/// transaction of its own, since the caller's request is refused.
pub(crate) async fn stop(core: &Core, asset_id: Uuid, meant: Audience, stop: Stop) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    sqlx::query("SELECT 1 FROM media_assets WHERE id = $1 FOR UPDATE").bind(asset_id).execute(&mut *tx).await?;
    // Another try was faster and it is withheld, or it was decided.
    if !forbidden(&mut tx, &[asset_id]).await? {
        return Ok(());
    }
    if stop == Stop::Withhold {
        // Refused before and left with those who saw it: its case is told that it is withheld now.
        sqlx::query("UPDATE media_screenings SET case_opened_at = NULL WHERE asset_id = $1")
            .bind(asset_id)
            .execute(&mut *tx)
            .await?;
    }
    settle(&mut tx, asset_id, Some((meant, stop))).await?;
    tx.commit().await?;
    // The event of the hold does the same, if this process does not get to it.
    let told = async {
        placement::place(core, asset_id).await?;
        publish_now(core, asset_id, false).await
    };
    if let Err(error) = told.await {
        tracing::warn!(%asset_id, %error, "the objects of a withheld upload are moved a little later");
    }
    Ok(())
}

/// Withholds an asset or gives it back. The objects follow
/// ([`placement::place`], through the event).
pub(crate) async fn set_held(conn: &mut PgConnection, asset_id: Uuid, held: bool) -> AppResult<()> {
    sqlx::query("UPDATE media_assets SET held_at = CASE WHEN $2 THEN COALESCE(held_at, now()) END WHERE id = $1")
        .bind(asset_id)
        .bind(held)
        .execute(&mut *conn)
        .await?;
    hold_changed(conn, asset_id).await
}

/// Has the objects follow what was just decided about the asset.
pub(crate) async fn hold_changed(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<()> {
    events::emit(&mut *conn, ASSET_HOLD_CHANGED, Key::of("asset", asset_id), None, &AssetRef { asset_id }).await
}

/// PROCESSING → READY (PLAYABLE while its second step is to come,
/// `crate::lifecycle`) for an asset whose results are stored, once nothing
/// stands in its way: it was screened, and is not held. The second step is
/// queued with it.
pub(crate) async fn publish(tx: &mut Transaction<'_, Postgres>, asset_id: Uuid) -> AppResult<Option<AssetRow>> {
    let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "UPDATE media_assets SET status = CASE WHEN rest_pending THEN $4 ELSE $2 END, ready_at = now(), progress = 100
         WHERE id = $1 AND status = $3 AND deleted_at IS NULL AND processed_at IS NOT NULL AND screening_since IS NULL
           AND held_at IS NULL AND withdrawn_at IS NULL
         RETURNING {ASSET_COLUMNS}"
    )))
    .bind(asset_id)
    .bind(AssetStatus::ASSET_STATUS_READY as i32)
    .bind(AssetStatus::ASSET_STATUS_PROCESSING as i32)
    .bind(AssetStatus::ASSET_STATUS_PLAYABLE as i32)
    .fetch_optional(&mut **tx)
    .await?;
    if let Some(row) = &row {
        if row.is_ready() {
            tell(tx, Became::Ready, row).await?;
        } else {
            tell(tx, Became::Playable, row).await?;
            crate::lifecycle::enqueue_in(tx, row, None).await?;
        }
    }
    Ok(row)
}

/// [`publish`], and tells the clients; tells the owner alone that it is
/// withheld where that is what came of it, and everyone when one that was
/// shown before is `back`, or may be shown to everyone after all. Has the
/// second step made of what has one to come: also of an asset that was shown
/// before and was held meanwhile.
pub(crate) async fn publish_now(core: &Core, asset_id: Uuid, back: bool) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    let row = publish(&mut tx, asset_id).await?;
    tx.commit().await?;
    let row = match row {
        Some(row) => Some(row),
        None => crate::assets::load(core, asset_id).await?.filter(|row| !row.withdrawn && (row.held || back)),
    };
    if let Some(row) = row {
        let row = placement::for_owner(core, row).await?;
        push_update(core, &row).await;
    }
    Ok(())
}

/// Screened, let go or released, and the process died before it was
/// announced. Those whose objects are still to be moved back come after that.
pub(crate) async fn unpublished(core: &Core, after: Uuid, limit: i64) -> AppResult<Vec<Uuid>> {
    Ok(sqlx::query_scalar(
        "SELECT id FROM media_assets
         WHERE status = $1 AND deleted_at IS NULL AND processed_at IS NOT NULL AND screening_since IS NULL
           AND held_at IS NULL AND withdrawn_at IS NULL AND (timed OR NOT objects_held)
           AND id > $2 ORDER BY id LIMIT $3",
    )
    .bind(AssetStatus::ASSET_STATUS_PROCESSING as i32)
    .bind(after)
    .bind(limit)
    .fetch_all(&core.db)
    .await?)
}

/// Since when the oldest upload waits, if it has waited longer than a
/// screening takes: then `tokuly models` is missing or cannot load its model.
pub async fn stalled_since(core: &Core) -> AppResult<Option<DateTime<Utc>>> {
    let oldest: Option<DateTime<Utc>> = sqlx::query_scalar(
        "SELECT min(screening_since) FROM media_assets WHERE screening_since IS NOT NULL AND deleted_at IS NULL",
    )
    .fetch_one(&core.db)
    .await?;
    Ok(oldest.filter(|since| Utc::now() - since > chrono::Duration::minutes(STALLED_AFTER_MINUTES)))
}

/// Nothing in this upload can be read, and trying again would not help: one
/// that waits fails like any other broken file, one that was shown at once
/// stays as it is, unscreened.
pub(crate) async fn give_up(core: &Core, asset_id: Uuid) -> AppResult<()> {
    crate::lifecycle::fail(core, asset_id, "PROCESSING_FAILED").await?;
    sqlx::query("UPDATE media_assets SET screening_since = NULL, screening_queued_at = NULL WHERE id = $1")
        .bind(asset_id)
        .execute(&core.db)
        .await?;
    Ok(())
}

/// Stores what a screening found, settles the asset and lets it out if it
/// was waiting.
pub(crate) async fn record(core: &Core, cfg: &MediaConfig, asset_id: Uuid, finding: &Finding) -> AppResult<()> {
    let verdict = match &finding.classified {
        Some((_, scores)) => Verdict::of(*scores, cfg),
        None => Verdict::Nothing,
    };
    let hashes: Vec<&[u8]> = finding.hashes.iter().map(<[u8; 32]>::as_slice).collect();
    let mut tx = core.db.begin().await?;
    // Locks the asset, so no holder comes in between the finding and its settling.
    let alive: Option<Uuid> = sqlx::query_scalar(
        "UPDATE media_assets SET screening_since = NULL, screening_queued_at = NULL
         WHERE id = $1 AND deleted_at IS NULL RETURNING id",
    )
    .bind(asset_id)
    .fetch_optional(&mut *tx)
    .await?;
    if alive.is_none() {
        return Ok(());
    }
    // Screened again (a backfill): what a moderator decided stands, unless a
    // hash is known now that was not known then.
    sqlx::query(
        "INSERT INTO media_screenings AS s (asset_id, model, sexual, violence, hashes, matched, verdict)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         ON CONFLICT (asset_id) DO UPDATE SET
             screened_at = now(), model = EXCLUDED.model, sexual = EXCLUDED.sexual, violence = EXCLUDED.violence,
             hashes = EXCLUDED.hashes, matched = EXCLUDED.matched, verdict = EXCLUDED.verdict,
             case_opened_at = CASE WHEN EXCLUDED.matched AND NOT s.matched THEN NULL ELSE s.case_opened_at END,
             decided_at = CASE WHEN EXCLUDED.matched AND NOT s.matched THEN NULL ELSE s.decided_at END",
    )
    .bind(asset_id)
    .bind(finding.classified.as_ref().map(|(model, _)| model.as_str()).unwrap_or_default())
    .bind(finding.classified.as_ref().map(|(_, scores)| scores.sexual))
    .bind(finding.classified.as_ref().map(|(_, scores)| scores.violence))
    .bind(&hashes)
    .bind(finding.matched)
    .bind(verdict as i16)
    .execute(&mut *tx)
    .await?;
    // The same picture of the same person, which a moderator let go: an upload
    // that was withheld when it was used is picked again after that, and would
    // otherwise be withheld every time. The same for one from elsewhere, which is
    // nobody's here and comes under many addresses.
    sqlx::query(
        "UPDATE media_screenings s SET decided_at = now()
         WHERE s.asset_id = $1 AND NOT s.matched AND s.verdict > 0 AND s.decided_at IS NULL AND cardinality(s.hashes) > 0
           AND EXISTS (
               SELECT 1 FROM media_assets a JOIN media_screenings d ON d.asset_id = a.id
               WHERE a.owner_id IS NOT DISTINCT FROM (SELECT owner_id FROM media_assets WHERE id = $1) AND a.deleted_at IS NULL
                 AND NOT d.matched AND d.decided_at IS NOT NULL AND d.hashes = s.hashes)",
    )
    .bind(asset_id)
    .execute(&mut *tx)
    .await?;
    settle(&mut tx, asset_id, None).await?;
    tx.commit().await?;
    crate::remote::looked_at(core, asset_id).await?;
    // Withheld before it is announced, not some time after.
    placement::place(core, asset_id).await?;
    publish_now(core, asset_id, false).await
}

/// The case was decided without removing the upload: it is shown again
/// everywhere, and screening does not bring it up a second time.
pub(crate) async fn release(core: &Core, asset_id: Uuid) -> AppResult<()> {
    let mut tx = core.db.begin().await?;
    // What a takedown withholds, only the end of the takedown gives back.
    let held: Option<bool> = sqlx::query_scalar(
        "SELECT held_at IS NOT NULL AND taken_down_by IS NULL FROM media_assets
         WHERE id = $1 AND deleted_at IS NULL FOR UPDATE",
    )
    .bind(asset_id)
    .fetch_optional(&mut *tx)
    .await?;
    let Some(held) = held else { return Ok(()) };
    let refused = forbidden(&mut tx, &[asset_id]).await?;
    sqlx::query("UPDATE media_screenings SET decided_at = COALESCE(decided_at, now()) WHERE asset_id = $1")
        .bind(asset_id)
        .execute(&mut *tx)
        .await?;
    if held {
        set_held(&mut tx, asset_id, false).await?;
    }
    crate::holders::detach(&mut tx, asset_id, REVIEW_HOLDER).await?;
    crate::remote::given_back(&mut tx, asset_id).await?;
    tx.commit().await?;
    crate::remote::looked_at(core, asset_id).await?;
    // Back where its URLs point before anybody is told that it is ready.
    placement::place(core, asset_id).await?;
    publish_now(core, asset_id, held || refused).await
}

/// Drops the hold that waits for the decision about each upload of a deleted
/// account: nobody decides any more. The upload stays withheld until it goes.
pub(crate) async fn let_go_of(core: &Core, owner_id: Uuid) -> AppResult<()> {
    crate::takedown::let_go_of(core, owner_id).await?;
    let waiting: Vec<Uuid> = sqlx::query_scalar(
        "SELECT a.id FROM media_assets a JOIN media_asset_holders h ON h.asset_id = a.id
         WHERE a.owner_id = $1 AND h.holder = $2",
    )
    .bind(owner_id)
    .bind(REVIEW_HOLDER)
    .fetch_all(&core.db)
    .await?;
    for asset_id in waiting {
        crate::holders::detach(&mut *core.db.acquire().await?, asset_id, REVIEW_HOLDER).await?;
    }
    Ok(())
}

/// What moderators see of an upload in a case.
#[derive(Debug, Clone)]
pub struct Evidence {
    /// As stored: [`view`] gives URLs that work.
    pub asset: AssetRow,
    pub held: bool,
    /// The holders that show it, e.g. `notes:note:<id>`.
    pub used_by: Vec<String>,
    /// `None` when it was never screened.
    pub screening: Option<Screening>,
    /// Where it is, when it is a file of another server.
    pub remote_url: Option<String>,
}

#[derive(Debug, Clone, sqlx::FromRow)]
pub struct Screening {
    pub screened_at: DateTime<Utc>,
    pub model: String,
    /// `None` also for what only chosen people were shown: how a private
    /// picture was scored is nobody's to read.
    pub sexual: Option<f32>,
    pub violence: Option<f32>,
    pub matched: bool,
    /// Showing it openly was refused, and is until the case is decided, while
    /// the chosen people who saw it before still do.
    pub refused: bool,
}

/// The uploads any of `holders` use or keep, for the moderators of a case. Not what a secret talk
/// stored ([`AssetRow::is_sealed`]): nobody there can open it.
pub async fn evidence(core: &Core, holders: &[String]) -> AppResult<Vec<Evidence>> {
    // Also what was deleted: an upload that matched a known hash outlives its takedown.
    let rows: Vec<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {STORED_COLUMNS} FROM media_assets
         WHERE id IN (SELECT asset_id FROM media_asset_holders WHERE holder = ANY($1)) AND purged_at IS NULL
           AND purpose <> $2
         ORDER BY id LIMIT 20"
    )))
    .bind(holders)
    .bind(AssetPurpose::ASSET_PURPOSE_CHAT_SECRET as i32)
    .fetch_all(&core.db)
    .await?;
    let mut evidence = Vec::with_capacity(rows.len());
    for row in rows {
        let screening = sqlx::query_as(concat!(
            // Scores count, and are read, once it was shown to people nobody chose, or that was tried.
            "SELECT s.screened_at, CASE WHEN o.shown THEN s.model ELSE '' END AS model,
                    CASE WHEN o.shown THEN s.sexual END AS sexual, CASE WHEN o.shown THEN s.violence END AS violence,
                    s.matched, NOT $2 AND s.case_opened_at IS NOT NULL AND ",
            score_forbids!(),
            " AS refused
             FROM media_screenings s, LATERAL (
                 SELECT s.case_opened_at IS NOT NULL
                        OR EXISTS (SELECT 1 FROM media_asset_holders WHERE asset_id = s.asset_id AND open) AS shown) o
             WHERE s.asset_id = $1",
        ))
        .bind(row.id)
        .bind(row.held)
        .fetch_optional(&core.db)
        .await?;
        let used_by = holders_of(core, row.id).await?;
        let remote_url = crate::remote::url_of(core, &row).await?;
        evidence.push(Evidence { held: row.held, asset: row, used_by, screening, remote_url });
    }
    Ok(evidence)
}

/// An upload that one of `holders` uses or keeps, with URLs that work for a
/// moderator for a while, also while it is held. The caller has written down
/// who looks.
pub async fn view(core: &Core, holders: &[String], asset_id: Uuid) -> AppResult<Option<AssetRow>> {
    let row: Option<AssetRow> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {STORED_COLUMNS} FROM media_assets
         WHERE id = $1 AND purged_at IS NULL
           AND EXISTS (SELECT 1 FROM media_asset_holders WHERE asset_id = $1 AND holder = ANY($2))"
    )))
    .bind(asset_id)
    .bind(holders)
    .fetch_optional(&core.db)
    .await?;
    match row {
        Some(row) => Ok(Some(placement::viewable(core, row).await?)),
        None => Ok(None),
    }
}

/// Whose upload a case is about, also after its content was deleted; nobody's when it is from another server. One that
/// was shown without its uploader's name, or was to be, hides them for good, and so does what was handed in with a
/// report: whose it is says who reported.
pub async fn authorship_of(core: &Core, asset_id: Uuid) -> AppResult<Authorship> {
    let known: Option<(bool, Option<Uuid>)> = sqlx::query_as(
        "SELECT shown_unnamed OR purpose = $2, CASE WHEN purged_at IS NULL THEN owner_id END
         FROM media_assets WHERE id = $1",
    )
    .bind(asset_id)
    .bind(AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE as i32)
    .fetch_optional(&core.db)
    .await?;
    Ok(known.map_or_else(Authorship::default, |(hidden, account)| Authorship { hidden, account }))
}

/// The cases that keep an asset as their evidence, by the ID in their holder.
pub async fn cases_keeping(conn: &mut PgConnection, asset_id: Uuid) -> AppResult<Vec<Uuid>> {
    let holders: Vec<String> =
        sqlx::query_scalar("SELECT holder FROM media_asset_holders WHERE asset_id = $1 AND holder LIKE $2")
            .bind(asset_id)
            .bind(EVIDENCE_HOLDERS[0])
            .fetch_all(conn)
            .await?;
    Ok(holders.iter().filter_map(|holder| holder.rsplit(':').next()?.parse().ok()).collect())
}

/// Whether what was handed in with a report and `holder` keeps is on the list of known hashes.
pub async fn known_handed_in(conn: &mut PgConnection, holder: &str) -> AppResult<bool> {
    Ok(sqlx::query_scalar(
        "SELECT EXISTS (
             SELECT 1 FROM media_asset_holders h JOIN media_assets a ON a.id = h.asset_id
             JOIN media_screenings s ON s.asset_id = a.id
             WHERE h.holder = $1 AND a.purpose = $2 AND s.matched)",
    )
    .bind(holder)
    .bind(AssetPurpose::ASSET_PURPOSE_REPORT_EVIDENCE as i32)
    .fetch_one(conn)
    .await?)
}

/// The holders that show an asset (not those that only keep it for a case).
pub async fn holders_of(core: &Core, asset_id: Uuid) -> AppResult<Vec<String>> {
    Ok(sqlx::query_scalar(
        "SELECT holder FROM media_asset_holders
         WHERE asset_id = $1 AND holder <> $2 AND holder NOT LIKE ALL($3) ORDER BY holder LIMIT 50",
    )
    .bind(asset_id)
    .bind(REVIEW_HOLDER)
    .bind(EVIDENCE_HOLDERS)
    .fetch_all(&core.db)
    .await?)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn each_category_has_its_own_two_thresholds() {
        let cfg = MediaConfig {
            screening_sexual_review: 0.5,
            screening_sexual_hold: 0.9,
            screening_violence_review: 0.6,
            screening_violence_hold: 0.8,
            ..MediaConfig::default()
        };
        let verdict = |sexual, violence| Verdict::of(Scores { sexual, violence }, &cfg);
        assert_eq!(verdict(0.49, 0.59), Verdict::Nothing);
        assert_eq!(verdict(0.5, 0.0), Verdict::Review);
        assert_eq!(verdict(0.0, 0.6), Verdict::Review);
        assert_eq!(verdict(0.55, 0.85), Verdict::Hold, "the stricter of the two");
        assert_eq!(verdict(0.9, 0.0), Verdict::Hold);
    }
}
