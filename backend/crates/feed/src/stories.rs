//! `MapStoryService`: friends' recent activity with a location, as reels.
//!
//! Nothing is stored for a map story: a reel is a reading of what happened on
//! the map ([`crate::happenings`]) in the last `TOKULY_FEED_MAP_STORY_HOURS`
//! hours, also what is there without an entry in the log (a moment, a
//! 2-second vlog, a drop). The only state is which items a viewer has
//! watched (`map_story_views`, by where it happened, which every item has),
//! and that is private to the viewer: no event,
//! notification or counter tells the author.
use std::{
    collections::{HashMap, HashSet},
    time::Duration,
};

use connectrpc::{RequestContext, ServiceRequest, ServiceResult};
use tokuly_core::prelude::*;
use tokuly_proto::{
    common::{LatLng, UserSummary},
    feed::*,
};
use tokuly_social::graph;

use crate::{
    Feed,
    activity::{Context, Reader, to_activity},
    happenings::OnMap,
};

/// Items one reel shows at most (the newest ones).
const MAX_REEL_ITEMS: usize = 50;
/// Rows read for one request, across all friends.
const MAX_STORY_ROWS: usize = 5000;

/// One person's story items, oldest first.
pub(crate) struct Reel {
    pub user_id: Uuid,
    pub items: Vec<(OnMap, bool)>,
}

impl Reel {
    pub fn unseen(&self) -> usize {
        self.items.iter().filter(|(_, seen)| !seen).count()
    }

    /// The newest item (reels are never empty).
    pub fn latest(&self) -> &OnMap {
        &self.items.last().expect("a reel has at least one item").0
    }
}

/// Groups story rows (newest first) into reels: per person the newest
/// [`MAX_REEL_ITEMS`] items, oldest first. Reels with something unseen come
/// first, then the most recent ones.
pub(crate) fn group_reels(items: Vec<(OnMap, bool)>) -> Vec<Reel> {
    let mut order: Vec<Uuid> = Vec::new();
    let mut by_user: HashMap<Uuid, Vec<(OnMap, bool)>> = HashMap::new();
    for (item, seen) in items {
        let user_id = item.row.user_id;
        let items = by_user.entry(user_id).or_insert_with(|| {
            order.push(user_id);
            Vec::new()
        });
        if items.len() < MAX_REEL_ITEMS {
            items.push((item, seen));
        }
    }
    let mut reels: Vec<Reel> = order
        .into_iter()
        .filter_map(|user_id| {
            let mut items = by_user.remove(&user_id)?;
            items.reverse();
            Some(Reel { user_id, items })
        })
        .collect();
    reels.sort_by(|a, b| {
        (b.unseen() > 0).cmp(&(a.unseen() > 0)).then_with(|| b.latest().row.key().cmp(&a.latest().row.key()))
    });
    reels
}

impl Feed {
    /// The reels of `authors` as the reader sees them.
    pub(crate) async fn load_reels(&self, reader: &Reader, authors: &[Uuid]) -> AppResult<Vec<Reel>> {
        let Some(viewer) = reader.viewer.filter(|_| !authors.is_empty()) else { return Ok(Vec::new()) };
        let items = self.story_items(reader, authors, MAX_STORY_ROWS).await?;
        let seen: HashSet<Uuid> =
            sqlx::query_scalar("SELECT where_id FROM map_story_views WHERE viewer_id = $1 AND where_id = ANY($2)")
                .bind(viewer)
                .bind(items.iter().map(|item| item.place.id).collect::<Vec<_>>())
                .fetch_all(&self.core.db)
                .await?
                .into_iter()
                .collect();
        Ok(group_reels(
            items
                .into_iter()
                .map(|item| {
                    let seen = seen.contains(&item.place.id);
                    (item, seen)
                })
                .collect(),
        ))
    }

    /// The caller's own reel as friends see it. Own items never count as unseen.
    async fn own_reel(&self, reader: &Reader, user_id: Uuid) -> AppResult<Option<Reel>> {
        let mut reels = self.load_reels(reader, &[user_id]).await?;
        Ok(reels.pop().map(|mut reel| {
            reel.items.iter_mut().for_each(|(_, seen)| *seen = true);
            reel
        }))
    }

    async fn reels_to_proto(&self, reader: &Reader, reels: &[Reel]) -> AppResult<Vec<MapStoryReel>> {
        let items: Vec<&OnMap> = reels.iter().flat_map(|reel| reel.items.iter().map(|(item, _)| item)).collect();
        let mut context = self.shown_in(reader, &[&reader.locale], items.iter().map(|item| &item.row)).await?;
        context.wheres = items.iter().map(|item| (item.place.id, item.place.clone())).collect();
        Ok(reels.iter().map(|reel| reel_to_proto(reel, reader, &context)).collect())
    }
}

fn point_of(item: &OnMap) -> LatLng {
    let (lat, lng) = item.place.point;
    LatLng { lat, lng, ..Default::default() }
}

fn reel_to_proto(reel: &Reel, reader: &Reader, context: &Context) -> MapStoryReel {
    let latest = reel.latest();
    MapStoryReel {
        user: tokuly_identity::users::pick(&context.people, reel.user_id).into(),
        items: reel
            .items
            .iter()
            .map(|(item, seen)| MapStoryItem {
                activity: to_activity(&item.row, reader, context, None).into(),
                seen: *seen,
                ..Default::default()
            })
            .collect(),
        unseen_count: reel.unseen() as i32,
        latest_at: ts(latest.row.occurred_at),
        latest_location: point_of(latest).into(),
        ..Default::default()
    }
}

fn tray_entry(reel: &Reel, people: &HashMap<Uuid, UserSummary>) -> MapStoryTrayEntry {
    let latest = reel.latest();
    MapStoryTrayEntry {
        user: tokuly_identity::users::pick(people, reel.user_id).into(),
        item_count: reel.items.len() as i32,
        unseen_count: reel.unseen() as i32,
        latest_at: ts(latest.row.occurred_at),
        latest_location: point_of(latest).into(),
        preview_image_url: reel.items.iter().rev().find_map(|(item, _)| item.row.image_url.clone()).unwrap_or_default(),
        ..Default::default()
    }
}

#[protovalidate_buffa::connect_impl]
impl MapStoryService for Feed {
    async fn list_map_stories(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, ListMapStoriesRequest>,
    ) -> ServiceResult<ListMapStoriesResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let only = parse_opt_id(request.user_id)?;
            let reader = self.map_reader(&ctx).await?;

            let authors = match only {
                Some(other) if other == user_id => Vec::new(),
                Some(other) => {
                    // Strangers, blocked people and unknown IDs all look the same.
                    let visible = !reader.is_hidden(other) && graph::are_friends(&self.core, user_id, other).await?;
                    ensure!(visible, not_found, "USER_NOT_FOUND", "user not found");
                    vec![other]
                }
                None => self.visible_friends(user_id, &reader.hidden).await?,
            };
            let reels = self.load_reels(&reader, &authors).await?;
            let own = self.own_reel(&reader, user_id).await?;

            let my_reel = match &own {
                Some(reel) => self.reels_to_proto(&reader, std::slice::from_ref(reel)).await?.pop(),
                None => None,
            };
            ok(ListMapStoriesResponse {
                reels: self.reels_to_proto(&reader, &reels).await?,
                my_reel: my_reel.into(),
                window_hours: self.cfg.map_story_hours as i32,
                ..Default::default()
            })
        })
        .await
    }

    async fn get_map_story_tray(
        &self,
        ctx: RequestContext,
        _request: ServiceRequest<'_, GetMapStoryTrayRequest>,
    ) -> ServiceResult<GetMapStoryTrayResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let reader = self.map_reader(&ctx).await?;
            let friends = self.visible_friends(user_id, &reader.hidden).await?;
            let reels = self.load_reels(&reader, &friends).await?;
            let people =
                tokuly_identity::summaries(&self.core, &reels.iter().map(|reel| reel.user_id).collect::<Vec<_>>())
                    .await?;
            ok(GetMapStoryTrayResponse {
                entries: reels.iter().map(|reel| tray_entry(reel, &people)).collect(),
                unseen_reel_count: reels.iter().filter(|reel| reel.unseen() > 0).count() as i32,
                ..Default::default()
            })
        })
        .await
    }

    async fn mark_map_story_seen(
        &self,
        ctx: RequestContext,
        request: ServiceRequest<'_, MarkMapStorySeenRequest>,
    ) -> ServiceResult<MarkMapStorySeenResponse> {
        handle(async {
            let user_id = ctx.user_id()?;
            let activity_ids = request.activity_ids.iter().map(|id| parse_id(id)).collect::<AppResult<Vec<Uuid>>>()?;
            self.core.cache.rate_limit(limits::FEED_STORY_SEEN, user_id, 120, Duration::from_secs(60)).await?;

            let reader = self.map_reader(&ctx).await?;
            let friends = self.visible_friends(user_id, &reader.hidden).await?;
            if friends.is_empty() {
                return ok(MarkMapStorySeenResponse::default());
            }
            // Only what the caller could actually have watched is recorded:
            // a friend's item that is a map story for them right now.
            let watched: Vec<(Uuid, Uuid)> = self
                .story_items(&reader, &friends, MAX_STORY_ROWS)
                .await?
                .into_iter()
                .filter(|item| activity_ids.contains(&item.row.id))
                .map(|item| (item.place.id, item.row.user_id))
                .collect();
            let (ids, author_ids): (Vec<Uuid>, Vec<Uuid>) = watched.into_iter().unzip();
            let marked = sqlx::query(
                "INSERT INTO map_story_views (viewer_id, where_id, author_id)
                 SELECT $1, where_id, author_id FROM unnest($2::uuid[], $3::uuid[]) AS seen (where_id, author_id)
                 ON CONFLICT DO NOTHING",
            )
            .bind(user_id)
            .bind(ids)
            .bind(author_ids)
            .execute(&self.core.db)
            .await?
            .rows_affected();
            ok(MarkMapStorySeenResponse { marked_count: marked as i32, ..Default::default() })
        })
        .await
    }
}

#[cfg(test)]
mod tests {
    use chrono::Duration as Span;

    use super::*;
    use crate::activity::{AUDIENCE_FRIENDS, ActivityRow};

    fn item(user: Uuid, minutes_ago: i64, seen: bool) -> (OnMap, bool) {
        let row = ActivityRow {
            id: Uuid::now_v7(),
            user_id: user,
            kind: "social.bumped".into(),
            audience: AUDIENCE_FRIENDS,
            subject_type: None,
            subject_id: None,
            with_user_ids: Vec::new(),
            summary_ja: String::new(),
            summary_en: String::new(),
            path: String::new(),
            image_url: None,
            where_id: Some(Uuid::now_v7()),
            needs_where: false,
            data: serde_json::Value::Null,
            occurred_at: now() - Span::minutes(minutes_ago),
        };
        let place = tokuly_core::wheres::Where {
            id: row.where_id.unwrap(),
            owner_id: user,
            subject: None,
            source: tokuly_core::wheres::Source::OwnPosition,
            point: (35.0, 139.0),
            place_id: None,
            place_name: String::new(),
            route: None,
            trip_id: None,
            recap: false,
            at: row.occurred_at,
        };
        (OnMap { row, place }, seen)
    }

    /// Rows as the query returns them: newest first.
    fn newest_first(mut rows: Vec<(OnMap, bool)>) -> Vec<(OnMap, bool)> {
        rows.sort_by_key(|row| std::cmp::Reverse(row.0.row.key()));
        rows
    }

    #[test]
    fn reels_play_oldest_first_and_unseen_reels_lead() {
        let (a, b, c) = (Uuid::from_u128(1), Uuid::from_u128(2), Uuid::from_u128(3));
        let rows = newest_first(vec![
            item(a, 5, true), // newest overall, but everything of `a` is seen
            item(a, 50, true),
            item(b, 30, false),
            item(b, 90, true),
            item(c, 10, false),
        ]);
        let reels = group_reels(rows);
        assert_eq!(
            reels.iter().map(|reel| reel.user_id).collect::<Vec<_>>(),
            vec![c, b, a],
            "unseen first, then by recency"
        );
        let b_reel = &reels[1];
        assert_eq!(b_reel.unseen(), 1);
        assert!(b_reel.items[0].0.row.occurred_at < b_reel.items[1].0.row.occurred_at, "oldest first");
        assert_eq!(b_reel.latest().row.id, b_reel.items[1].0.row.id);
        assert_eq!(reels[2].unseen(), 0);
    }

    #[test]
    fn a_reel_keeps_only_the_newest_items() {
        let user = Uuid::from_u128(7);
        let rows = newest_first((0..(MAX_REEL_ITEMS as i64 + 10)).map(|i| item(user, i, false)).collect());
        let newest = rows[0].0.row.id;
        let reels = group_reels(rows);
        assert_eq!(reels.len(), 1);
        assert_eq!(reels[0].items.len(), MAX_REEL_ITEMS);
        assert_eq!(reels[0].latest().row.id, newest);
        assert!(group_reels(Vec::new()).is_empty());
    }

    #[test]
    fn the_tray_previews_the_newest_item_with_an_image() {
        let user = Uuid::from_u128(9);
        let mut rows = newest_first(vec![item(user, 1, false), item(user, 20, true), item(user, 40, false)]);
        rows[1].0.row.image_url = Some("https://cdn.example/middle.webp".into());
        rows[2].0.row.image_url = Some("https://cdn.example/oldest.webp".into());
        let reels = group_reels(rows);
        let entry = tray_entry(&reels[0], &HashMap::new());
        assert_eq!((entry.item_count, entry.unseen_count), (3, 2));
        assert_eq!(entry.preview_image_url, "https://cdn.example/middle.webp");
        assert_eq!(entry.latest_location.as_option().unwrap().lat, 35.0);
    }
}
