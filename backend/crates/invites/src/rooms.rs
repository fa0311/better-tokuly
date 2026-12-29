//! Links to rooms that ask nothing of who joins but the right to be there: one set of steps for all of them, over the
//! rules each keeps for itself ([`Rooms`]).
use std::{collections::HashMap, sync::Arc, time::Duration};

use async_trait::async_trait;
use connectrpc::ErrorCode;
use parking_lot::RwLock;
use tokuly_core::{
    Core,
    pages::ROOM_INVITE,
    prelude::*,
    subject::{SubjectInfo, SubjectResolver},
};
use tokuly_identity::users;
use tokuly_proto::{
    common::{PageInfo, SubjectType, UserSummary},
    invites as pb,
};
use tokuly_social::graph;

use crate::links::{self, Link, NewLink, Room, RoomKind};

// What a group's links have: the same numbers.
/// Open links one room may have at a time.
const MAX_OPEN: usize = 20;
/// The most uses a link can be limited to.
const MAX_USES: i32 = 1000;
/// Links that ended which whoever runs the room still sees, for who came by them.
const MAX_PAST: i64 = 20;
const MADE_PER_HOUR: u32 = 30;
/// Tries per account, and per address (a whole class sits behind one).
const PREVIEWS_PER_MINUTE: (u32, u32) = (30, 240);
const JOINS_PER_HOUR: (u32, u32) = (30, 400);

const HOUR: Duration = Duration::from_secs(3600);

/// What somebody who may invite to a room may do with its links.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum Right {
    /// Make links, and see and end their own.
    Own,
    /// They run the room: the same with everybody's.
    All,
}

/// What the page of a link shows of the room.
#[derive(Debug, Clone, Default)]
pub struct Seen {
    /// Empty where the room is not open to everyone and the viewer has no account: whom it would keep out is not known yet.
    pub title: String,
    pub people: i32,
    /// The viewer is in the room already.
    pub inside: bool,
}

/// Rooms of one kind, as the domain that keeps them answers for them.
///
/// Every refusal is the room's own, in the words it has for somebody who comes without a link: a link adds a way to be
/// invited, not a rule.
#[async_trait]
pub trait Rooms: Send + Sync + 'static {
    /// What `user_id` may do with links to the room: refused as inviting somebody by name would be.
    async fn right(&self, user_id: Uuid, room_id: Uuid) -> AppResult<Right>;

    /// Those of `makers` who may invite to the room now: whose links work. Nobody, when the room is over.
    async fn may_invite(&self, room_id: Uuid, makers: &[Uuid]) -> AppResult<Vec<Uuid>>;

    /// The room as the page of `link` shows it, refused as [`Rooms::admit`] would.
    async fn seen(&self, link: &Link, viewer: Option<Uuid>) -> AppResult<Seen>;

    /// Lets `user_id` in as if the link's creator had invited them, and takes a use of it in the same transaction
    /// ([`links::take`]; `INVITE_INVALID` when it is not open any more).
    async fn admit(&self, link: &Link, user_id: Uuid) -> AppResult<()>;
}

struct Inner {
    core: Core,
    rooms: RwLock<HashMap<RoomKind, Arc<dyn Rooms>>>,
}

/// `RoomInviteService`, over the rooms registered with it. Cheap to clone.
#[derive(Clone)]
pub struct Invites(Arc<Inner>);

impl Invites {
    pub fn new(core: Core) -> Self {
        let invites = Self(Arc::new(Inner { core, rooms: RwLock::default() }));
        invites
            .0
            .core
            .subjects
            .register(SubjectType::SUBJECT_TYPE_ROOM_INVITE, Arc::new(InviteSubjects(invites.clone())));
        invites
    }

    /// Links lead to rooms of this kind from now on.
    pub fn lead_to(&self, kind: RoomKind, rooms: Arc<dyn Rooms>) {
        self.0.rooms.write().insert(kind, rooms);
    }

    /// Registers the service on the Connect router.
    pub fn register(&self, router: connectrpc::Router) -> connectrpc::Router {
        use tokuly_proto::invites::RoomInviteServiceExt;
        Arc::new(self.clone()).register(router)
    }

    fn rooms(&self, kind: RoomKind) -> AppResult<Arc<dyn Rooms>> {
        self.0.rooms.read().get(&kind).cloned().ok_or_else(links::invalid)
    }

    fn proto(&self, link: &Link, active: bool, creator: UserSummary) -> AppResult<pb::RoomInvite> {
        Ok(pb::RoomInvite {
            id: link.id.to_string(),
            room: room_proto(link.room()?)?.into(),
            code: link.code.clone(),
            url: self.0.core.web_url(&ROOM_INVITE.path(&link.code)),
            creator: creator.into(),
            expires_at: opt_ts(link.expires_at),
            max_uses: link.max_uses,
            use_count: link.use_count,
            created_at: ts(link.created_at),
            active,
            ..Default::default()
        })
    }

    /// Those of `makers` whose links to the room work: they may invite, and their account is not suspended.
    async fn standing(&self, room: Room, makers: &[Uuid]) -> AppResult<Vec<Uuid>> {
        if makers.is_empty() {
            return Ok(Vec::new());
        }
        let may = self.rooms(room.kind)?.may_invite(room.id, makers).await?;
        users::filter_active(&self.0.core, &may).await
    }

    /// The open links of a room whose makers may still invite, newest first.
    async fn working(&self, room: Room, maker: Option<Uuid>) -> AppResult<(Vec<Link>, Vec<Uuid>)> {
        let mut open = links::open(&self.0.core.db, room, maker).await?;
        let standing = self.standing(room, &open.iter().map(|link| link.created_by).collect::<Vec<_>>()).await?;
        open.retain(|link| standing.contains(&link.created_by));
        Ok((open, standing))
    }

    pub(crate) async fn create(
        &self,
        user_id: Uuid,
        room: Room,
        seconds: i32,
        max_uses: i32,
    ) -> AppResult<pb::RoomInvite> {
        self.rooms(room.kind)?.right(user_id, room.id).await?;
        let new = NewLink::new(user_id, seconds, max_uses, MAX_USES)?;
        self.limit_making(user_id).await?;
        let standing = self.working(room, None).await?.1;
        let mut tx = self.0.core.db.begin().await?;
        lock_links(&mut tx, room).await?;
        let open = links::open(&mut *tx, room, None).await?;
        let working = |link: &&Link| link.created_by == user_id || standing.contains(&link.created_by);
        if open.iter().filter(working).count() >= MAX_OPEN {
            return Err(links::too_many());
        }
        let link = links::make(&mut tx, room, &new).await?;
        tx.commit().await?;
        self.made(room, link, user_id).await
    }

    pub(crate) async fn reset(&self, user_id: Uuid, room: Room, link_id: Uuid) -> AppResult<pb::RoomInvite> {
        let right = self.rooms(room.kind)?.right(user_id, room.id).await?;
        self.limit_making(user_id).await?;
        // A link whose maker may not invite any more has stopped working: there is nothing to put another in place of.
        let old = links::by_id(&self.0.core.db, room.kind, link_id).await?.filter(|link| link.room_id == room.id);
        let old = old.ok_or_else(links::invalid)?;
        if self.standing(room, &[old.created_by]).await?.is_empty() {
            return Err(links::invalid());
        }
        let mut tx = self.0.core.db.begin().await?;
        lock_links(&mut tx, room).await?;
        let link = links::replace(&mut tx, room, link_id, own(right, user_id), user_id).await?;
        let link = link.ok_or_else(links::invalid)?;
        tx.commit().await?;
        self.made(room, link, user_id).await
    }

    /// The answer to a link just made. A right taken away while it was being made ended the links there were, not this one:
    /// it is asked once more, or the link would work again on the day the right came back.
    async fn made(&self, room: Room, link: Link, maker: Uuid) -> AppResult<pb::RoomInvite> {
        if self.standing(room, &[maker]).await?.is_empty() {
            links::end(&self.0.core.db, room, link.id, None).await?;
            self.rooms(room.kind)?.right(maker, room.id).await?;
            return Err(links::invalid());
        }
        self.proto(&link, true, tokuly_identity::summary(&self.0.core, maker).await?)
    }

    async fn limit_making(&self, user_id: Uuid) -> AppResult<()> {
        self.0.core.cache.rate_limit(limits::INVITES_MAKE, user_id, MADE_PER_HOUR, HOUR).await
    }

    pub(crate) async fn list(&self, user_id: Uuid, room: Room) -> AppResult<Vec<pb::RoomInvite>> {
        let right = self.rooms(room.kind)?.right(user_id, room.id).await?;
        let (working, standing) = self.working(room, own(right, user_id)).await?;
        let past = match right {
            Right::All => links::past(&self.0.core.db, room, &standing, MAX_PAST).await?,
            Right::Own => Vec::new(),
        };
        let makers: Vec<Uuid> = working.iter().chain(&past).map(|link| link.created_by).collect();
        let people = tokuly_identity::summaries(&self.0.core, &makers).await?;
        let shown = |links: Vec<Link>, active: bool| {
            links
                .into_iter()
                .map(|link| self.proto(&link, active, users::pick(&people, link.created_by)))
                .collect::<AppResult<Vec<_>>>()
        };
        Ok([shown(working, true)?, shown(past, false)?].concat())
    }

    pub(crate) async fn revoke(&self, user_id: Uuid, room: Room, link_id: Uuid) -> AppResult<()> {
        let right = self.rooms(room.kind)?.right(user_id, room.id).await?;
        // Somebody else's link is not told apart from none.
        if links::end(&self.0.core.db, room, link_id, own(right, user_id)).await? {
            Ok(())
        } else {
            Err(links::invalid())
        }
    }

    pub(crate) async fn uses(
        &self,
        user_id: Uuid,
        room: Room,
        link_id: Uuid,
        page: &Page,
    ) -> AppResult<(Vec<pb::RoomInviteUse>, PageInfo)> {
        let right = self.rooms(room.kind)?.right(user_id, room.id).await?;
        let db = &self.0.core.db;
        let link = links::by_id(db, room.kind, link_id).await?;
        if !link.is_some_and(|link| link.room_id == room.id && (right == Right::All || link.created_by == user_id)) {
            return Err(links::invalid());
        }
        let mut rows = links::uses(db, link_id, page.decode()?, page.fetch()).await?;
        let info = page.finish(&mut rows, |(id, at)| (*at, *id));
        let people =
            tokuly_identity::summaries(&self.0.core, &rows.iter().map(|(id, _)| *id).collect::<Vec<_>>()).await?;
        let uses = rows
            .into_iter()
            .map(|(id, at)| pb::RoomInviteUse {
                user: users::pick(&people, id).into(),
                joined_at: ts(at),
                ..Default::default()
            })
            .collect();
        Ok((uses, info))
    }

    /// Whether the code is one of a group's, which has a page and an API of its own: the links of hangouts were made with
    /// the address of the others.
    async fn is_group(&self, code: &str) -> AppResult<bool> {
        Ok(links::by_code(&self.0.core.db, &[RoomKind::Group], code).await?.is_some())
    }

    /// The link with this code, for `viewer`: it works, and there is no block between them and whoever made it.
    async fn find(&self, viewer: Option<Uuid>, code: &str) -> AppResult<(Link, Room, Arc<dyn Rooms>)> {
        let kinds: Vec<RoomKind> = self.0.rooms.read().keys().copied().collect();
        let link = links::by_code(&self.0.core.db, &kinds, code).await?.filter(|link| link.open);
        let link = link.ok_or_else(links::invalid)?;
        let room = link.room()?;
        if self.standing(room, &[link.created_by]).await?.is_empty() {
            return Err(links::invalid());
        }
        if let Some(viewer) = viewer
            && graph::is_blocked_either(&self.0.core, viewer, link.created_by).await?
        {
            return Err(links::invalid());
        }
        let rooms = self.rooms(room.kind)?;
        Ok((link, room, rooms))
    }

    /// One try of an account or, without one, of an address: codes are found only by trying, so the tries are few for both.
    async fn limit_tries(
        &self,
        limit: Limit,
        viewer: Option<Uuid>,
        ip: &str,
        (own, address): (u32, u32),
        window: Duration,
    ) -> AppResult<()> {
        let cache = &self.0.core.cache;
        if let Some(viewer) = viewer {
            cache.rate_limit(limit, viewer, own, window).await?;
        }
        cache.rate_limit(limit, format!("address:{ip}"), address, window).await
    }

    pub(crate) async fn preview(
        &self,
        auth: Option<&AuthContext>,
        ip: &str,
        code: &str,
    ) -> AppResult<pb::PreviewRoomInviteResponse> {
        let viewer = auth.map(|auth| auth.user_id);
        self.limit_tries(limits::INVITES_PREVIEW, viewer, ip, PREVIEWS_PER_MINUTE, Duration::from_secs(60)).await?;
        if self.is_group(code).await? {
            return Ok(pb::PreviewRoomInviteResponse { group: true, ..Default::default() });
        }
        let (link, room, rooms) = self.find(viewer, code).await?;
        if let Some(auth) = auth {
            auth.ensure_scope(&scope(room.kind, "read"))?;
        }
        let seen = rooms.seen(&link, viewer).await?;
        let room = room_proto(room)?;
        Ok(pb::PreviewRoomInviteResponse {
            kind: room.kind,
            inviter: tokuly_identity::summary(&self.0.core, link.created_by).await?.into(),
            title: seen.title,
            people_count: seen.people,
            room: seen.inside.then_some(room).into(),
            ..Default::default()
        })
    }

    pub(crate) async fn join(&self, auth: &AuthContext, ip: &str, code: &str) -> AppResult<pb::Room> {
        let user_id = auth.user_id;
        self.limit_tries(limits::INVITES_JOIN, Some(user_id), ip, JOINS_PER_HOUR, HOUR).await?;
        let (link, room, rooms) = self.find(Some(user_id), code).await?;
        auth.ensure_scope(&scope(room.kind, "write"))?;
        if !rooms.seen(&link, Some(user_id)).await?.inside {
            rooms.admit(&link, user_id).await?;
        }
        room_proto(room)
    }
}

/// Whose links somebody with this right sees and ends: everybody's (`None`) or their own.
fn own(right: Right, user_id: Uuid) -> Option<Uuid> {
    (right == Right::Own).then_some(user_id)
}

/// Makes the changes to a room's links wait for each other, so that their number holds.
async fn lock_links(conn: &mut sqlx::PgConnection, room: Room) -> AppResult<()> {
    sqlx::query("SELECT pg_advisory_xact_lock(hashtextextended($1, 0))")
        .bind(format!("invites:{}:{}", room.kind as i16, room.id.simple()))
        .execute(conn)
        .await?;
    Ok(())
}

/// The scope a token needs to `may` (`read`, `write`) with rooms of a kind: the one of the domain that keeps them.
pub(crate) fn scope(kind: RoomKind, may: &str) -> String {
    let domain = match kind {
        RoomKind::Group => "chat",
        RoomKind::Community => "community",
        RoomKind::Space => "spaces",
        RoomKind::StudyRoom => "school",
    };
    format!("{domain}:{may}")
}

pub(crate) fn room_of(room: &pb::Room) -> AppResult<Room> {
    let kind = match room.kind.as_known() {
        Some(pb::RoomKind::ROOM_KIND_SPACE) => RoomKind::Space,
        Some(pb::RoomKind::ROOM_KIND_STUDY_ROOM) => RoomKind::StudyRoom,
        _ => return Err(AppError::invalid("INVALID_ROOM_KIND", "unknown kind of room")),
    };
    Ok(Room::new(kind, parse_id(&room.id)?))
}

fn room_proto(room: Room) -> AppResult<pb::Room> {
    let kind = match room.kind {
        RoomKind::Space => pb::RoomKind::ROOM_KIND_SPACE,
        RoomKind::StudyRoom => pb::RoomKind::ROOM_KIND_STUDY_ROOM,
        // Their links are found by their own API only.
        RoomKind::Group | RoomKind::Community => return Err(links::invalid()),
    };
    Ok(pb::Room { kind: kind.into(), id: room.id.to_string(), ..Default::default() })
}

/// `SUBJECT_TYPE_ROOM_INVITE`: a link by its code, for the card of a link to it. It shows what the link's page shows and
/// to the same people: nothing to whoever it would not let in.
struct InviteSubjects(Invites);

#[async_trait]
impl SubjectResolver for InviteSubjects {
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        if self.0.is_group(id).await? {
            let group = self.0.0.core.subjects.resolve(SubjectType::SUBJECT_TYPE_GROUP_INVITE, id, viewer).await;
            return match group {
                Ok(group) => Ok(Some(group)),
                Err(error) if error.is_not_found() => Ok(None),
                Err(error) => Err(error),
            };
        }
        let found = async {
            let (link, _, rooms) = self.0.find(viewer, id).await?;
            let seen = rooms.seen(&link, viewer).await?;
            AppResult::Ok((link, seen))
        };
        let (link, seen) = match found.await {
            Ok((_, seen)) if seen.title.is_empty() => return Ok(None),
            Ok(found) => found,
            Err(error)
                if matches!(
                    error.code,
                    ErrorCode::NotFound | ErrorCode::PermissionDenied | ErrorCode::FailedPrecondition
                ) =>
            {
                return Ok(None);
            }
            Err(error) => return Err(error),
        };
        Ok(Some(SubjectInfo {
            id: link.id,
            owner_id: link.created_by,
            title: seen.title,
            path: ROOM_INVITE.path(&link.code),
            image_url: None,
            interactions_enabled: false,
            // People talk in the room.
            own_replies: true,
        }))
    }

    /// A link is not reported: rooms and accounts are.
    async fn resolve_for_report(&self, _id: &str, _viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        Ok(None)
    }
}
