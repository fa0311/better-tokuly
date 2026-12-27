//! Turf: the cells of the caller and their friends in one answer, whose cells
//! are in it, and who knows a cell best.
use crate::common;

use common::*;
use rand::RngExt as _;
use tokuly_geo::math;
use tokuly_proto::{common::BoundingBox, geo::*, identity::Audience};
use tokuly_testkit::{RpcError, TestUser};

/// A spot in the open South Pacific: no country, no town, no other test.
fn open_ocean() -> Point {
    let mut rng = rand::rng();
    (rng.random_range(-45.0..-35.0), rng.random_range(-130.0..-110.0))
}

fn around(center: Point, half_deg: f64) -> BoundingBox {
    BoundingBox {
        south_west: lat_lng((center.0 - half_deg, center.1 - half_deg)).into(),
        north_east: lat_lng((center.0 + half_deg, center.1 + half_deg)).into(),
        ..Default::default()
    }
}

async fn ask(ctx: &Ctx, viewer: &TestUser, bounds: BoundingBox, zoom: f64) -> Result<GetTurfResponse, RpcError> {
    ctx.footprints("GetTurf", viewer, &GetTurfRequest { bounds: bounds.into(), zoom, ..Default::default() }).await
}

async fn turf(ctx: &Ctx, viewer: &TestUser, center: Point, zoom: f64) -> GetTurfResponse {
    ask(ctx, viewer, around(center, 0.1), zoom).await.expect("turf")
}

/// The resolution-7 cell around `center` and `count` of the finest cells in it.
fn neighbourhood(center: Point, count: usize) -> (h3o::CellIndex, Vec<h3o::CellIndex>) {
    let parent = math::cell_at(center.0, center.1, h3o::Resolution::Seven).expect("valid coordinates");
    (parent, parent.children(math::CELL_RESOLUTION).take(count).collect())
}

/// Takes `user` to every one of `cells`, half an hour ago.
async fn walk(ctx: &Ctx, user: &TestUser, cells: &[h3o::CellIndex]) {
    let start = minutes_ago(30);
    let samples: Vec<LocationSample> = cells
        .iter()
        .zip(0..)
        .map(|(cell, i)| sample(math::cell_center(*cell), start + chrono::Duration::seconds(i * 60)))
        .collect();
    ctx.report(user, samples).await;
}

/// Who a cell names, best first.
fn best(turf: &GetTurfResponse, cell: &TurfCell) -> Vec<String> {
    cell.best.iter().map(|index| turf.friends[*index as usize].id.clone()).collect()
}

fn ids(users: &[&TestUser]) -> Vec<String> {
    users.iter().map(|user| user.id.to_string()).collect()
}

fn named(turf: &GetTurfResponse) -> Vec<String> {
    let mut named: Vec<String> = turf.friends.iter().map(|user| user.id.clone()).collect();
    named.sort();
    named
}

#[tokio::test]
async fn a_cell_names_the_friends_who_know_it_best() {
    let ctx = start().await;
    let center = open_ocean();
    let aoi = ctx.app.user("aoi").await;
    let mut friends = Vec::new();
    for handle in ["ren", "mio", "kai", "yui"] {
        let friend = ctx.app.user(handle).await;
        ctx.befriend(&aoi, &friend).await;
        friends.push(friend);
    }
    let [ren, mio, kai, yui] = &friends[..] else { unreachable!() };
    // Nobody has been here, and nobody is named.
    let nothing = turf(&ctx, &aoi, center, 15.0).await;
    assert!(nothing.cells.is_empty() && nothing.friends.is_empty() && !nothing.truncated);

    // One neighbourhood: all were in its first cell, and each in a different number of them.
    let (parent, cells) = neighbourhood(center, 9);
    for (user, count) in [(ren, 3), (mio, 9), (kai, 6), (yui, 1), (&aoi, 2)] {
        walk(&ctx, user, &cells[..count]).await;
    }
    let first = cells[0].to_string();
    let fine = turf(&ctx, &aoi, center, 15.0).await;
    assert_eq!(fine.resolution, 9);
    let cell = fine.cells.iter().find(|cell| cell.cell == first).expect("the cell all were in");
    assert_eq!(best(&fine, cell), ids(&[mio, kai, ren]), "by how much of the neighbourhood they know");
    assert_eq!((cell.mine, cell.more), (true, 1), "three are named, the fourth is a number");
    let last = fine.cells.iter().find(|cell| cell.cell == cells[8].to_string()).expect("a cell only Mio was in");
    assert_eq!((best(&fine, last), last.mine, last.more), (ids(&[mio]), false, 0));
    assert_eq!(fine.friends.len(), 3, "everyone is sent once");

    // Its parents are ordered by what each uncovered of them.
    for (zoom, resolution, id) in
        [(9.0, 7, parent.to_string()), (4.0, 5, parent.parent(h3o::Resolution::Five).expect("a parent").to_string())]
    {
        let coarse = turf(&ctx, &aoi, center, zoom).await;
        assert_eq!(coarse.resolution, resolution);
        let cell = coarse.cells.iter().find(|cell| cell.cell == id).expect("the parent");
        assert_eq!((best(&coarse, cell), cell.mine, cell.more), (ids(&[mio, kai, ren]), true, 1));
    }

    // It follows what is uncovered next, and what is deleted.
    walk(&ctx, ren, &parent.children(math::CELL_RESOLUTION).skip(20).take(12).collect::<Vec<_>>()).await;
    let coarse = turf(&ctx, &aoi, center, 9.0).await;
    let cell = coarse.cells.iter().find(|cell| cell.cell == parent.to_string()).unwrap();
    assert_eq!(best(&coarse, cell)[0], ren.id.to_string());
    let _: DeleteHistoryResponse = ctx
        .history(
            "DeleteHistory",
            ren,
            &DeleteHistoryRequest {
                from: tokuly_core::time::ts(minutes_ago(60)),
                to: tokuly_core::time::ts(minutes_ago(0)),
                include_footprints: true,
                ..Default::default()
            },
        )
        .await
        .expect("delete history");
    let coarse = turf(&ctx, &aoi, center, 9.0).await;
    let cell = coarse.cells.iter().find(|cell| cell.cell == parent.to_string()).unwrap();
    assert_eq!((best(&coarse, cell), cell.more), (ids(&[mio, kai, yui]), 0));
}

/// Turf has a friend's cells exactly when `GetCells` answers about them.
#[tokio::test]
async fn turf_shows_whose_footprints_the_viewer_sees_and_nobody_elses() {
    let ctx = start().await;
    let center = open_ocean();
    let aoi = ctx.app.user("aoi").await;
    let (ren, kai, mio, yui) =
        (ctx.app.user("ren").await, ctx.app.user("kai").await, ctx.app.user("mio").await, ctx.app.user("yui").await);
    let star = ctx.app.user("star").await;
    for friend in [&ren, &kai, &mio, &yui] {
        ctx.befriend(&aoi, friend).await;
    }
    ctx.set_privacy(&kai, |privacy| privacy.footprints_visible_to = Some(Audience::AUDIENCE_NOBODY.into())).await;
    // Open to everyone, and still no friend: turf is of friends.
    ctx.set_privacy(&star, |privacy| privacy.footprints_visible_to = Some(Audience::AUDIENCE_EVERYONE.into())).await;
    let (_, cells) = neighbourhood(center, 3);
    for user in [&aoi, &ren, &kai, &mio, &yui, &star] {
        walk(&ctx, user, &cells).await;
    }
    ctx.ghost(&mio, &[&aoi], GhostMode::GHOST_MODE_FROZEN, 0).await.unwrap();
    ctx.ghost(&yui, &[&aoi], GhostMode::GHOST_MODE_BLURRED, 0).await.unwrap();

    for zoom in [15.0, 9.0, 4.0] {
        let seen = turf(&ctx, &aoi, center, zoom).await;
        assert_eq!(named(&seen), ids(&[&ren]), "zoom {zoom}");
        assert!(seen.cells.iter().all(|cell| cell.more == 0), "nobody hidden is in a number");
    }
    for (owner, shown) in [(&ren, true), (&kai, false), (&mio, false), (&yui, false)] {
        let request = GetCellsRequest {
            user_id: owner.id.to_string(),
            bounds: around(center, 0.1).into(),
            zoom: 15.0,
            ..Default::default()
        };
        let one = ctx.footprints::<_, GetCellsResponse>("GetCells", &aoi, &request).await;
        assert_eq!(one.is_ok(), shown, "one friend's map and everybody's say the same");
    }

    // Back at once when they show themselves again; gone at once with the friendship.
    ctx.ghost(&mio, &[&aoi], GhostMode::GHOST_MODE_PRECISE, 0).await.unwrap();
    let mut both = ids(&[&ren, &mio]);
    both.sort();
    assert_eq!(named(&turf(&ctx, &aoi, center, 15.0).await), both);
    ctx.unfriend(&aoi, &ren).await;
    assert_eq!(named(&turf(&ctx, &aoi, center, 15.0).await), ids(&[&mio]));

    // Someone without friends has their own; a stranger's map says nothing of anyone.
    let own = turf(&ctx, &star, center, 15.0).await;
    assert!(own.friends.is_empty() && own.cells.len() >= 3 && own.cells.iter().all(|cell| cell.mine));
}

/// What changes after the cells were stored holds at the next read, for the
/// names and for the number of those who are not named.
#[tokio::test]
async fn whoever_stops_showing_their_footprints_is_in_no_name_and_no_number() {
    let ctx = start().await;
    let center = open_ocean();
    let aoi = ctx.app.user("aoi").await;
    let (_, cells) = neighbourhood(center, 26);
    let mut friends = Vec::new();
    // The later in the list, the better they know it. (Well apart: a walk also uncovers what lies between its cells.)
    for (handle, count) in ["ren", "mio", "kai", "yui", "sora", "nagi"].into_iter().zip((1..).step_by(5)) {
        let friend = ctx.app.user(handle).await;
        ctx.befriend(&aoi, &friend).await;
        walk(&ctx, &friend, &cells[..count]).await;
        friends.push(friend);
    }
    let [ren, mio, kai, yui, sora, nagi] = &friends[..] else { unreachable!() };
    let first = async || {
        let seen = turf(&ctx, &aoi, center, 15.0).await;
        let cell = seen.cells.iter().find(|cell| cell.cell == cells[0].to_string()).expect("the cell all were in");
        (best(&seen, cell), cell.more)
    };
    assert_eq!(first().await, (ids(&[nagi, sora, yui]), 3));

    let block = async |by: &TestUser, whom: &TestUser| {
        let request = tokuly_proto::social::BlockUserRequest { user_id: whom.id.to_string(), ..Default::default() };
        let _: tokuly_proto::social::BlockUserResponse =
            ctx.app.call("tokuly.social.v1.FriendService/BlockUser", Some(by), &request).await.expect("block");
    };
    // One who is only counted, then one who is named; blocks in both directions.
    block(ren, &aoi).await;
    assert_eq!(first().await, (ids(&[nagi, sora, yui]), 2));
    block(&aoi, nagi).await;
    assert_eq!(first().await, (ids(&[sora, yui, kai]), 1));
    ctx.set_privacy(mio, |privacy| privacy.footprints_visible_to = Some(Audience::AUDIENCE_NOBODY.into())).await;
    assert_eq!(first().await, (ids(&[sora, yui, kai]), 0));
    ctx.app.set_suspended(sora, true).await;
    assert_eq!(first().await, (ids(&[yui, kai]), 0));
}

#[tokio::test]
async fn turf_validates_and_bounds_what_is_asked() {
    let ctx = start().await;
    let aoi = ctx.app.user("aoi").await;
    let center = open_ocean();
    let missing: Result<GetTurfResponse, RpcError> =
        ctx.footprints("GetTurf", &aoi, &GetTurfRequest { zoom: 15.0, ..Default::default() }).await;
    assert_eq!(missing.unwrap_err().reason, "INVALID_BOUNDS");
    let upside_down = BoundingBox {
        south_west: lat_lng((10.0, 0.0)).into(),
        north_east: lat_lng((-10.0, 1.0)).into(),
        ..Default::default()
    };
    assert_eq!(ask(&ctx, &aoi, upside_down, 15.0).await.unwrap_err().reason, "INVALID_BOUNDS");
    // A whole ocean at the zoom of a street is read as an ocean.
    assert_eq!(ask(&ctx, &aoi, around(center, 20.0), 15.0).await.unwrap().resolution, 5);
    assert_eq!(ask(&ctx, &aoi, around(center, 0.1), f64::NAN).await.unwrap().resolution, 9);

    let nobody: Result<GetTurfResponse, RpcError> = ctx
        .app
        .call(
            "tokuly.geo.v1.FootprintService/GetTurf",
            None,
            &GetTurfRequest { bounds: around(center, 0.1).into(), zoom: 15.0, ..Default::default() },
        )
        .await;
    assert_eq!(nobody.unwrap_err().code, "unauthenticated");
}
