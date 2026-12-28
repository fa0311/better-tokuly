//! Footprints (the scratch map): the H3 cells a user has been in, explored
//! share per region, leaderboards and the recap. Also `FootprintService`.
//!
//! Resolution-9 cells are the truth. Their parents at resolutions 7 and 5
//! are materialized so a viewport at low zoom reads a few hundred rows
//! instead of tens of thousands, and every cell is attributed once to the
//! country and subdivision containing its center, which keeps per-region
//! totals (`geo_region_stats`) a matter of adding up.
use std::collections::{BTreeMap, HashMap, HashSet};

use chrono::{DateTime, Utc};
use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use h3o::CellIndex;
use tokuly_core::{
    outbound::{self, ActivityAudience, ActivityEntry, ActivityKind, Localized, NotificationRequest},
    prelude::*,
};
use tokuly_identity::settings;
use tokuly_proto::{common::BoundingBox, geo::*, identity::Audience};
use tokuly_social::{
    graph,
    reach::{self, Action, Facts},
};

use crate::{
    Geo,
    ctx::OwnerCtx,
    ghost::hides_from_nobody_sql,
    math,
    regions::{KIND_ADMIN1, KIND_COUNTRY, RegionIndex, RegionMeta, WORLD_ID},
    state::RegionRef,
    visibility,
    wheres::SaidPosition,
};

/// Cells returned by a recap at most.
const RECAP_CELLS: i64 = 5000;

/// A user's footprint totals.
#[derive(Debug, Clone, Default, PartialEq)]
pub(crate) struct FootprintTotals {
    pub cells: i64,
    pub km2: f64,
    /// `(region ID, cells, km²)` per country and subdivision.
    pub regions: Vec<(String, i64, f64)>,
}

/// What uncovering cells changed.
#[derive(Debug, Default)]
pub(crate) struct Uncovered {
    /// Cells that were new (H3 indexes).
    pub new_cells: Vec<i64>,
    /// The user's cell total afterwards.
    pub total: i64,
    /// Regions entered for the first time, and whether that is news (the
    /// very first country and subdivision of an account are not).
    pub new_regions: Vec<(RegionMeta, bool)>,
    /// Regions of the last cell given.
    pub region: RegionRef,
}

fn percent(explored_km2: f64, area_km2: f64) -> f64 {
    if area_km2 > 0.0 { (explored_km2 / area_km2 * 100.0).clamp(0.0, 100.0) } else { 0.0 }
}

fn region_stat(meta: &RegionMeta, cell_count: i64, explored_km2: f64, friend_rank: i32, ja: bool) -> RegionStat {
    RegionStat {
        region: meta.to_proto(ja).into(),
        percent: percent(explored_km2, meta.area_km2),
        cell_count,
        explored_km2,
        friend_rank,
        ..Default::default()
    }
}

fn new_region_copy(region: &RegionMeta) -> (Localized, Localized) {
    let (ja, en) = (region.display_name(true), region.display_name(false));
    (
        Localized::new(format!("{ja}に初上陸！🎉"), format!("First time in {en}! 🎉")),
        Localized::new("足あとマップを見てみよう！", "Take a look at your footprint map!"),
    )
}

impl Geo {
    /// Marks cells as visited by a user at `at`. Cells already known change
    /// nothing. New regions are announced (activity entry and notification)
    /// in the same transaction.
    pub(crate) async fn uncover(
        &self,
        user_id: Uuid,
        cells: &[CellIndex],
        at: DateTime<Utc>,
        owner: &OwnerCtx,
    ) -> AppResult<Uncovered> {
        let mut out = Uncovered::default();
        if cells.is_empty() {
            return Ok(out);
        }
        let centers: Vec<(i64, f64, f64)> = cells
            .iter()
            .map(|cell| {
                let (lat, lng) = math::cell_center(*cell);
                (math::cell_to_db(*cell), lat, lng)
            })
            .collect();
        let regions = self.regions_of(&centers).await?;
        out.region = regions.last().cloned().unwrap_or_default();
        // (Loaded before the transaction: it may have to read the tables.)
        let index = self.region_index().await?;

        let ids: Vec<i64> = centers.iter().map(|c| c.0).collect();
        let lats: Vec<f64> = centers.iter().map(|c| c.1).collect();
        let lngs: Vec<f64> = centers.iter().map(|c| c.2).collect();
        let countries: Vec<&str> = regions.iter().map(|r| r.country_id.as_str()).collect();
        let admin1s: Vec<&str> = regions.iter().map(|r| r.admin1_id.as_str()).collect();

        let mut tx = self.core.db.begin().await?;
        // A cell a shared import brought in becomes a live footprint (it was already counted).
        let written: Vec<(i64, bool)> = sqlx::query_as(
            "INSERT INTO geo_cells (user_id, res, cell, lat, lng, first_at, country_id, admin1_id)
             SELECT $1, 9, t.cell, t.lat, t.lng, $2, t.country_id, t.admin1_id
             FROM UNNEST($3::bigint[], $4::float8[], $5::float8[], $6::text[], $7::text[]) AS t(cell, lat, lng, country_id, admin1_id)
             ON CONFLICT (user_id, res, cell) DO UPDATE SET import_id = NULL WHERE geo_cells.import_id IS NOT NULL
             RETURNING cell, (xmax = 0) AS inserted",
        )
        .bind(user_id)
        .bind(at)
        .bind(&ids)
        .bind(&lats)
        .bind(&lngs)
        .bind(&countries)
        .bind(&admin1s)
        .fetch_all(&mut *tx)
        .await?;
        out.new_cells = written.into_iter().filter(|(_, inserted)| *inserted).map(|(cell, _)| cell).collect();
        if out.new_cells.is_empty() {
            out.total = sqlx::query_scalar("SELECT cell_count FROM geo_users WHERE user_id = $1")
                .bind(user_id)
                .fetch_optional(&mut *tx)
                .await?
                .unwrap_or(0);
            // Cells of a shared import may have become live ones.
            tx.commit().await?;
            return Ok(out);
        }

        // Parents for low zoom levels, and the area per region.
        let fresh: HashSet<i64> = out.new_cells.iter().copied().collect();
        let mut parents: BTreeMap<(i16, i64), ((f64, f64), i16)> = BTreeMap::new();
        let mut per_region: BTreeMap<&str, (i64, f64)> = BTreeMap::new();
        let mut added_km2 = 0.0;
        for (cell, region) in cells.iter().zip(&regions) {
            if !fresh.contains(&math::cell_to_db(*cell)) {
                continue;
            }
            let km2 = cell.area_km2();
            added_km2 += km2;
            for id in [region.country_id.as_str(), region.admin1_id.as_str()] {
                if !id.is_empty() {
                    let entry = per_region.entry(id).or_default();
                    entry.0 += 1;
                    entry.1 += km2;
                }
            }
            for resolution in math::PARENT_RESOLUTIONS {
                if let Some(parent) = cell.parent(resolution) {
                    parents
                        .entry((u8::from(resolution) as i16, math::cell_to_db(parent)))
                        .or_insert_with(|| (math::cell_center(parent), 0))
                        .1 += 1;
                }
            }
        }
        // (BTreeMaps: rows are always written in the same order, so concurrent writers cannot deadlock.)
        let resolutions: Vec<i16> = parents.keys().map(|(res, _)| *res).collect();
        let parent_ids: Vec<i64> = parents.keys().map(|(_, cell)| *cell).collect();
        let parent_lats: Vec<f64> = parents.values().map(|(center, _)| center.0).collect();
        let parent_lngs: Vec<f64> = parents.values().map(|(center, _)| center.1).collect();
        let within: Vec<i16> = parents.values().map(|(_, within)| *within).collect();
        sqlx::query(
            "INSERT INTO geo_cells (user_id, res, cell, lat, lng, first_at, within)
             SELECT $1, t.res, t.cell, t.lat, t.lng, $2, t.within
             FROM UNNEST($3::smallint[], $4::bigint[], $5::float8[], $6::float8[], $7::smallint[]) AS t(res, cell, lat, lng, within)
             ON CONFLICT (user_id, res, cell) DO UPDATE SET within = geo_cells.within + EXCLUDED.within",
        )
        .bind(user_id)
        .bind(at)
        .bind(resolutions)
        .bind(parent_ids)
        .bind(parent_lats)
        .bind(parent_lngs)
        .bind(within)
        .execute(&mut *tx)
        .await?;

        out.total = sqlx::query_scalar(
            "INSERT INTO geo_users (user_id, cell_count, explored_km2) VALUES ($1, $2, $3)
             ON CONFLICT (user_id) DO UPDATE SET
                 cell_count = geo_users.cell_count + EXCLUDED.cell_count,
                 explored_km2 = geo_users.explored_km2 + EXCLUDED.explored_km2
             RETURNING cell_count",
        )
        .bind(user_id)
        .bind(out.new_cells.len() as i64)
        .bind(added_km2)
        .fetch_one(&mut *tx)
        .await?;

        if !per_region.is_empty() {
            let region_ids: Vec<&str> = per_region.keys().copied().collect();
            let counts: Vec<i64> = per_region.values().map(|v| v.0).collect();
            let areas: Vec<f64> = per_region.values().map(|v| v.1).collect();
            let touched: Vec<(String, bool)> = sqlx::query_as(
                "INSERT INTO geo_region_stats (user_id, region_id, cell_count, explored_km2, first_at)
                 SELECT $1, t.region_id, t.cells, t.km2, $2 FROM UNNEST($3::text[], $4::bigint[], $5::float8[]) AS t(region_id, cells, km2)
                 ON CONFLICT (user_id, region_id) DO UPDATE SET
                     cell_count = geo_region_stats.cell_count + EXCLUDED.cell_count,
                     explored_km2 = geo_region_stats.explored_km2 + EXCLUDED.explored_km2
                 RETURNING region_id, (xmax = 0) AS first_time",
            )
            .bind(user_id)
            .bind(at)
            .bind(region_ids)
            .bind(counts)
            .bind(areas)
            .fetch_all(&mut *tx)
            .await?;
            let first_time: Vec<String> =
                touched.into_iter().filter(|(_, first_time)| *first_time).map(|(id, _)| id).collect();
            if !first_time.is_empty() {
                let (country_count, admin1_count): (i64, i64) = sqlx::query_as(
                    "SELECT count(*) FILTER (WHERE r.kind = 2), count(*) FILTER (WHERE r.kind = 3)
                     FROM geo_region_stats s JOIN geo_regions r ON r.id = s.region_id WHERE s.user_id = $1",
                )
                .bind(user_id)
                .fetch_one(&mut *tx)
                .await?;
                let new_countries =
                    first_time.iter().filter(|id| index.get(id).is_some_and(|r| r.kind == KIND_COUNTRY)).count() as i64;
                let new_admin1s = first_time.len() as i64 - new_countries;
                for id in &first_time {
                    let Some(region) = index.get(id) else { continue };
                    // The regions an account starts in are not an achievement.
                    let had_before = if region.kind == KIND_COUNTRY {
                        country_count - new_countries
                    } else {
                        admin1_count - new_admin1s
                    };
                    let news = had_before > 0;
                    if news {
                        let (title, body) = new_region_copy(region);
                        // Where someone has just been for the first time is where
                        // they are: friends have it while they see the pin.
                        // Read on the transaction: it holds a connection already.
                        let privacy: serde_json::Value = sqlx::query_scalar("SELECT privacy FROM users WHERE id = $1")
                            .bind(user_id)
                            .fetch_one(&mut *tx)
                            .await?;
                        let shown_to = settings::privacy_from_json(&privacy).footprints_visible_to;
                        let audience = if shown_to == Audience::AUDIENCE_NOBODY {
                            ActivityAudience::Private
                        } else {
                            ActivityAudience::Friends
                        };
                        let where_id = self
                            .record_position(
                                &mut tx,
                                user_id,
                                SaidPosition {
                                    visit_id: None,
                                    point: region.center,
                                    place: None,
                                    automatic: true,
                                    at: Utc::now(),
                                },
                                owner.trip.as_ref(),
                            )
                            .await?;
                        let entry = ActivityEntry::new(user_id, ActivityKind::NewRegion, audience, title.clone())
                            .path(tokuly_core::pages::FOOTPRINTS)
                            .happened_at(Some(where_id))
                            .needing_where()
                            // `region_code` and `region_name` are what the feed's recaps read.
                            .data(serde_json::json!({
                                "region_id": region.id,
                                "region_code": region.id,
                                "region_name": region.display_name(owner.ja),
                                "kind": region.kind,
                                "country_code": region.country_code,
                            }));
                        outbound::activity(&mut *tx, &entry).await?;
                        let notification = NotificationRequest::new(
                            user_id,
                            "geo.new_region",
                            title,
                            body,
                            tokuly_core::pages::FOOTPRINTS,
                        )
                        .collapse(format!("geo.new_region:{}", region.id))
                        .data(serde_json::json!({ "region_id": region.id }));
                        outbound::notify(&mut *tx, &notification).await?;
                    }
                    out.new_regions.push((region.clone(), news));
                }
            }
        }
        tx.commit().await?;
        Ok(out)
    }

    /// Recomputes the parent cells and every total of a user from their
    /// resolution-9 cells (after cells were deleted).
    pub(crate) async fn rebuild_footprints(
        &self,
        tx: &mut sqlx::Transaction<'_, sqlx::Postgres>,
        user_id: Uuid,
    ) -> AppResult<()> {
        let cells: Vec<(i64, DateTime<Utc>, String, String)> = sqlx::query_as(
            "SELECT cell, first_at, country_id, admin1_id FROM geo_cells WHERE user_id = $1 AND res = 9",
        )
        .bind(user_id)
        .fetch_all(&mut **tx)
        .await?;
        let mut parents: BTreeMap<(i16, i64), ((f64, f64), DateTime<Utc>, i16)> = BTreeMap::new();
        let mut per_region: BTreeMap<String, (i64, f64, DateTime<Utc>)> = BTreeMap::new();
        let mut total_km2 = 0.0;
        for (cell, first_at, country_id, admin1_id) in &cells {
            let Some(cell) = math::cell_from_db(*cell) else { continue };
            let km2 = cell.area_km2();
            total_km2 += km2;
            for id in [country_id, admin1_id] {
                if !id.is_empty() {
                    let entry = per_region.entry(id.clone()).or_insert((0, 0.0, *first_at));
                    entry.0 += 1;
                    entry.1 += km2;
                    entry.2 = entry.2.min(*first_at);
                }
            }
            for resolution in math::PARENT_RESOLUTIONS {
                if let Some(parent) = cell.parent(resolution) {
                    let entry = parents
                        .entry((u8::from(resolution) as i16, math::cell_to_db(parent)))
                        .or_insert_with(|| (math::cell_center(parent), *first_at, 0));
                    entry.1 = entry.1.min(*first_at);
                    entry.2 += 1;
                }
            }
        }
        sqlx::query("DELETE FROM geo_cells WHERE user_id = $1 AND res <> 9").bind(user_id).execute(&mut **tx).await?;
        sqlx::query(
            "INSERT INTO geo_cells (user_id, res, cell, lat, lng, first_at, within)
             SELECT $1, t.res, t.cell, t.lat, t.lng, t.first_at, t.within
             FROM UNNEST($2::smallint[], $3::bigint[], $4::float8[], $5::float8[], $6::timestamptz[], $7::smallint[])
                  AS t(res, cell, lat, lng, first_at, within)",
        )
        .bind(user_id)
        .bind(parents.keys().map(|k| k.0).collect::<Vec<_>>())
        .bind(parents.keys().map(|k| k.1).collect::<Vec<_>>())
        .bind(parents.values().map(|v| v.0.0).collect::<Vec<_>>())
        .bind(parents.values().map(|v| v.0.1).collect::<Vec<_>>())
        .bind(parents.values().map(|v| v.1).collect::<Vec<_>>())
        .bind(parents.values().map(|v| v.2).collect::<Vec<_>>())
        .execute(&mut **tx)
        .await?;
        sqlx::query("DELETE FROM geo_region_stats WHERE user_id = $1").bind(user_id).execute(&mut **tx).await?;
        sqlx::query(
            "INSERT INTO geo_region_stats (user_id, region_id, cell_count, explored_km2, first_at)
             SELECT $1, t.region_id, t.cells, t.km2, t.first_at
             FROM UNNEST($2::text[], $3::bigint[], $4::float8[], $5::timestamptz[]) AS t(region_id, cells, km2, first_at)
             WHERE EXISTS (SELECT 1 FROM geo_regions r WHERE r.id = t.region_id)",
        )
        .bind(user_id)
        .bind(per_region.keys().cloned().collect::<Vec<_>>())
        .bind(per_region.values().map(|v| v.0).collect::<Vec<_>>())
        .bind(per_region.values().map(|v| v.1).collect::<Vec<_>>())
        .bind(per_region.values().map(|v| v.2).collect::<Vec<_>>())
        .execute(&mut **tx)
        .await?;
        sqlx::query("UPDATE geo_users SET cell_count = $2, explored_km2 = $3 WHERE user_id = $1")
            .bind(user_id)
            .bind(cells.len() as i64)
            .bind(total_km2)
            .execute(&mut **tx)
            .await?;
        Ok(())
    }

    /// The footprint totals of a user, for the user (`own`) with their
    /// unshared imports, which nobody else ever gets.
    async fn footprint_totals(&self, user_id: Uuid, own: bool) -> AppResult<FootprintTotals> {
        let mut tx = self.core.db.begin().await?;
        let (cells, km2): (i64, f64) =
            sqlx::query_as("SELECT cell_count, explored_km2 FROM geo_users WHERE user_id = $1")
                .bind(user_id)
                .fetch_optional(&mut *tx)
                .await?
                .unwrap_or((0, 0.0));
        let regions: Vec<(String, i64, f64)> = sqlx::query_as(
            "SELECT region_id, cell_count, explored_km2 FROM geo_region_stats WHERE user_id = $1 ORDER BY region_id",
        )
        .bind(user_id)
        .fetch_all(&mut *tx)
        .await?;
        tx.commit().await?;
        let mut totals = FootprintTotals { cells, km2, regions };
        if own {
            self.own_import_totals(user_id, &mut totals).await?;
        }
        Ok(totals)
    }

    /// Which of `owners` show their footprints to `viewer` (`None`: signed
    /// out): the one rule, for one person's map and for everybody's at once.
    /// The viewer is in the audience the owner chose, and sees the owner on
    /// the map now. Whoever is no friend has no pin to go by; for them the
    /// owner must hide from nobody, or a friend who is shut out would only have
    /// to sign out.
    async fn showing_footprints(&self, viewer: Option<Uuid>, owners: &[Uuid]) -> AppResult<Vec<Uuid>> {
        let facts = Facts::load(&self.core, viewer, owners).await?;
        let mut showing = owners.to_vec();
        showing.retain(|owner| facts.may(*owner, Action::SeeFootprints));
        let (friends, others): (Vec<Uuid>, Vec<Uuid>) = showing.iter().partition(|owner| facts.are_friends(**owner));
        let contexts = self.ctx_many(&friends).await?;
        let open: HashSet<Uuid> = if others.is_empty() {
            HashSet::new()
        } else {
            let hidden_from_nobody = hides_from_nobody_sql("u.id");
            sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
                "SELECT u.id FROM users u WHERE u.id = ANY($1) AND {hidden_from_nobody}"
            )))
            .bind(&others)
            .fetch_all(&self.core.db)
            .await?
            .into_iter()
            .collect()
        };
        let now = Utc::now();
        showing.retain(|owner| match viewer {
            Some(viewer) if facts.are_friends(*owner) => {
                contexts.get(owner).is_some_and(|ctx| visibility::sees_precisely(ctx, viewer, now))
            }
            _ => open.contains(owner),
        });
        Ok(showing)
    }

    /// Whether `viewer` sees the footprints of somebody else.
    async fn sees_footprints(&self, viewer: Option<Uuid>, owner: Uuid) -> AppResult<bool> {
        Ok(!self.showing_footprints(viewer, &[owner]).await?.is_empty())
    }

    /// Whose footprints a request is about. Someone else's are refused to
    /// whoever does not see them (`FOOTPRINTS_PRIVATE`).
    async fn footprint_owner(&self, viewer: Uuid, user_id: &str) -> AppResult<Uuid> {
        let owner = parse_opt_id(user_id)?.unwrap_or(viewer);
        if owner == viewer {
            return Ok(owner);
        }
        let ctx = self.ctx_of(owner).await?;
        ensure!(
            ctx.active && !graph::is_blocked_either(&self.core, owner, viewer).await?,
            not_found,
            "USER_NOT_FOUND",
            "user not found"
        );
        ensure!(
            self.sees_footprints(Some(viewer), owner).await?,
            denied,
            "FOOTPRINTS_PRIVATE",
            "this scratch map is not shown to you"
        );
        Ok(owner)
    }

    /// The friends whose footprints `user_id` sees now.
    async fn footprint_friends(&self, user_id: Uuid) -> AppResult<Vec<Uuid>> {
        let friends = graph::friend_ids(&self.core, user_id).await?;
        self.showing_footprints(Some(user_id), &friends).await
    }

    /// The cells of one person in a viewport, by index; for themselves (`own`)
    /// with their unshared imports, which nobody else ever gets.
    async fn cells_in(&self, owner: Uuid, own: bool, view: &Viewport, limit: i64) -> AppResult<Vec<i64>> {
        let mut cells: Vec<i64> = sqlx::query_scalar(
            "SELECT cell FROM geo_cells
             WHERE user_id = $1 AND res = $2 AND lat BETWEEN $3 AND $4
               AND CASE WHEN $7 THEN (lng >= $5 OR lng <= $6) ELSE lng BETWEEN $5 AND $6 END
             ORDER BY cell LIMIT $8",
        )
        .bind(owner)
        .bind(view.res)
        .bind(view.south)
        .bind(view.north)
        .bind(view.west)
        .bind(view.east)
        .bind(view.crossing)
        .bind(limit)
        .fetch_all(&self.core.db)
        .await?;
        if own {
            let (lat, lng) = ((view.south, view.north), (view.west, view.east));
            cells.extend(self.own_import_cells(owner, view.res, lat, lng, view.crossing, limit).await?);
            cells.sort_unstable();
            cells.dedup();
        }
        Ok(cells)
    }

    /// The cells `people` uncovered in a viewport, by index: how many of them
    /// did, and the few who know each best. The callers have asked whose
    /// footprints the viewer sees.
    ///
    /// Whoever is in a resolution-9 cell uncovered all of it, so there it goes
    /// by the neighbourhood (its parent at resolution 7), never by when they
    /// were there, which no answer tells.
    async fn known_cells(&self, people: &[Uuid], view: &Viewport, limit: i64) -> AppResult<Vec<(i64, i64, Vec<Uuid>)>> {
        if people.is_empty() {
            return Ok(Vec::new());
        }
        let margin = margin_degrees(h3o::Resolution::Seven);
        Ok(sqlx::query_as(
            "WITH here AS (
                 SELECT user_id, cell, within,
                        CASE WHEN $2 = 9 THEN (cell & ~(15::bigint << 52)) | (7::bigint << 52) | ((1::bigint << 24) - 1) END AS around
                 FROM geo_cells
                 WHERE user_id = ANY($1) AND res = $2 AND lat BETWEEN $3 AND $4
                   AND CASE WHEN $7 THEN (lng >= $5 OR lng <= $6) ELSE lng BETWEEN $5 AND $6 END
             ), known AS (
                 SELECT user_id, cell, within FROM geo_cells
                 WHERE $2 = 9 AND user_id = ANY($1) AND res = 7 AND lat BETWEEN $3 - $9 AND $4 + $9
             )
             SELECT h.cell, count(*), (array_agg(h.user_id ORDER BY COALESCE(k.within, h.within) DESC, h.user_id))[1:$10]
             FROM here h LEFT JOIN known k ON k.user_id = h.user_id AND k.cell = h.around
             GROUP BY h.cell ORDER BY h.cell LIMIT $8",
        )
        .bind(people)
        .bind(view.res)
        .bind(view.south)
        .bind(view.north)
        .bind(view.west)
        .bind(view.east)
        .bind(view.crossing)
        .bind(limit)
        .bind(margin)
        .bind(TURF_NAMED)
        .fetch_all(&self.core.db)
        .await?)
    }

    /// The share of the user's home country they have explored, and how many
    /// countries they have been to (for profiles). The home country is that
    /// of their home place, or else the country they have explored most.
    ///
    /// Nothing for a `viewer` who does not see the footprints.
    pub(crate) async fn explored_summary(&self, viewer: Option<Uuid>, user_id: Uuid) -> AppResult<(f64, i32)> {
        let own = viewer == Some(user_id);
        if !own && !self.sees_footprints(viewer, user_id).await? {
            return Ok((0.0, 0));
        }
        let index = self.region_index().await?;
        let rows = self.footprint_totals(user_id, own).await?.regions;
        let countries: Vec<(&RegionMeta, i64, f64)> = rows
            .iter()
            .filter_map(|(id, cells, km2)| index.get(id).filter(|r| r.kind == KIND_COUNTRY).map(|r| (r, *cells, *km2)))
            .collect();
        if countries.is_empty() {
            return Ok((0.0, 0));
        }
        let home: Option<(f64, f64)> =
            sqlx::query_as("SELECT lat, lng FROM geo_places WHERE owner_id = $1 AND label = 1")
                .bind(user_id)
                .fetch_optional(&self.core.db)
                .await?;
        let home_country = match home {
            Some((lat, lng)) => self.regions_at(lat, lng).await?.country_id,
            None => String::new(),
        };
        let best = countries
            .iter()
            .find(|(region, _, _)| region.id == home_country)
            .or_else(|| countries.iter().max_by_key(|(_, cells, _)| *cells));
        Ok((best.map_or(0.0, |(region, _, km2)| percent(*km2, region.area_km2)), countries.len() as i32))
    }
}

/// The margin (in degrees) by which a viewport is widened so that cells
/// overlapping its edge are included.
fn margin_degrees(resolution: h3o::Resolution) -> f64 {
    match resolution {
        h3o::Resolution::Nine => 0.003,
        h3o::Resolution::Seven => 0.02,
        _ => 0.15,
    }
}

/// Cells of one answer of turf at most, whatever the zoom: more hexagons than
/// a screen tells apart.
const TURF_CELLS: i64 = 4000;
/// Friends named per cell of turf; the others are a number.
const TURF_NAMED: i32 = 3;
/// How many tiles of its zoom level a viewport spans at most: a wide screen
/// with the margin clients ask for around it.
const VIEWPORT_TILES: f64 = 12.0;

/// The part of the map a request asks for, at the resolution its cells are
/// drawn with.
struct Viewport {
    res: i16,
    south: f64,
    north: f64,
    west: f64,
    east: f64,
    /// West of east: it crosses the antimeridian.
    crossing: bool,
}

impl Viewport {
    /// `INVALID_BOUNDS` unless the box is one. One larger than a screen shows
    /// at `zoom` is read as the zoom at which a screen shows it.
    fn of(bounds: Option<&BoundingBox>, zoom: f64) -> AppResult<Self> {
        let corners = bounds.and_then(|b| b.south_west.as_option().zip(b.north_east.as_option()));
        let Some((sw, ne)) = corners else {
            bail!(invalid, "INVALID_BOUNDS", "a viewport is required");
        };
        ensure!(
            math::valid_coordinates(sw.lat, sw.lng) && math::valid_coordinates(ne.lat, ne.lng) && sw.lat <= ne.lat,
            invalid,
            "INVALID_BOUNDS",
            "the viewport is not a valid box"
        );
        let crossing = sw.lng > ne.lng;
        let width = if crossing { 360.0 + ne.lng - sw.lng } else { ne.lng - sw.lng };
        let span = width.max(ne.lat - sw.lat).max(1e-9);
        let widest = (VIEWPORT_TILES * 360.0 / span).log2();
        let resolution = math::resolution_for_zoom(if zoom.is_finite() { zoom.min(widest) } else { widest });
        let margin = margin_degrees(resolution);
        Ok(Self {
            res: u8::from(resolution) as i16,
            south: sw.lat - margin,
            north: ne.lat + margin,
            west: sw.lng - margin,
            east: ne.lng + margin,
            crossing,
        })
    }
}

/// Who a leaderboard ranks.
enum Rivals {
    /// The caller and the friends whose footprints they see.
    Friends(Vec<Uuid>),
    /// The caller and everyone whose footprints are open to strangers, minus
    /// people in a block with the caller. Whoever hides from anyone is left
    /// out, but for the caller's friends whom they see (`seen`).
    Everyone { hidden: Vec<Uuid>, seen: Vec<Uuid> },
}

/// Starts a query with the ranked users of a region (`None` = the world,
/// ranked by the totals in `geo_users`) as `ranked`: `user_id`, `cell_count`
/// and `explored_km2`. The caller appends what it reads of them.
///
/// Among everyone it decides what [`Geo::showing_footprints`] decides, for more
/// people than can be asked for one by one, by the same two conditions: the
/// audience as the reach table has it, and hiding from nobody.
fn ranking_query(region_id: Option<&str>, viewer: Uuid, rivals: &Rivals) -> sqlx::QueryBuilder<sqlx::Postgres> {
    let mut query = sqlx::QueryBuilder::new("WITH ranked AS (SELECT s.user_id, s.cell_count, s.explored_km2");
    match region_id {
        Some(id) => query.push(" FROM geo_region_stats s WHERE s.region_id = ").push_bind(id),
        None => query.push(" FROM geo_users s WHERE true"),
    };
    query.push(" AND s.cell_count > 0");
    match rivals {
        Rivals::Friends(ids) => {
            query.push(" AND s.user_id = ANY(").push_bind(ids).push(")");
        }
        Rivals::Everyone { hidden, seen } => {
            // From the people who are open, by their index, to their counts.
            query.push(" AND s.user_id IN (SELECT ").push_bind(viewer);
            query.push(" UNION ALL SELECT u.id FROM users u WHERE u.deleted_at IS NULL AND u.banned_at IS NULL AND ");
            query.push(reach::footprints_open_to_strangers_sql("u.privacy"));
            query.push(" AND NOT (u.id = ANY(").push_bind(hidden).push(")) AND (u.id = ANY(").push_bind(seen);
            query.push(") OR ").push(hides_from_nobody_sql("u.id")).push("))");
        }
    }
    query.push(")");
    query
}

fn world_stat(index: &RegionIndex, cell_count: i64, explored_km2: f64, friend_rank: i32, ja: bool) -> RegionStat {
    RegionStat {
        region: index.world(ja).into(),
        percent: percent(explored_km2, index.world_area_km2),
        cell_count,
        explored_km2,
        friend_rank,
        ..Default::default()
    }
}

#[protovalidate_buffa::connect_impl]
impl FootprintService for Geo {
    async fn get_cells(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetCellsRequest>,
    ) -> ServiceResult<GetCellsResponse> {
        handle(async {
            let viewer = ctx.user_id()?;
            let req = request.to_owned_message();
            let viewport = Viewport::of(req.bounds.as_option(), req.zoom)?;
            let owner = self.footprint_owner(viewer, &req.user_id).await?;
            let limit = self.cfg.max_cells;
            let mut cells = self.cells_in(owner, owner == viewer, &viewport, limit + 1).await?;
            let truncated = cells.len() as i64 > limit;
            cells.truncate(limit as usize);
            ok(GetCellsResponse {
                cells: cells.into_iter().map(math::cell_hex).collect(),
                resolution: viewport.res as i32,
                truncated,
                ..Default::default()
            })
        })
        .await
    }

    async fn get_turf(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetTurfRequest>,
    ) -> ServiceResult<GetTurfResponse> {
        handle(async {
            let viewer = ctx.user_id()?;
            let req = request.to_owned_message();
            let viewport = Viewport::of(req.bounds.as_option(), req.zoom)?;
            self.core.cache.rate_limit(limits::GEO_TURF, viewer, 120, std::time::Duration::from_secs(60)).await?;
            let friends = self.footprint_friends(viewer).await?;
            let (mine, theirs) = tokio::try_join!(
                self.cells_in(viewer, true, &viewport, TURF_CELLS + 1),
                self.known_cells(&friends, &viewport, TURF_CELLS + 1),
            )?;

            // Both lists are the lowest indexes there are, so the lowest of the two together are complete.
            let mut cells: BTreeMap<i64, TurfCell> = BTreeMap::new();
            for cell in mine {
                cells.insert(cell, TurfCell { mine: true, ..Default::default() });
            }
            let mut named: BTreeMap<i64, Vec<Uuid>> = BTreeMap::new();
            for (cell, people, best) in theirs {
                cells.entry(cell).or_default().more = people as i32 - best.len() as i32;
                named.insert(cell, best);
            }
            let truncated = cells.len() as i64 > TURF_CELLS;
            while cells.len() as i64 > TURF_CELLS {
                cells.pop_last();
            }

            let mut people: Vec<Uuid> = Vec::new();
            let mut index: HashMap<Uuid, u32> = HashMap::new();
            for (cell, turf) in &mut cells {
                turf.cell = math::cell_hex(*cell);
                for friend in named.remove(cell).unwrap_or_default() {
                    turf.best.push(*index.entry(friend).or_insert_with(|| {
                        people.push(friend);
                        people.len() as u32 - 1
                    }));
                }
            }
            let summaries = tokuly_identity::summaries(&self.core, &people).await?;
            ok(GetTurfResponse {
                cells: cells.into_values().collect(),
                friends: people.iter().map(|id| tokuly_identity::users::pick(&summaries, *id)).collect(),
                resolution: viewport.res as i32,
                truncated,
                ..Default::default()
            })
        })
        .await
    }

    async fn get_stats(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetFootprintStatsRequest>,
    ) -> ServiceResult<GetFootprintStatsResponse> {
        handle(async {
            let viewer = ctx.user_id()?;
            let req = request.to_owned_message();
            let owner = self.footprint_owner(viewer, &req.user_id).await?;
            let ja = self.replies_in_japanese(&ctx).await?;
            let index = self.region_index().await?;

            let totals = self.footprint_totals(owner, owner == viewer).await?;
            let (total_cells, total_km2) = (totals.cells, totals.km2);
            let rows = totals.regions;
            let country_count = rows.iter().filter(|(id, _, _)| index.get(id).is_some_and(|r| r.kind == KIND_COUNTRY)).count() as i32;

            // Ranks among friends are the caller's own business only.
            let mut ranks: HashMap<String, i32> = HashMap::new();
            let mut world_rank = 0;
            if owner == viewer {
                let friends = self.footprint_friends(viewer).await?;
                let ranked: Vec<(String, i64)> = sqlx::query_as(
                    "SELECT mine.region_id, count(theirs.user_id) + 1
                     FROM geo_region_stats mine
                     LEFT JOIN geo_region_stats theirs
                            ON theirs.region_id = mine.region_id AND theirs.user_id = ANY($2) AND theirs.cell_count > mine.cell_count
                     WHERE mine.user_id = $1
                     GROUP BY mine.region_id",
                )
                .bind(viewer)
                .bind(&friends)
                .fetch_all(&self.core.db)
                .await?;
                ranks = ranked.into_iter().map(|(id, rank)| (id, rank as i32)).collect();
                // (A region the caller has from an unshared import alone.)
                for (region_id, _, _) in &rows {
                    ranks.entry(region_id.clone()).or_insert(1);
                }
                if total_cells > 0 {
                    let ahead: i64 = sqlx::query_scalar("SELECT count(*) FROM geo_users WHERE user_id = ANY($1) AND cell_count > $2")
                        .bind(&friends)
                        .bind(total_cells)
                        .fetch_one(&self.core.db)
                        .await?;
                    world_rank = ahead as i32 + 1;
                }
            }

            let kind = req.kind.as_known().unwrap_or(RegionKind::REGION_KIND_UNSPECIFIED);
            let containing = match req.at.as_option() {
                Some(at) => {
                    ensure!(math::valid_coordinates(at.lat, at.lng), invalid, "INVALID_LOCATION", "a valid location is required");
                    Some(self.regions_at(at.lat, at.lng).await?)
                }
                None => None,
            };
            let mut regions: Vec<RegionStat> = rows
                .iter()
                .filter_map(|(id, cells, km2)| index.get(id).map(|meta| (meta, *cells, *km2)))
                .filter(|(meta, _, _)| match kind {
                    RegionKind::REGION_KIND_UNSPECIFIED => true,
                    RegionKind::REGION_KIND_COUNTRY => meta.kind == KIND_COUNTRY,
                    RegionKind::REGION_KIND_ADMIN1 => meta.kind == KIND_ADMIN1,
                    // The world is reported separately; city boundaries are not bundled.
                    RegionKind::REGION_KIND_WORLD | RegionKind::REGION_KIND_CITY => false,
                })
                .filter(|(meta, _, _)| containing.as_ref().is_none_or(|here| meta.id == here.country_id || meta.id == here.admin1_id))
                .map(|(meta, cells, km2)| region_stat(meta, cells, km2, ranks.get(&meta.id).copied().unwrap_or(0), ja))
                .collect();
            regions.sort_by(|a, b| b.percent.total_cmp(&a.percent).then_with(|| b.cell_count.cmp(&a.cell_count)));
            ok(GetFootprintStatsResponse {
                world: world_stat(&index, total_cells, total_km2, world_rank, ja).into(),
                regions,
                total_cell_count: total_cells,
                country_count,
                ..Default::default()
            })
        })
        .await
    }

    async fn get_leaderboard(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetLeaderboardRequest>,
    ) -> ServiceResult<GetLeaderboardResponse> {
        handle(async {
            let viewer = ctx.user_id()?;
            // Half of what turf may ask: one tap reads one ranking, and that of everyone goes over whoever is open.
            self.core.cache.rate_limit(limits::GEO_LEADERBOARD, viewer, 60, std::time::Duration::from_secs(60)).await?;
            let limit = if request.limit <= 0 { 20 } else { request.limit.min(100) } as i64;
            let global = request.scope.as_known() == Some(LeaderboardScope::LEADERBOARD_SCOPE_GLOBAL);
            let ja = self.replies_in_japanese(&ctx).await?;
            let index = self.region_index().await?;
            let region = match request.region_id {
                "" | WORLD_ID => None,
                id => Some(index.get(id).or_not_found("REGION_NOT_FOUND", "region not found")?),
            };
            let (region_message, area_km2) = match region {
                Some(meta) => (meta.to_proto(ja), meta.area_km2),
                None => (index.world(ja), index.world_area_km2),
            };

            // Who competes: the caller plus either the friends whose footprints
            // they see, or everyone who shows theirs to everyone.
            let mut seen = self.footprint_friends(viewer).await?;
            let scope = if global {
                Rivals::Everyone { hidden: graph::blocked_ids_either(&self.core, viewer).await?, seen }
            } else {
                seen.push(viewer);
                Rivals::Friends(seen)
            };
            let region_id = region.map(|meta| meta.id.as_str());
            let mine: Option<(i64, f64)> = match region_id {
                Some(id) => {
                    sqlx::query_as("SELECT cell_count, explored_km2 FROM geo_region_stats WHERE user_id = $1 AND region_id = $2 AND cell_count > 0")
                        .bind(viewer)
                        .bind(id)
                        .fetch_optional(&self.core.db)
                        .await?
                }
                None => {
                    sqlx::query_as("SELECT cell_count, explored_km2 FROM geo_users WHERE user_id = $1 AND cell_count > 0")
                        .bind(viewer)
                        .fetch_optional(&self.core.db)
                        .await?
                }
            };

            // One look at who competes for both: that is what costs, not the counts. Whoever has
            // cells is among them, so no row means that nobody is ahead either.
            let mut query = ranking_query(region_id, viewer, &scope);
            query.push(" SELECT user_id, cell_count, explored_km2, (SELECT count(*) FROM ranked WHERE cell_count > ");
            query.push_bind(mine.map_or(i64::MAX, |(cells, _)| cells));
            query.push(") FROM ranked ORDER BY cell_count DESC, user_id LIMIT ").push_bind(limit);
            let top: Vec<(Uuid, i64, f64, i64)> = query.build_query_as().fetch_all(&self.core.db).await?;
            let ahead = top.first().map_or(0, |row| row.3);

            let ids: Vec<Uuid> = top.iter().map(|row| row.0).chain([viewer]).collect();
            let summaries = tokuly_identity::summaries(&self.core, &ids).await?;
            let entry = |rank: i32, user_id: Uuid, cells: i64, km2: f64| LeaderboardEntry {
                rank,
                user: tokuly_identity::users::pick(&summaries, user_id).into(),
                percent: percent(km2, area_km2),
                cell_count: cells,
                ..Default::default()
            };
            // Equal cell counts share a rank.
            let mut entries = Vec::with_capacity(top.len());
            let (mut rank, mut previous) = (0, i64::MAX);
            for (position, (user_id, cells, km2, _)) in top.iter().enumerate() {
                if *cells < previous {
                    rank = position as i32 + 1;
                    previous = *cells;
                }
                entries.push(entry(rank, *user_id, *cells, *km2));
            }
            let me = mine.map(|(cells, km2)| entry(ahead as i32 + 1, viewer, cells, km2));
            ok(GetLeaderboardResponse { region: region_message.into(), entries, me: me.into(), ..Default::default() })
        })
        .await
    }

    async fn get_recap(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, GetRecapRequest>,
    ) -> ServiceResult<GetRecapResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let db = &self.core.db;
            self.settle_odometer(user_id).await?;
            let ja = self.replies_in_japanese(&ctx).await?;
            let index = self.region_index().await?;
            let now = Utc::now();
            // Never looked before: everything since the first footprint.
            let marker: Option<(Option<DateTime<Utc>>, DateTime<Utc>, Option<DateTime<Utc>>)> = sqlx::query_as(
                "SELECT recap_seen_at, created_at, (SELECT min(first_at) FROM geo_cells WHERE user_id = $1 AND res = 9) FROM geo_users WHERE user_id = $1",
            )
            .bind(user_id)
            .fetch_optional(db)
            .await?;
            let since = match marker {
                Some((Some(seen), _, _)) => seen,
                Some((None, created, first)) => first.map_or(created, |first| first.min(created)) - chrono::Duration::seconds(1),
                None => now,
            };

            // "New" is what the server learned since then (a backlog upload counts when it arrives).
            let new_cells: Vec<i64> = sqlx::query_scalar("SELECT cell FROM geo_cells WHERE user_id = $1 AND res = 9 AND uncovered_at > $2 ORDER BY uncovered_at DESC, cell LIMIT $3")
                .bind(user_id)
                .bind(since)
                .bind(RECAP_CELLS)
                .fetch_all(db)
                .await?;
            let (new_cell_count, south, west, north, east): (i64, Option<f64>, Option<f64>, Option<f64>, Option<f64>) =
                sqlx::query_as("SELECT count(*), min(lat), min(lng), max(lat), max(lng) FROM geo_cells WHERE user_id = $1 AND res = 9 AND uncovered_at > $2")
                    .bind(user_id)
                    .bind(since)
                    .fetch_one(db)
                    .await?;
            // Regions that gained cells, with their totals as they stand now.
            // A region all of whose cells are new was entered for the first time.
            let gained: Vec<(String, i64, i64, f64)> = sqlx::query_as(
                "SELECT s.region_id, n.cells, s.cell_count, s.explored_km2
                 FROM (SELECT region_id, count(*) AS cells FROM (
                           SELECT country_id AS region_id FROM geo_cells WHERE user_id = $1 AND res = 9 AND uncovered_at > $2
                           UNION ALL
                           SELECT admin1_id FROM geo_cells WHERE user_id = $1 AND res = 9 AND uncovered_at > $2) c
                       WHERE region_id <> '' GROUP BY region_id) n
                 JOIN geo_region_stats s ON s.user_id = $1 AND s.region_id = n.region_id
                 ORDER BY s.first_at, s.region_id",
            )
            .bind(user_id)
            .bind(since)
            .fetch_all(db)
            .await?;
            let new_regions: Vec<Region> =
                gained.iter().filter(|(_, new, total, _)| new == total).filter_map(|(id, _, _, _)| index.get(id)).map(|meta| meta.to_proto(ja)).collect();
            let mut regions: Vec<RegionStat> = gained.iter().filter_map(|(id, _, cells, km2)| index.get(id).map(|meta| region_stat(meta, *cells, *km2, 0, ja))).collect();
            regions.sort_by(|a, b| b.percent.total_cmp(&a.percent));
            let distance_meters: f64 = sqlx::query_scalar("SELECT COALESCE(sum(distance_m), 0)::float8 FROM geo_activity_hours WHERE user_id = $1 AND hour >= date_trunc('hour', $2::timestamptz)")
                .bind(user_id)
                .bind(since)
                .fetch_one(db)
                .await?;
            if request.mark_seen {
                sqlx::query(
                    "INSERT INTO geo_users (user_id, recap_seen_at) VALUES ($1, $2)
                     ON CONFLICT (user_id) DO UPDATE SET recap_seen_at = EXCLUDED.recap_seen_at",
                )
                .bind(user_id)
                .bind(now)
                .execute(db)
                .await?;
            }
            let bounds = match (south, west, north, east) {
                (Some(south), Some(west), Some(north), Some(east)) => Some(BoundingBox {
                    south_west: math::lat_lng(south, west).into(),
                    north_east: math::lat_lng(north, east).into(),
                    ..Default::default()
                }),
                _ => None,
            };
            ok(GetRecapResponse {
                since: ts(since),
                new_cells: new_cells.into_iter().map(math::cell_hex).collect(),
                new_cell_count,
                regions,
                new_regions,
                distance_meters,
                bounds: bounds.into(),
                ..Default::default()
            })
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn percentages_are_bounded() {
        assert_eq!(percent(1.0, 4.0), 25.0);
        assert_eq!(percent(10.0, 4.0), 100.0);
        assert_eq!(percent(1.0, 0.0), 0.0);
    }

    #[test]
    fn new_regions_are_announced_in_both_languages() {
        let tokyo = RegionMeta {
            id: "JP-13".into(),
            kind: KIND_ADMIN1,
            name: "Tokyo".into(),
            name_ja: "東京都".into(),
            country_code: "JP".into(),
            area_km2: 2194.0,
            center: (35.7, 139.7),
        };
        let (title, _) = new_region_copy(&tokyo);
        assert_eq!(title.ja, "東京都に初上陸！🎉");
        assert_eq!(title.en, "First time in Tokyo! 🎉");
    }
}
