//! Ghost mode settings: the default for everyone and per-friend overrides,
//! optionally timed. What the rules *mean* is in [`crate::visibility`]; this
//! module stores them and takes the frozen copy of the pin when a FROZEN rule
//! begins. Whatever changes a rule holds its owner alone ([`crate::sight`]).
use std::collections::HashMap;

use chrono::{DateTime, Duration, Utc};
use tokuly_core::prelude::*;
use tokuly_proto::geo::{GetGhostSettingsResponse, GhostMode, GhostSetting};
use tokuly_social::graph;

use crate::{
    Geo,
    ctx::{FrozenPin, GhostRule, OwnerCtx},
    fanout::{Cause, PinNews, Recipients},
    owed::{self, Owed, RulesEnded},
    sight,
    state::Pin,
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
        Some(rule) if rule.mode == BLURRED => Some(FrozenPin { pin: pin.cloned(), base: BLURRED }),
        _ => Some(FrozenPin { pin: pin.cloned(), base: PRECISE }),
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

/// SQL for "`owner` hides from nobody now": neither from everybody nor from
/// some friend. Whoever is no friend has no rule of their own to go by, so this
/// decides for them. Without a stored default an account shows nothing yet, and
/// a timed default over what it started with ends back in that.
pub(crate) fn hides_from_nobody_sql(owner: &str) -> String {
    let everyone = Uuid::nil();
    format!(
        "(EXISTS (SELECT 1 FROM geo_ghost_rules r WHERE r.owner_id = {owner} AND r.viewer_id = '{everyone}')
          AND NOT EXISTS (SELECT 1 FROM geo_ghost_rules r WHERE r.owner_id = {owner}
                          AND CASE WHEN r.until IS NULL OR r.until > now() THEN r.mode <> {PRECISE} ELSE r.by_default END))"
    )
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
            everyone_by_default: ghost.is_start(now_ms),
            ..Default::default()
        })
    }

    /// [`Self::settle_start`] under the owner's lock (`identity.user.created`).
    pub(crate) async fn start_hidden(&self, owner: Uuid) -> AppResult<()> {
        self.with_lock(owner, move |geo, _| async move { geo.settle_start(owner).await }).await
    }

    /// Stores what an account starts with where nothing is stored yet:
    /// friends see nothing (`by_default`) until the person turns sharing on.
    /// Whoever asks answers the same without the row. The caller holds the owner's lock. Idempotent.
    pub(crate) async fn settle_start(&self, owner: Uuid) -> AppResult<()> {
        let ctx = self.ctx_of(owner).await?;
        let Some(start) = ctx.ghost.start.as_ref().filter(|_| ctx.unsettled) else { return Ok(()) };
        sqlx::query(
            "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, by_default)
             SELECT id, $2, $3, $4, true FROM users WHERE id = $1 AND deleted_at IS NULL
             ON CONFLICT (owner_id, viewer_id) DO NOTHING",
        )
        .bind(owner)
        .bind(Uuid::nil())
        .bind(start.mode as i16)
        .bind(DateTime::from_timestamp_millis(start.since_ms).unwrap_or_else(Utc::now))
        .execute(&self.core.db)
        .await?;
        self.invalidate_ctx(&[owner]).await;
        Ok(())
    }

    /// Stores a non-precise rule. A FROZEN one that follows another inherits
    /// its copy of the pin: freezing again never shows anything new.
    async fn store_hidden_rule(
        &self,
        tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        owner: Uuid,
        ctx: &OwnerCtx,
        pin: Option<&Pin>,
        rule: &NewRule,
        now: DateTime<Utc>,
    ) -> AppResult<()> {
        let row_viewer = rule.viewer.unwrap_or(Uuid::nil());
        let frozen = match (rule.mode == FROZEN, rule.fresh) {
            (false, _) => None,
            (true, true) => Some(FrozenPin { pin: pin.cloned(), base: PRECISE }),
            (true, false) => frozen_copy(ctx, rule.viewer, pin, now),
        };
        let frozen = frozen.and_then(|frozen| serde_json::to_value(frozen).ok());
        // A timed rule over what an account starts with is no lasting
        // choice: that default is back when it ends.
        let by_default = rule.viewer.is_none() && rule.until.is_some() && ctx.ghost.start.is_some();
        sqlx::query(
            "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, until, frozen, by_default)
             VALUES ($1, $2, $3, $4, $5, $6, $7)
             ON CONFLICT (owner_id, viewer_id) DO UPDATE SET mode = EXCLUDED.mode, since = EXCLUDED.since, until = EXCLUDED.until,
                 frozen = EXCLUDED.frozen, by_default = EXCLUDED.by_default",
        )
        .bind(owner)
        .bind(row_viewer)
        .bind(rule.mode as i16)
        .bind(now)
        .bind(rule.until)
        .bind(frozen)
        .bind(by_default)
        .execute(&mut **tx)
        .await?;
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

        let chosen = viewers.clone();
        // Under the owner's pipeline lock: the frozen copy must be exactly the
        // pin friends were last shown, not one a concurrent sample replaces.
        self.with_lock(owner, move |geo, _| async move {
            let stored = geo.store_ghost_mode(owner, &chosen, mode, duration_seconds).await;
            geo.invalidate_ctx(&[owner]).await;
            stored
        })
        .await?;

        // Show the people affected their new view at once — except when
        // freezing: a frozen pin must not so much as twitch.
        let pin = match (mode, viewers.as_slice()) {
            (FROZEN, _) => PinNews::Still,
            (_, []) => PinNews::Shown(Recipients::Friends, Cause::Refresh),
            (_, some) => PinNews::Shown(Recipients::Only(some), Cause::Refresh),
        };
        self.sight_changed(owner, pin).await
    }

    /// The rules of [`Self::set_ghost_mode`]. The caller holds the owner's lock.
    async fn store_ghost_mode(&self, owner: Uuid, viewers: &[Uuid], mode: i32, duration_seconds: i32) -> AppResult<()> {
        let now = Utc::now();
        let until = (duration_seconds > 0).then(|| now + Duration::seconds(duration_seconds as i64));
        let ctx = self.ctx_of(owner).await?;
        let state = self.load_state(owner).await?;
        let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
        let mut tx = self.core.db.begin().await?;
        sight::hold_alone(&mut tx, owner).await?;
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
                        "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since) VALUES ($1, $2, $3, $4)
                         ON CONFLICT (owner_id, viewer_id) DO UPDATE SET mode = EXCLUDED.mode, since = EXCLUDED.since, until = NULL,
                             frozen = NULL, by_default = false",
                    )
                    .bind(owner)
                    .bind(Uuid::nil())
                    .bind(PRECISE as i16)
                    .bind(now)
                    .execute(&mut *tx)
                    .await?;
            } else {
                self.store_hidden_rule(
                    &mut tx,
                    owner,
                    &ctx,
                    pin,
                    &NewRule { viewer: None, mode, until, fresh: false },
                    now,
                )
                .await?;
            }
        } else {
            let strict_default =
                ctx.ghost.default_rule(now.timestamp_millis()).is_some_and(|rule| rule.mode != PRECISE);
            for viewer in viewers {
                if mode != PRECISE {
                    self.store_hidden_rule(
                        &mut tx,
                        owner,
                        &ctx,
                        pin,
                        &NewRule { viewer: Some(*viewer), mode, until, fresh: false },
                        now,
                    )
                    .await?;
                } else if strict_default {
                    // An exception to a stricter default.
                    sqlx::query(
                            "INSERT INTO geo_ghost_rules (owner_id, viewer_id, mode, since, until) VALUES ($1, $2, $3, $4, $5)
                             ON CONFLICT (owner_id, viewer_id) DO UPDATE SET mode = EXCLUDED.mode, since = EXCLUDED.since, until = EXCLUDED.until,
                                 frozen = NULL",
                        )
                        .bind(owner)
                        .bind(viewer)
                        .bind(PRECISE as i16)
                        .bind(now)
                        .bind(until)
                        .execute(&mut *tx)
                        .await?;
                } else {
                    sqlx::query("DELETE FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id = $2")
                        .bind(owner)
                        .bind(viewer)
                        .execute(&mut *tx)
                        .await?;
                }
            }
        }
        tx.commit().await?;
        Ok(())
    }

    /// An SOS ended. The people it alerted saw the owner's live pin until
    /// now; those who are under a ghost rule go back under it from here:
    /// a frozen pin stays where they last saw it (not where it was before
    /// the SOS, which would send it back in time).
    pub(crate) async fn settle_after_sos(&self, owner: Uuid, alerted: &[Uuid]) -> AppResult<()> {
        let alerted = alerted.to_vec();
        self.with_lock(owner, move |geo, _| async move {
            let stored = geo.store_after_sos(owner, &alerted).await;
            geo.invalidate_ctx(&[owner]).await;
            stored
        })
        .await
    }

    /// The rules of [`Self::settle_after_sos`]. The caller holds the owner's lock.
    async fn store_after_sos(&self, owner: Uuid, alerted: &[Uuid]) -> AppResult<()> {
        let now = Utc::now();
        let ctx = self.ctx_of(owner).await?;
        let state = self.load_state(owner).await?;
        let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
        let mut tx = self.core.db.begin().await?;
        sight::hold_alone(&mut tx, owner).await?;
        for viewer in alerted {
            let Some(rule) = ctx.ghost.rule_for(*viewer, now.timestamp_millis()).filter(|rule| rule.mode != PRECISE)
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
    /// whose time is up. No later run finds them, so the same transaction owes
    /// it to the viewers ([`Self::tell_rules_ended`]).
    async fn end_ghost_rules(&self, owner: Uuid, viewers: &[Uuid]) -> AppResult<u64> {
        let viewers = viewers.to_vec();
        self.with_lock(owner, move |geo, _| async move {
            let had_pin = geo.shown_until(owner, &viewers).await?;
            let stored = geo.store_ended_rules(RulesEnded { owner, viewers, had_pin }).await;
            geo.invalidate_ctx(&[owner]).await;
            stored
        })
        .await
    }

    /// Shows those whose rule ended what they see now.
    pub(crate) async fn tell_rules_ended(&self, ended: RulesEnded) -> AppResult<()> {
        let RulesEnded { owner, viewers, had_pin } = ended;
        // Whoever stored it may have ended before the cached context was dropped.
        self.invalidate_ctx(&[owner]).await;
        // Back under a default that never showed them anything: there is no pin
        // to send, and the one they were shown is not to stay.
        let nothing_now: Vec<Uuid> = {
            let (ctx, state) = (self.ctx_of(owner).await?, self.load_state(owner).await?);
            let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
            let shown = self.who_has_pin(owner, &ctx, pin, &had_pin, Utc::now());
            had_pin.into_iter().filter(|viewer| !shown.contains(viewer)).collect()
        };
        self.push_removed(&nothing_now, owner).await;
        let everyone = viewers.iter().any(Uuid::is_nil);
        let concerned = if everyone { Recipients::Friends } else { Recipients::Only(&viewers) };
        self.sight_changed(owner, PinNews::Shown(concerned, Cause::Refresh)).await
    }

    /// Who of those whose rule has run out had something of the owner on their
    /// map until then (`viewers` as in [`Self::end_ghost_rules`]).
    async fn shown_until(&self, owner: Uuid, viewers: &[Uuid]) -> AppResult<Vec<Uuid>> {
        let ctx = self.ctx_of(owner).await?;
        let state = self.load_state(owner).await?;
        let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
        let mut friends = graph::friend_ids(&self.core, owner).await?;
        if !viewers.iter().any(Uuid::is_nil) {
            friends.retain(|friend| viewers.contains(friend));
        }
        let ran_out = |rule: Option<&GhostRule>| rule.and_then(|rule| rule.until_ms);
        let mut shown = Vec::new();
        for friend in friends {
            // The last moment of the rule they were under: their own, else the default.
            let until = ran_out(ctx.ghost.overrides.get(&friend)).or_else(|| ran_out(ctx.ghost.everyone.as_ref()));
            let last = until.map_or(i64::MAX, |until| until - 1).min(Utc::now().timestamp_millis());
            let Some(last) = DateTime::from_timestamp_millis(last) else { continue };
            shown.extend(self.who_has_pin(owner, &ctx, pin, &[friend], last));
        }
        Ok(shown)
    }

    /// The rules of [`Self::end_ghost_rules`]. The caller holds the owner's lock.
    async fn store_ended_rules(&self, ending: RulesEnded) -> AppResult<u64> {
        let RulesEnded { owner, viewers, .. } = &ending;
        let owner = *owner;
        let default_ended = viewers.iter().any(Uuid::is_nil);
        let now = Utc::now();
        let ctx = self.ctx_of(owner).await?;
        let state = self.load_state(owner).await?;
        let pin = state.as_ref().filter(|state| state.located()).map(|state| &state.pin);
        let default = ctx.ghost.default_rule(now.timestamp_millis()).filter(|rule| rule.mode != PRECISE);
        let mut tx = self.core.db.begin().await?;
        sight::hold_alone(&mut tx, owner).await?;
        let mut ended = 0;
        for viewer in viewers {
            let expired = ctx.ghost.overrides.get(viewer).filter(|rule| rule.mode != PRECISE);
            match (viewer.is_nil(), expired, default) {
                // A timed override ends under a stricter default: the friend
                // falls under the default's mode, but stays where the
                // override left them.
                (false, Some(expired), Some(default)) => {
                    let frozen = match (default.mode == FROZEN, &expired.frozen) {
                        (false, _) => None,
                        (true, Some(copy)) if expired.mode == FROZEN => Some(copy.clone()),
                        (true, _) => Some(FrozenPin { pin: pin.cloned(), base: BLURRED }),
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
                // The default goes back to what it stands on: what an
                // account starts with, or PRECISE.
                (true, ..) => {
                    ended += sqlx::query(
                            "UPDATE geo_ghost_rules SET mode = CASE WHEN by_default THEN $3 ELSE $4 END, since = $5, until = NULL, frozen = NULL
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
                    ended += sqlx::query(
                        "DELETE FROM geo_ghost_rules WHERE owner_id = $1 AND viewer_id = $2 AND until <= now()",
                    )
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
        if ended > 0 {
            owed::owe(&mut tx, &Owed::RulesEnded(ending)).await?;
        }
        tx.commit().await?;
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
        GhostRule { mode, since_ms: 0, until_ms: None, frozen }
    }

    fn ctx(ghost: GhostConfig) -> OwnerCtx {
        OwnerCtx { active: true, ghost, ..Default::default() }
    }

    #[test]
    fn freezing_from_precise_or_blurred_copies_the_live_pin() {
        let now = Utc::now();
        let live = pin(35.0);
        let copy = frozen_copy(&ctx(GhostConfig::default()), None, Some(&live), now).unwrap();
        assert_eq!((copy.pin.unwrap().lat, copy.base), (35.0, PRECISE));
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
        let original = FrozenPin { pin: Some(pin(35.0)), base: PRECISE };
        let frozen = ctx(GhostConfig { everyone: Some(rule(FROZEN, Some(original.clone()))), ..Default::default() });
        let moved = pin(36.0);
        assert_eq!(frozen_copy(&frozen, None, Some(&moved), now), Some(original.clone()));
        // An override on top of a frozen default starts from the default's copy too.
        assert_eq!(frozen_copy(&frozen, Some(Uuid::now_v7()), Some(&moved), now), Some(original));
    }

    #[test]
    fn freezing_without_a_position_keeps_how_the_owner_was_seen() {
        let copy = frozen_copy(&ctx(GhostConfig::default()), None, None, Utc::now());
        assert_eq!(copy, Some(FrozenPin { pin: None, base: PRECISE }));
    }

    #[test]
    fn an_expired_frozen_rule_does_not_carry_over() {
        let now = Utc::now();
        let stale = FrozenPin { pin: Some(pin(35.0)), base: PRECISE };
        let expired =
            GhostRule { mode: FROZEN, since_ms: 0, until_ms: Some(now.timestamp_millis() - 1), frozen: Some(stale) };
        let config = ctx(GhostConfig { everyone: Some(expired), ..Default::default() });
        let fresh = frozen_copy(&config, None, Some(&pin(36.0)), now).unwrap();
        assert_eq!(fresh.pin.unwrap().lat, 36.0);
    }
}
