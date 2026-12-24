//! Ghost mode settings: the default for everyone and per-friend overrides,
//! optionally timed. What the rules *mean* is in [`crate::visibility`]; this
//! module stores them and takes the frozen copy of the pin when a FROZEN rule
//! begins.
use std::collections::HashMap;

use chrono::{DateTime, Duration, Utc};
use tokuly_core::prelude::*;
use tokuly_identity::age;
use tokuly_proto::geo::{GetGhostSettingsResponse, GhostMode, GhostSetting};
use tokuly_social::graph;

use crate::{
    Geo,
    ctx::{FrozenPin, GhostRule, OwnerCtx},
    fanout::{Cause, PinNews, Recipients},
    footprints::FootprintSnapshot,
    holders::Losing,
    state::Pin,
    visibility::{self, Sight},
};

const PRECISE: i32 = GhostMode::GHOST_MODE_PRECISE as i32;
const BLURRED: i32 = GhostMode::GHOST_MODE_BLURRED as i32;
const FROZEN: i32 = GhostMode::GHOST_MODE_FROZEN as i32;

/// The copy of the pin a new FROZEN rule for `viewer` (`None` = the default
/// for everyone) must keep: what that audience sees right now.
fn frozen_copy(ctx: &OwnerCtx, viewer: Option<Uuid>, pin: Option<&Pin>, now: DateTime<Utc>) -> Option<FrozenPin> {
    let now_ms = now.timestamp_millis();
    let current = match viewer {
        Some(viewer) => ctx.ghost.rule_for(viewer, now_ms),
        None => ctx.ghost.default_rule(now_ms),
    };
    match current {
        // Already frozen (by this rule or, for an override, by the default):
        // the viewer keeps the pin they have. Freezing again must not refresh it.
        Some(rule) if rule.mode == FROZEN => rule.frozen.clone(),
        Some(rule) if rule.mode == BLURRED => pin.map(|pin| FrozenPin { pin: pin.clone(), base: BLURRED }),
        _ => pin.map(|pin| FrozenPin { pin: pin.clone(), base: PRECISE }),
    }
}

fn setting(mode: i32, since: Option<DateTime<Utc>>, until: Option<DateTime<Utc>>) -> GhostSetting {
    GhostSetting { mode: mode.into(), since: opt_ts(since), until: opt_ts(until), ..Default::default() }
}

/// What one new rule is built from.
struct NewRule {
    /// The friend it is for; `None` = the default for everyone.
    viewer: Option<Uuid>,
    mode: i32,
    until: Option<DateTime<Utc>>,
    /// The viewer saw everything up to now (an SOS just ended): the rule
    /// starts from the present instead of continuing what applied before.
    fresh: bool,
}

impl Geo {
    /// The caller's ghost settings (rules past their end left out).
    pub(crate) async fn ghost_settings(&self, owner: Uuid) -> AppResult<GetGhostSettingsResponse> {
        let now_ms = Utc::now().timestamp_millis();
        let ghost = self.ctx_of(owner).await?.ghost;
        let shown = |rule: &GhostRule| {
            let at = DateTime::from_timestamp_millis;
            setting(rule.mode, at(rule.since_ms), rule.until_ms.and_then(at))
        };
        let everyone = ghost.default_rule(now_ms).filter(|rule| rule.mode != PRECISE);
        Ok(GetGhostSettingsResponse {
            everyone: everyone.map_or_else(|| setting(PRECISE, None, None), shown).into(),
            overrides: ghost
                .overrides
                .iter()
                .filter(|(_, rule)| rule.active(now_ms))
                .map(|(viewer, rule)| (viewer.to_string(), shown(rule)))
                .collect(),
            everyone_by_default: ghost.is_age_default(now_ms),
            ..Default::default()
        })
    }

    /// The birthdate of `owner` is known, or known to be missing
    /// (`identity.user.created`, `identity.user.birthdate_given`). What a
    /// minor's friends see does not wait for this ([`crate::ctx`] decides
    /// where nothing is stored); it stores the default early, so that it
    /// stays when they turn 18. An adult loses a default stored while the
    /// age was unknown. Idempotent.
    pub(crate) async fn apply_age_defaults(&self, owner: Uuid, minor: bool) -> AppResult<()> {
        if minor {
            return self.settle_age_default_of(owner).await;
        }
        // Under the lock: a default being stored from the context as it was
        // before the birthdate is in by now, or sees the new one.
        let lock = self.lock_user(owner).await?;
        let lifted = self.lift_age_default(owner).await;
        // Also where nothing was stored: the context was decided by the age.
        self.invalidate_ctx(&[owner]).await;
        self.unlock_user(lock).await;
        let lifted = lifted?;
        if lifted {
            self.sight_changed(owner, PinNews::Shown(Recipients::Friends, Cause::Refresh)).await?;
        }
        Ok(())
    }

    /// A moderator corrected the birthdate of `owner` at `at`; `before` is
    /// the band they were in until then. An adult found to be a minor never
    /// chose to be seen where they only had an adult's default: from now on
    /// friends see nothing until they turn sharing on. To an adult's age, or
    /// among minors, what is stored stays: a correction shows nobody more.
    /// Idempotent.
    pub(crate) async fn apply_corrected_age(
        &self,
        owner: Uuid,
        before: age::AgeBand,
        minor: bool,
        at: DateTime<Utc>,
    ) -> AppResult<()> {
        if !minor {
            // The cached context was made with the other age.
            self.invalidate_ctx(&[owner]).await;
            return Ok(());
        }
        if before.is_minor() {
            return self.settle_age_default_of(owner).await;
        }
        let lock = self.lock_user(owner).await?;
        let hidden = self.hide_by_default(owner, at).await;
        // Nor did they choose to put where they were on what they posted
        // (identity turned the setting off with the correction).
        let removed = self.forget_positions_before(owner, at).await;
        self.invalidate_ctx(&[owner]).await;
        self.unlock_user(lock).await;
        hidden?;
        removed?;
        // Friends who are under that default now lose the pin they have.
        let ctx = self.ctx_of(owner).await?;
        let now = Utc::now();
        let mut friends = graph::friend_ids(&self.core, owner).await?;
        friends.retain(|friend| matches!(visibility::sight(&ctx, *friend, now), Sight::Frozen(None)));
        self.sight_changed(owner, PinNews::Removed(&friends)).await
    }

    async fn forget_positions_before(&self, owner: Uuid, at: DateTime<Utc>) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        self.forget_positions(&mut tx, owner, DateTime::UNIX_EPOCH, at).await?;
        Ok(tx.commit().await?)
    }

    /// Stores the default a minor starts with for someone who was an adult
    /// until `at`, unless they chose a default themselves. The caller holds
    /// the owner's lock.
    async fn hide_by_default(&self, owner: Uuid, at: DateTime<Utc>) -> AppResult<()> {
        let now = Utc::now();
        let mut tx = self.core.db.begin().await?;
        // A timed rule they chose runs on and ends as a minor's does.
        sqlx::query(
            "UPDATE geo_ghost_rules SET by_default = true WHERE owner_id = $1 AND viewer_id = $2 AND until > $3",
        )
        .bind(owner)
        .bind(Uuid::nil())
        .bind(now)
        .execute(&mut *tx)
        .await?;
        let footprint = self.footprint_snapshot(&mut tx, owner, None).await?;
        // A PRECISE from after the correction is what a sample stored that
        // came before this event did (`settle_age_default` takes a live state
        // without a default for sharing from before the rule), no choice.
        sqlx::query(
            "INSERT INTO geo_ghost_rules AS r (owner_id, viewer_id, mode, since, hidden_since, footprint, by_default)
             SELECT id, $2, $3, $4, $4, $5, true FROM users WHERE id = $1 AND deleted_at IS NULL
             ON CONFLICT (owner_id, viewer_id) DO UPDATE SET mode = EXCLUDED.mode, since = EXCLUDED.since, until = NULL,
                 frozen = NULL, hidden_since = EXCLUDED.hidden_since, footprint = EXCLUDED.footprint, by_default = true
             WHERE NOT r.by_default AND (r.until <= $4 OR (r.until IS NULL AND r.mode = $6 AND r.since >= $7))",
        )
        .bind(owner)
        .bind(Uuid::nil())
        .bind(FROZEN as i16)
        .bind(now)
        .bind(sqlx::types::Json(footprint))
        .bind(PRECISE as i16)
        .bind(at)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }

    /// Removes the default a minor starts with. True if it was in force.
    async fn lift_age_default(&self, owner: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        // A timed rule they chose runs on and ends as an adult's does.
        sqlx::query(
            "UPDATE geo_ghost_rules SET by_default = false
             WHERE owner_id = $1 AND viewer_id = $2 AND by_default AND until > now()",
        )
        .bind(owner)
        .bind(Uuid::nil())
        .execute(&mut *tx)
        .await?;
        let lifted = sqlx::query("DELETE FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id = $2 AND by_default")
            .bind(owner)
            .bind(Uuid::nil())
            .execute(&mut *tx)
            .await?
            .rows_affected();
        tx.commit().await?;
        Ok(lifted > 0)
    }

    /// [`Self::settle_age_default`] under the owner's lock.
    async fn settle_age_default_of(&self, owner: Uuid) -> AppResult<()> {
        let lock = self.lock_user(owner).await?;
        let settled = self.settle_age_default(owner).await;
        self.unlock_user(lock).await;
        settled
    }

    /// Stores the default for everyone of a minor nothing is stored for, as
    /// the context has it now: friends see nothing (`by_default`), or PRECISE
    /// for who shared before that rule. From then on it does not follow the
    /// age or the live state any more. Does nothing for anyone else. The
    /// caller holds the owner's lock and has not stored a new live state yet:
    /// a position without a stored default means "shared before the rule".
    pub(crate) async fn settle_age_default(&self, owner: Uuid) -> AppResult<()> {
        let ctx = self.ctx_of(owner).await?;
        if !ctx.unsettled {
            return Ok(());
        }
        let now = Utc::now();
        let hidden = ctx.ghost.age_default.as_ref();
        let since = hidden.and_then(|rule| DateTime::from_timestamp_millis(rule.since_ms)).unwrap_or(now);
        sqlx::query(
            "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, hidden_since, footprint, by_default)
             SELECT id, $2, $3, $4, $4, $5, $6 FROM users WHERE id = $1 AND deleted_at IS NULL
             ON CONFLICT (owner_id, viewer_id) DO NOTHING",
        )
        .bind(owner)
        .bind(Uuid::nil())
        .bind(hidden.map_or(PRECISE, |rule| rule.mode) as i16)
        .bind(since)
        // Hidden from the first day: friends have seen no footprints.
        .bind(hidden.map(|_| sqlx::types::Json(FootprintSnapshot::default())))
        .bind(hidden.is_some())
        .execute(&self.core.db)
        .await?;
        self.invalidate_ctx(&[owner]).await;
        Ok(())
    }

    /// Stores the default of every minor who has none yet: accounts older
    /// than the rule, and any whose event was lost. It must be stored before
    /// they turn 18. Returns how many accounts it looked at.
    pub async fn settle_age_defaults(&self) -> AppResult<u64> {
        // Yesterday's date takes in every time zone; the context decides.
        let adult_born_by = age::adult_if_born_by((Utc::now() - Duration::days(1)).date_naive());
        let (mut seen, mut after) = (0, Uuid::nil());
        loop {
            let owners: Vec<Uuid> = sqlx::query_scalar(
                "SELECT u.id FROM users u LEFT JOIN users o ON o.id = u.bot_owner_id
                 WHERE u.id > $1 AND u.deleted_at IS NULL
                   AND (CASE WHEN u.bot THEN o.birthdate ELSE u.birthdate END <= $2) IS NOT TRUE
                   AND NOT EXISTS (SELECT 1 FROM geo_ghost_rules r WHERE r.owner_id = u.id AND r.viewer_id = $3)
                 ORDER BY u.id LIMIT 500",
            )
            .bind(after)
            .bind(adult_born_by)
            .bind(Uuid::nil())
            .fetch_all(&self.core.db)
            .await?;
            let Some(last) = owners.last() else { return Ok(seen) };
            after = *last;
            seen += owners.len() as u64;
            for owner in owners {
                if let Err(e) = self.settle_age_default_of(owner).await {
                    tracing::warn!(%owner, error = %e, "could not store a minor's sharing default; will retry");
                }
            }
        }
    }

    /// Stores a non-precise rule. The viewers it applies to keep what they
    /// have: a rule that follows another non-precise one inherits its
    /// watermark and footprint snapshot (and, for FROZEN, its copy of the
    /// pin), so replacing one ghost mode by another never shows anything new.
    async fn store_hidden_rule(
        &self,
        tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        owner: Uuid,
        ctx: &OwnerCtx,
        pin: Option<&Pin>,
        rule: &NewRule,
        now: DateTime<Utc>,
    ) -> AppResult<()> {
        let now_ms = now.timestamp_millis();
        let row_viewer = rule.viewer.unwrap_or(Uuid::nil());
        // What these viewers are under right now, and the row it is stored in.
        let before = match rule.viewer {
            Some(viewer) => ctx.ghost.applied(viewer, now_ms),
            None => ctx.ghost.default_rule(now_ms).map(|rule| (rule, Uuid::nil())),
        }
        .filter(|(before, _)| before.mode != PRECISE && !rule.fresh);
        let frozen = match (rule.mode == FROZEN, rule.fresh) {
            (false, _) => None,
            (true, true) => pin.map(|pin| FrozenPin { pin: pin.clone(), base: PRECISE }),
            (true, false) => frozen_copy(ctx, rule.viewer, pin, now),
        };
        let frozen = frozen.and_then(|frozen| serde_json::to_value(frozen).ok());
        // A timed rule over the default a minor starts with is no lasting
        // choice: that default is back when it ends.
        let by_default = rule.viewer.is_none() && rule.until.is_some() && ctx.ghost.age_default.is_some();
        match before {
            Some((before, inherited_row)) => {
                sqlx::query(
                    "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, until, frozen, hidden_since, footprint, by_default)
                     SELECT $1, $2, $3, $4, $5, $6, $7, (SELECT footprint FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id = $8), $9
                     ON CONFLICT (owner_id, viewer_id) DO UPDATE SET mode = EXCLUDED.mode, since = EXCLUDED.since, until = EXCLUDED.until,
                         frozen = EXCLUDED.frozen, hidden_since = EXCLUDED.hidden_since, footprint = EXCLUDED.footprint,
                         by_default = EXCLUDED.by_default",
                )
                .bind(owner)
                .bind(row_viewer)
                .bind(rule.mode as i16)
                .bind(now)
                .bind(rule.until)
                .bind(frozen)
                .bind(DateTime::from_timestamp_millis(before.hidden_since_ms).unwrap_or(now))
                .bind(inherited_row)
                .bind(by_default)
                .execute(&mut **tx)
                .await?;
            }
            None => {
                let footprint = self.footprint_snapshot(tx, owner, None).await?;
                sqlx::query(
                    "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, until, frozen, hidden_since, footprint, by_default)
                     VALUES ($1, $2, $3, $4, $5, $6, $4, $7, $8)
                     ON CONFLICT (owner_id, viewer_id) DO UPDATE SET mode = EXCLUDED.mode, since = EXCLUDED.since, until = EXCLUDED.until,
                         frozen = EXCLUDED.frozen, hidden_since = EXCLUDED.hidden_since, footprint = EXCLUDED.footprint,
                         by_default = EXCLUDED.by_default",
                )
                .bind(owner)
                .bind(row_viewer)
                .bind(rule.mode as i16)
                .bind(now)
                .bind(rule.until)
                .bind(frozen)
                .bind(sqlx::types::Json(footprint))
                .bind(by_default)
                .execute(&mut **tx)
                .await?;
            }
        }
        Ok(())
    }

    /// Sets the default ghost mode (`viewers` empty) or overrides for some friends.
    pub(crate) async fn set_ghost_mode(
        &self,
        owner: Uuid,
        viewers: &[String],
        mode: buffa::EnumValue<GhostMode>,
        duration_seconds: i32,
    ) -> AppResult<()> {
        let mode = match mode.as_known() {
            Some(GhostMode::GHOST_MODE_PRECISE) => PRECISE,
            Some(GhostMode::GHOST_MODE_BLURRED) => BLURRED,
            Some(GhostMode::GHOST_MODE_FROZEN) => FROZEN,
            _ => bail!(invalid, "INVALID_GHOST_MODE", "ghost mode must be precise, blurred or frozen"),
        };
        let mut viewers = parse_ids(viewers)?;
        viewers.sort();
        viewers.dedup();
        if !viewers.is_empty() {
            let friends = graph::friend_ids(&self.core, owner).await?;
            ensure!(
                viewers.iter().all(|viewer| friends.contains(viewer)),
                precondition,
                "NOT_FRIENDS",
                "ghost mode can only be set for friends"
            );
        }

        // Under the owner's pipeline lock: the frozen copy must be exactly the
        // pin friends were last shown, not one a concurrent sample replaces,
        // and the footprint snapshot exactly the totals of that moment.
        let lock = self.lock_user(owner).await?;
        let stored: AppResult<()> = async {
            let now = Utc::now();
            let until = (duration_seconds > 0).then(|| now + Duration::seconds(duration_seconds as i64));
            let ctx = self.ctx_of(owner).await?;
            let state = self.load_state(owner).await?;
            let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
            let mut tx = self.core.db.begin().await?;
            if viewers.is_empty() {
                if mode == PRECISE {
                    // Back to precise for everyone: exceptions saying "precise" say nothing any more.
                    sqlx::query("DELETE FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id <> $2 AND mode = $3")
                        .bind(owner)
                        .bind(Uuid::nil())
                        .bind(PRECISE as i16)
                        .execute(&mut *tx)
                        .await?;
                    // Stored, not left out: a choice must not look like none.
                    sqlx::query(
                        "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, hidden_since) VALUES ($1, $2, $3, $4, $4)
                         ON CONFLICT (owner_id, viewer_id) DO UPDATE SET mode = EXCLUDED.mode, since = EXCLUDED.since, until = NULL,
                             frozen = NULL, hidden_since = EXCLUDED.hidden_since, footprint = NULL, by_default = false",
                    )
                    .bind(owner)
                    .bind(Uuid::nil())
                    .bind(PRECISE as i16)
                    .bind(now)
                    .execute(&mut *tx)
                    .await?;
                } else {
                    self.store_hidden_rule(&mut tx, owner, &ctx, pin, &NewRule { viewer: None, mode, until, fresh: false }, now).await?;
                }
            } else {
                let strict_default = ctx.ghost.default_rule(now.timestamp_millis()).is_some_and(|rule| rule.mode != PRECISE);
                for viewer in &viewers {
                    if mode != PRECISE {
                        self.store_hidden_rule(&mut tx, owner, &ctx, pin, &NewRule { viewer: Some(*viewer), mode, until, fresh: false }, now).await?;
                    } else if strict_default {
                        // An exception to a stricter default.
                        sqlx::query(
                            "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, until, hidden_since) VALUES ($1, $2, $3, $4, $5, $4)
                             ON CONFLICT (owner_id, viewer_id) DO UPDATE SET mode = EXCLUDED.mode, since = EXCLUDED.since, until = EXCLUDED.until,
                                 frozen = NULL, hidden_since = EXCLUDED.hidden_since, footprint = NULL",
                        )
                        .bind(owner)
                        .bind(viewer)
                        .bind(PRECISE as i16)
                        .bind(now)
                        .bind(until)
                        .execute(&mut *tx)
                        .await?;
                    } else {
                        sqlx::query("DELETE FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id = $2").bind(owner).bind(viewer).execute(&mut *tx).await?;
                    }
                }
            }
            tx.commit().await?;
            Ok(())
        }
        .await;
        self.invalidate_ctx(&[owner]).await;
        self.unlock_user(lock).await;
        stored?;

        // Show the people affected their new view at once — except when
        // freezing: a frozen pin must not so much as twitch.
        let pin = match (mode, viewers.as_slice()) {
            (FROZEN, _) => PinNews::Still,
            (_, []) => PinNews::Shown(Recipients::Friends, Cause::Refresh),
            (_, some) => PinNews::Shown(Recipients::Only(some), Cause::Refresh),
        };
        self.sight_changed(owner, pin).await
    }

    /// An SOS ended. The people it alerted saw the owner's live pin until
    /// now; those who are under a ghost rule go back under it from here:
    /// a frozen pin stays where they last saw it (not where it was before
    /// the SOS, which would send it back in time), and what they were shown
    /// meanwhile stays shown.
    pub(crate) async fn settle_after_sos(&self, owner: Uuid, alerted: &[Uuid]) -> AppResult<()> {
        let lock = self.lock_user(owner).await?;
        let stored: AppResult<()> = async {
            let now = Utc::now();
            let ctx = self.ctx_of(owner).await?;
            let state = self.load_state(owner).await?;
            let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
            let mut tx = self.core.db.begin().await?;
            for viewer in alerted {
                let Some((rule, _)) =
                    ctx.ghost.applied(*viewer, now.timestamp_millis()).filter(|(rule, _)| rule.mode != PRECISE)
                else {
                    continue;
                };
                let until = rule.until_ms.and_then(DateTime::from_timestamp_millis);
                let new = NewRule { viewer: Some(*viewer), mode: rule.mode, until, fresh: true };
                self.store_hidden_rule(&mut tx, owner, &ctx, pin, &new, now).await?;
            }
            tx.commit().await?;
            Ok(())
        }
        .await;
        self.invalidate_ctx(&[owner]).await;
        self.unlock_user(lock).await;
        stored
    }

    /// Removes ghost rules whose time is up and shows the viewers concerned
    /// the pin they see now. Returns how many rules ended.
    pub async fn expire_ghost_rules(&self) -> AppResult<u64> {
        let due: Vec<(Uuid, Uuid)> = sqlx::query_as(
            "SELECT owner_id, viewer_id FROM geo_ghost_rules WHERE until <= now() ORDER BY owner_id LIMIT 500",
        )
        .fetch_all(&self.core.db)
        .await?;
        let mut by_owner: HashMap<Uuid, Vec<Uuid>> = HashMap::new();
        for (owner, viewer) in &due {
            by_owner.entry(*owner).or_default().push(*viewer);
        }
        let mut ended = 0;
        for (owner, viewers) in by_owner {
            match self.end_ghost_rules(owner, &viewers).await {
                Ok(count) => ended += count,
                Err(e) => tracing::warn!(%owner, error = %e, "could not end ghost rules; will retry"),
            }
        }
        Ok(ended)
    }

    /// Ends the rules of `owner` for `viewers` (the nil UUID = the default)
    /// whose time is up.
    async fn end_ghost_rules(&self, owner: Uuid, viewers: &[Uuid]) -> AppResult<u64> {
        let default_ended = viewers.iter().any(Uuid::is_nil);
        let lock = self.lock_user(owner).await?;
        let stored: AppResult<(u64, Vec<Uuid>)> = async {
            let now = Utc::now();
            let ctx = self.ctx_of(owner).await?;
            let state = self.load_state(owner).await?;
            let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
            // Friends whose exception to a stricter default is over get the
            // default's pin, which is an older one than they had.
            let sent_back: Vec<Uuid> = viewers
                .iter()
                .copied()
                .filter(|viewer| ctx.ghost.overrides.get(viewer).is_some_and(|rule| rule.mode == PRECISE))
                .collect();
            let default = ctx.ghost.default_rule(now.timestamp_millis()).filter(|rule| rule.mode != PRECISE);
            let mut tx = self.core.db.begin().await?;
            let mut ended = 0;
            for viewer in viewers {
                let expired = ctx.ghost.overrides.get(viewer).filter(|rule| rule.mode != PRECISE);
                match (viewer.is_nil(), expired, default) {
                    // A timed override ends under a stricter default: the friend
                    // falls under the default's mode, but stays where the
                    // override left them. Its watermark is the older one, and
                    // nothing from in between may come to light.
                    (false, Some(expired), Some(default)) => {
                        let frozen = match (default.mode == FROZEN, &expired.frozen) {
                            (false, _) => None,
                            (true, Some(copy)) if expired.mode == FROZEN => Some(copy.clone()),
                            (true, _) => pin.map(|pin| FrozenPin { pin: pin.clone(), base: BLURRED }),
                        };
                        ended += sqlx::query(
                            "UPDATE geo_ghost_rules SET mode = $3, since = $4, until = $5, frozen = $6 WHERE owner_id = $1 AND viewer_id = $2 AND until <= now()",
                        )
                        .bind(owner)
                        .bind(viewer)
                        .bind(default.mode as i16)
                        .bind(now)
                        .bind(default.until_ms.and_then(DateTime::from_timestamp_millis))
                        .bind(frozen.and_then(|frozen| serde_json::to_value(frozen).ok()))
                        .execute(&mut *tx)
                        .await?
                        .rows_affected();
                    }
                    // The default goes back to what it stands on: the one a
                    // minor starts with, or PRECISE.
                    (true, ..) => {
                        ended += sqlx::query(
                            "UPDATE geo_ghost_rules SET mode = CASE WHEN by_default THEN $3 ELSE $4 END, since = $5, until = NULL, frozen = NULL,
                                 hidden_since = CASE WHEN by_default THEN hidden_since ELSE $5 END,
                                 footprint = CASE WHEN by_default THEN footprint END
                             WHERE owner_id = $1 AND viewer_id = $2 AND until <= now()",
                        )
                        .bind(owner)
                        .bind(viewer)
                        .bind(FROZEN as i16)
                        .bind(PRECISE as i16)
                        .bind(now)
                        .execute(&mut *tx)
                        .await?
                        .rows_affected();
                    }
                    _ => {
                        ended += sqlx::query("DELETE FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id = $2 AND until <= now()")
                            .bind(owner)
                            .bind(viewer)
                            .execute(&mut *tx)
                            .await?
                            .rows_affected();
                    }
                }
            }
            if default_ended {
                // With the default back to precise, "precise" exceptions are redundant.
                sqlx::query(
                    "DELETE FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id <> $3 AND mode = $2
                     AND NOT EXISTS (SELECT 1 FROM geo_ghost_rules d WHERE d.owner_id = $1 AND d.viewer_id = $3 AND d.mode <> $2)",
                )
                .bind(owner)
                .bind(PRECISE as i16)
                .bind(Uuid::nil())
                .execute(&mut *tx)
                .await?;
            }
            tx.commit().await?;
            Ok((ended, sent_back))
        }
        .await;
        self.invalidate_ctx(&[owner]).await;
        self.unlock_user(lock).await;
        let (ended, mut sent_back) = stored?;

        let concerned = if default_ended { Recipients::Friends } else { Recipients::Only(viewers) };
        if let Err(e) = self.sight_changed(owner, PinNews::Shown(concerned, Cause::Refresh)).await {
            tracing::warn!(%owner, error = %e, "could not bring friends' maps in line after a ghost rule ended");
        }
        let (ctx, now) = (self.ctx_of(owner).await?, Utc::now());
        sent_back.retain(|viewer| !visibility::sees_precisely(&ctx, *viewer, now));
        self.lose_happenings(owner, Losing::Sight(&sent_back)).await;
        Ok(ended)
    }

    /// Forgets the overrides two users had for each other (they are no longer friends).
    pub(crate) async fn drop_ghost_overrides(&self, a: Uuid, b: Uuid) -> AppResult<()> {
        sqlx::query("DELETE FROM geo_ghost_rules WHERE (owner_id = $1 AND viewer_id = $2) OR (owner_id = $2 AND viewer_id = $1)")
            .bind(a)
            .bind(b)
            .execute(&self.core.db)
            .await?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::ctx::GhostConfig;

    fn pin(lat: f64) -> Pin {
        Pin { lat, lng: 139.7, recorded_ms: 1, sharing: true, ..Default::default() }
    }

    fn rule(mode: i32, frozen: Option<FrozenPin>) -> GhostRule {
        GhostRule { mode, since_ms: 0, until_ms: None, frozen, hidden_since_ms: 0 }
    }

    fn ctx(ghost: GhostConfig) -> OwnerCtx {
        OwnerCtx { active: true, ghost, ..Default::default() }
    }

    #[test]
    fn freezing_from_precise_or_blurred_copies_the_live_pin() {
        let now = Utc::now();
        let live = pin(35.0);
        let copy = frozen_copy(&ctx(GhostConfig::default()), None, Some(&live), now).unwrap();
        assert_eq!((copy.pin.lat, copy.base), (35.0, PRECISE));
        let blurred = ctx(GhostConfig { everyone: Some(rule(BLURRED, None)), ..Default::default() });
        assert_eq!(frozen_copy(&blurred, None, Some(&live), now).unwrap().base, BLURRED);
        // A friend with their own override is frozen from what the override showed.
        let viewer = Uuid::now_v7();
        let mut mixed = GhostConfig { everyone: Some(rule(BLURRED, None)), ..Default::default() };
        mixed.overrides.insert(viewer, rule(PRECISE, None));
        assert_eq!(frozen_copy(&ctx(mixed), Some(viewer), Some(&live), now).unwrap().base, PRECISE);
    }

    #[test]
    fn freezing_again_keeps_the_first_copy() {
        let now = Utc::now();
        let original = FrozenPin { pin: pin(35.0), base: PRECISE };
        let frozen = ctx(GhostConfig { everyone: Some(rule(FROZEN, Some(original.clone()))), ..Default::default() });
        let moved = pin(36.0);
        assert_eq!(frozen_copy(&frozen, None, Some(&moved), now), Some(original.clone()));
        // An override on top of a frozen default starts from the default's copy too.
        assert_eq!(frozen_copy(&frozen, Some(Uuid::now_v7()), Some(&moved), now), Some(original));
    }

    #[test]
    fn freezing_without_a_position_keeps_nothing() {
        assert_eq!(frozen_copy(&ctx(GhostConfig::default()), None, None, Utc::now()), None);
    }

    #[test]
    fn an_expired_frozen_rule_does_not_carry_over() {
        let now = Utc::now();
        let stale = FrozenPin { pin: pin(35.0), base: PRECISE };
        let expired = GhostRule {
            mode: FROZEN,
            since_ms: 0,
            until_ms: Some(now.timestamp_millis() - 1),
            frozen: Some(stale),
            hidden_since_ms: 0,
        };
        let config = ctx(GhostConfig { everyone: Some(expired), ..Default::default() });
        let fresh = frozen_copy(&config, None, Some(&pin(36.0)), now).unwrap();
        assert_eq!(fresh.pin.lat, 36.0);
    }
}
