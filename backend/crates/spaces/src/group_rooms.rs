//! The voice room of a group chat (たまり場): open whenever somebody is inside, and everyone inside may talk.
//!
//! The group is the chat domain's: who is in it, who owns it and how it is called is asked there every time
//! (`tokuly_chat`), and nothing of it is copied here. This domain keeps the room under the group's ID (`group_rooms`,
//! made when it is first of use), who is inside (`group_room_presence`) and who silenced it (`group_room_mutes`). A room
//! has no public topic: members hear of it on their own realtime subject.
//!
//! What stays is what a report needs: who left the group or was asked and did not come (`group_room_people`), and the
//! room of a group that is gone (`ended_at`), both for `TOKULY_SPACES_EVIDENCE_DAYS`. A moderator who takes a room down
//! closes it (`taken_down_at`) and nothing else; the reversal opens it again.
use std::collections::HashMap;

use tokuly_chat::{
    GroupName,
    events::{GroupEnded, InvitationEnded, MemberLeft},
};
use tokuly_core::{
    outbound,
    prelude::*,
    takedown::{self, Kept, Restored},
};
use tokuly_identity::users;
use tokuly_proto::{
    common::{PageInfo, SubjectType, UserSummary},
    spaces as pb,
};
use tokuly_social::{InteractionKind, graph};

use crate::{
    Spaces,
    audio::GROUP_ROOM_ROLE,
    limits::Limit,
    model::{GROUP_ROOM, GroupRoomRow, Venue},
    notices,
    rooms::{Tx, ensure_nowhere_else, lock_presence},
};

/// A room that is closed keeps its row, marked.
pub(crate) const KEPT: &[Kept] =
    &[Kept { marked: true, ..Kept::content("spaces", "group_rooms", SubjectType::SUBJECT_TYPE_SPACE) }];

/// A group the caller is not in, as the chat domain says it.
pub(crate) fn group_not_found() -> AppError {
    AppError::not_found("CONVERSATION_NOT_FOUND", "group not found")
}

fn room_closed() -> AppError {
    AppError::precondition("GROUP_ROOM_CLOSED", "a moderator closed this room")
}

/// Position in the list of rooms: open ones first, then by last use.
#[derive(Debug, Clone, Copy, PartialEq, PartialOrd, serde::Serialize, serde::Deserialize)]
struct ListCursor(bool, Time, Uuid);

/// Makes sure that a group's room has its row. Whether there is such a group is the caller's to know.
pub(crate) async fn ensure_room(conn: impl sqlx::PgExecutor<'_>, group_id: Uuid) -> AppResult<()> {
    sqlx::query("INSERT INTO group_rooms (id) VALUES ($1) ON CONFLICT (id) DO NOTHING")
        .bind(group_id)
        .execute(conn)
        .await?;
    Ok(())
}

/// Locks a group's room for the rest of the transaction, closed or on record too; `None` when it has no row.
pub(crate) async fn lock_room(tx: &mut Tx<'_>, group_id: Uuid) -> AppResult<Option<GroupRoomRow>> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT {GROUP_ROOM} FROM group_rooms g WHERE g.id = $1 FOR UPDATE"
    )))
    .bind(group_id)
    .fetch_optional(&mut **tx)
    .await?)
}

/// Notes that somebody came or went just now. Returns the room as it is now.
async fn recount(tx: &mut Tx<'_>, group_id: Uuid) -> AppResult<GroupRoomRow> {
    Ok(sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "UPDATE group_rooms g SET last_active_at = now(),
             inside_count = (SELECT count(*) FROM group_room_presence p WHERE p.group_id = g.id)::int
         WHERE g.id = $1 RETURNING {GROUP_ROOM}"
    )))
    .bind(group_id)
    .fetch_one(&mut **tx)
    .await?)
}

/// People who are in the group no more, or were asked and did not come: they may report its room for a while.
async fn remember(tx: &mut Tx<'_>, group_id: Uuid, user_ids: &[Uuid]) -> AppResult<()> {
    sqlx::query(
        "INSERT INTO group_room_people (group_id, user_id)
         SELECT $1, u.id FROM users u WHERE u.id = ANY($2) AND u.deleted_at IS NULL
         ON CONFLICT (group_id, user_id) DO UPDATE SET left_at = now()",
    )
    .bind(group_id)
    .bind(user_ids)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// People who just left a voice room, and what is left of it.
#[derive(Debug, Clone)]
pub(crate) struct Vacated {
    /// The room after they left.
    pub room: GroupRoomRow,
    /// Who left, with when they had entered.
    pub gone: Vec<(Uuid, Time)>,
    /// Who is still inside, with when they entered.
    pub staying: Vec<(Uuid, Time)>,
}

/// Takes people out of a voice room (`None`: everybody), inside the transaction that holds its lock. `None` when none of
/// them was inside. Follow the commit with [`Spaces::after_vacate`].
pub(crate) async fn vacate(tx: &mut Tx<'_>, group_id: Uuid, user_ids: Option<&[Uuid]>) -> AppResult<Option<Vacated>> {
    let gone: Vec<(Uuid, Time)> = sqlx::query_as(
        "DELETE FROM group_room_presence WHERE group_id = $1 AND ($2::uuid[] IS NULL OR user_id = ANY($2))
         RETURNING user_id, joined_at",
    )
    .bind(group_id)
    .bind(user_ids)
    .fetch_all(&mut **tx)
    .await?;
    if gone.is_empty() {
        return Ok(None);
    }
    let staying: Vec<(Uuid, Time)> =
        sqlx::query_as("SELECT user_id, joined_at FROM group_room_presence WHERE group_id = $1")
            .bind(group_id)
            .fetch_all(&mut **tx)
            .await?;
    let room = recount(tx, group_id).await?;
    Ok(Some(Vacated { room, gone, staying }))
}

impl Spaces {
    /// The group, for whoever is in it (`true`) or was asked into it (`false`); `CONVERSATION_NOT_FOUND` for everyone
    /// else.
    async fn group_seen_by(&self, user_id: Uuid, group_id: Uuid) -> AppResult<(GroupName, bool)> {
        let core = &self.core;
        let member = self.is_member(group_id, user_id).await?;
        if !member && !tokuly_chat::is_asked(core, group_id, user_id).await? {
            return Err(group_not_found());
        }
        let group = tokuly_chat::group_names(core, &[group_id]).await?.remove(&group_id).ok_or_else(group_not_found)?;
        Ok((group, member))
    }

    pub(crate) async fn is_member(&self, group_id: Uuid, user_id: Uuid) -> AppResult<bool> {
        let mut conn = self.core.db.acquire().await?;
        Ok(!tokuly_chat::of_these_in_group(&mut conn, group_id, &[user_id]).await?.is_empty())
    }

    async fn my_group(&self, user_id: Uuid, group_id: Uuid) -> AppResult<GroupName> {
        match self.group_seen_by(user_id, group_id).await? {
            (group, true) => Ok(group),
            _ => Err(group_not_found()),
        }
    }

    // ───────────────────────────── reading ─────────────────────────────

    /// The rooms of these groups, in the order given; `viewer` fills in their own mute.
    async fn render_group_rooms(
        &self,
        groups: &[(Uuid, GroupName)],
        viewer: Option<Uuid>,
    ) -> AppResult<Vec<pb::GroupRoom>> {
        if groups.is_empty() {
            return Ok(Vec::new());
        }
        let db = &self.core.db;
        let ids: Vec<Uuid> = groups.iter().map(|(id, _)| *id).collect();
        let rooms = self.group_rooms(&ids).await?;
        let inside: Vec<(Uuid, Uuid, Time)> = sqlx::query_as(
            "SELECT group_id, user_id, joined_at FROM group_room_presence WHERE group_id = ANY($1)
             ORDER BY group_id, joined_at, user_id",
        )
        .bind(&ids)
        .fetch_all(db)
        .await?;
        let muted: Vec<Uuid> = sqlx::query_scalar(
            "SELECT group_id FROM group_room_mutes
             WHERE group_id = ANY($1) AND user_id = $2 AND (muted_until IS NULL OR muted_until > now())",
        )
        .bind(&ids)
        .bind(viewer)
        .fetch_all(db)
        .await?;
        let people: Vec<Uuid> = inside.iter().map(|(_, user_id, _)| *user_id).collect();
        let people = tokuly_identity::summaries(&self.core, &people).await?;
        Ok(groups
            .iter()
            .map(|(id, group)| {
                let room = rooms.get(id);
                pb::GroupRoom {
                    group_id: id.to_string(),
                    name: group.name.clone(),
                    icon: group.icon.clone().into(),
                    emoji: group.emoji.clone(),
                    member_count: group.member_count,
                    inside: inside
                        .iter()
                        .filter(|(group_id, ..)| group_id == id)
                        .map(|(_, user_id, since)| pb::GroupRoomPerson {
                            user: users::pick(&people, *user_id).into(),
                            since: ts(*since),
                            ..Default::default()
                        })
                        .collect(),
                    last_active_at: opt_ts(room.and_then(|room| room.last_active_at)),
                    closed: room.is_some_and(GroupRoomRow::is_closed),
                    muted: muted.contains(id),
                    ..Default::default()
                }
            })
            .collect())
    }

    async fn render_group_room(
        &self,
        group_id: Uuid,
        group: GroupName,
        viewer: Option<Uuid>,
    ) -> AppResult<pb::GroupRoom> {
        let mut rendered = self.render_group_rooms(&[(group_id, group)], viewer).await?;
        rendered.pop().ok_or_else(group_not_found)
    }

    /// The rows of these groups' rooms; a group whose room was never of use has none.
    pub(crate) async fn group_rooms(&self, group_ids: &[Uuid]) -> AppResult<HashMap<Uuid, GroupRoomRow>> {
        let rows: Vec<GroupRoomRow> =
            sqlx::query_as(sqlx::AssertSqlSafe(format!("SELECT {GROUP_ROOM} FROM group_rooms g WHERE g.id = ANY($1)")))
                .bind(group_ids)
                .fetch_all(&self.core.db)
                .await?;
        Ok(rows.into_iter().map(|row| (row.id, row)).collect())
    }

    /// The room as `user_id`, in the group or asked into it, sees it.
    pub(crate) async fn group_room_for(&self, user_id: Uuid, group_id: Uuid) -> AppResult<pb::GroupRoom> {
        let (group, _) = self.group_seen_by(user_id, group_id).await?;
        self.render_group_room(group_id, group, Some(user_id)).await
    }

    /// The rooms of the caller's groups: open ones first, then the most recently used; those never used by when the
    /// caller joined the group.
    pub(crate) async fn list_group_rooms(
        &self,
        user_id: Uuid,
        page: &Page,
    ) -> AppResult<(Vec<pb::GroupRoom>, PageInfo)> {
        let groups = tokuly_chat::groups_of(&self.core, user_id).await?;
        let ids: Vec<Uuid> = groups.iter().map(|group| group.conversation_id).collect();
        let rooms = self.group_rooms(&ids).await?;
        let mut places: Vec<ListCursor> = groups
            .iter()
            .map(|group| {
                let room = rooms.get(&group.conversation_id);
                let used = room.and_then(|room| room.last_active_at).unwrap_or(group.joined_at);
                ListCursor(room.is_some_and(|room| room.inside_count > 0), used, group.conversation_id)
            })
            .collect();
        places.sort_by(|a, b| b.partial_cmp(a).unwrap_or(std::cmp::Ordering::Equal));
        if let Some(after) = page.decode::<ListCursor>()? {
            places.retain(|place| *place < after);
        }
        places.truncate(page.fetch() as usize);
        let info = page.finish(&mut places, |place| *place);
        let ids: Vec<Uuid> = places.iter().map(|place| place.2).collect();
        let mut names = tokuly_chat::group_names(&self.core, &ids).await?;
        let listed: Vec<(Uuid, GroupName)> =
            ids.into_iter().filter_map(|id| names.remove(&id).map(|group| (id, group))).collect();
        Ok((self.render_group_rooms(&listed, Some(user_id)).await?, info))
    }

    // ───────────────────────────── the voice ─────────────────────────────

    /// Enters a group's voice room. Whoever is inside already gets fresh credentials.
    pub(crate) async fn join_group_room(
        &self,
        user_id: Uuid,
        group_id: Uuid,
    ) -> AppResult<(pb::GroupRoom, pb::AudioCredentials)> {
        let core = &self.core;
        let group = self.my_group(user_id, group_id).await?;
        if self.group_rooms(&[group_id]).await?.get(&group_id).is_some_and(GroupRoomRow::is_closed) {
            return Err(room_closed());
        }
        self.require_audio()?;
        self.limit(Limit::Enter, user_id).await?;
        // Fetched before the room is locked: while the transaction holds its locks it runs on its own connection only.
        let who = tokuly_identity::summary(core, user_id).await?;
        let friends = graph::friend_ids(core, user_id).await?;
        let venue = Venue::Group(group_id);
        self.open_room(venue).await?;
        ensure_room(&core.db, group_id).await?;

        let enter = || async {
            let mut tx = core.db.begin().await?;
            lock_presence(&mut tx, user_id).await?;
            let room = lock_room(&mut tx, group_id).await?.ok_or_else(group_not_found)?;
            // Whoever leaves the group from here on is taken out by its event, which waits for this lock.
            if room.ended_at.is_some()
                || tokuly_chat::of_these_in_group(&mut tx, group_id, &[user_id]).await?.is_empty()
            {
                return Err(group_not_found());
            }
            if room.is_closed() {
                return Err(room_closed());
            }
            // One room at a time.
            ensure_nowhere_else(&mut tx, user_id, venue).await?;
            // Coming in again (a reconnect, another device) is a sign of life.
            let entered: bool = sqlx::query_scalar(
                "INSERT INTO group_room_presence (group_id, user_id) VALUES ($1, $2)
                 ON CONFLICT (group_id, user_id) DO UPDATE SET seen_at = now(), missing_since = NULL
                 RETURNING (xmax = 0)",
            )
            .bind(group_id)
            .bind(user_id)
            .fetch_one(&mut *tx)
            .await?;
            let room = recount(&mut tx, group_id).await?;
            if entered {
                let quiet_until =
                    room.last_announced_at.map(|at| at + chrono::Duration::seconds(self.cfg.hangout_announce_seconds));
                if room.inside_count == 1 && quiet_until.is_none_or(|until| until <= now()) {
                    self.announce_open(&mut tx, group_id, &group, user_id, &who, &friends).await?;
                }
            }
            tx.commit().await?;
            Ok((room, entered))
        };
        let (room, entered) = self.entering(user_id, venue, enter).await?;
        if entered {
            self.push_presence(&room, user_id, true).await;
        }
        let credentials = self.credentials(venue, user_id, &notices::name_of(&who), GROUP_ROOM_ROLE)?;
        Ok((self.render_group_room(group_id, group, Some(user_id)).await?, credentials))
    }

    /// Tells the members who are friends of the first person inside that the room is open, except those who silenced it.
    /// The notify domain applies per-friend mutes and quiet hours on top.
    async fn announce_open(
        &self,
        tx: &mut Tx<'_>,
        group_id: Uuid,
        group: &GroupName,
        user_id: Uuid,
        who: &UserSummary,
        friends: &[Uuid],
    ) -> AppResult<()> {
        let mut recipients = tokuly_chat::of_these_in_group(&mut *tx, group_id, friends).await?;
        let muted: Vec<Uuid> = sqlx::query_scalar(
            "SELECT user_id FROM group_room_mutes WHERE group_id = $1 AND (muted_until IS NULL OR muted_until > now())",
        )
        .bind(group_id)
        .fetch_all(&mut **tx)
        .await?;
        recipients.retain(|id| *id != user_id && !muted.contains(id));
        if recipients.is_empty() {
            return Ok(());
        }
        sqlx::query("UPDATE group_rooms SET last_announced_at = now() WHERE id = $1")
            .bind(group_id)
            .execute(&mut **tx)
            .await?;
        for recipient in recipients {
            outbound::notify(&mut **tx, &notices::group_room_joined(recipient, who, user_id, group_id, group)).await?;
        }
        Ok(())
    }

    /// Leaves the voice; the caller stays in the group.
    pub(crate) async fn leave_group_room(&self, user_id: Uuid, group_id: Uuid) -> AppResult<()> {
        self.my_group(user_id, group_id).await?;
        self.take_out_of_group_room(group_id, &[user_id], true).await?;
        Ok(())
    }

    /// Takes people out of a group's voice room and tells the members. `disconnect` also removes them from LiveKit (not
    /// needed for people whose connection is gone already). Returns who actually was inside.
    pub(crate) async fn take_out_of_group_room(
        &self,
        group_id: Uuid,
        user_ids: &[Uuid],
        disconnect: bool,
    ) -> AppResult<Vec<Uuid>> {
        let mut tx = self.core.db.begin().await?;
        if lock_room(&mut tx, group_id).await?.is_none() {
            return Ok(Vec::new());
        }
        let Some(vacated) = vacate(&mut tx, group_id, Some(user_ids)).await? else { return Ok(Vec::new()) };
        tx.commit().await?;
        self.after_vacate(&vacated, disconnect).await;
        Ok(vacated.gone.into_iter().map(|(user_id, _)| user_id).collect())
    }

    /// Silences or restores "someone is inside".
    pub(crate) async fn mute_group_room(&self, user_id: Uuid, group_id: Uuid, muted: bool) -> AppResult<pb::GroupRoom> {
        let group = self.my_group(user_id, group_id).await?;
        let change = if muted {
            "INSERT INTO group_room_mutes (group_id, user_id) VALUES ($1, $2)
             ON CONFLICT (group_id, user_id) DO UPDATE SET muted_until = NULL"
        } else {
            "DELETE FROM group_room_mutes WHERE group_id = $1 AND user_id = $2"
        };
        sqlx::query(change).bind(group_id).bind(user_id).execute(&self.core.db).await?;
        self.render_group_room(group_id, group, Some(user_id)).await
    }

    /// What follows people leaving a voice room, once that is committed: the members see them go, LiveKit disconnects
    /// them (`disconnect`), and the time they spent with the others counts for the friendships.
    pub(crate) async fn after_vacate(&self, vacated: &Vacated, disconnect: bool) {
        let venue = Venue::Group(vacated.room.id);
        for (user_id, _) in &vacated.gone {
            self.push_presence(&vacated.room, *user_id, false).await;
            if disconnect {
                self.kick(venue, *user_id).await;
            }
        }
        self.record_time_together(&vacated.gone, &vacated.staying).await;
    }

    /// Reports the time people spent in a room together to the best-friend ranking, as time on a call. Each pair is
    /// counted once, when the first of the two leaves.
    async fn record_time_together(&self, gone: &[(Uuid, Time)], staying: &[(Uuid, Time)]) {
        let now = now();
        let minutes = |a: Time, b: Time| ((now - a.max(b)).num_seconds() / 60).clamp(0, i64::from(i32::MAX)) as i32;
        for (index, (leaver, since)) in gone.iter().enumerate() {
            for (other, other_since) in staying.iter().chain(&gone[index + 1..]) {
                let together = minutes(*since, *other_since);
                if together == 0 {
                    continue;
                }
                // Ignored unless the two are friends.
                if let Err(e) =
                    graph::record_interaction(&self.core, *leaver, *other, InteractionKind::Call, together).await
                {
                    tracing::warn!(error = %e, "time in a group's room could not be reported");
                }
            }
        }
    }

    // ───────────────────────────── realtime ─────────────────────────────

    /// Tells the members that someone entered or left the voice.
    async fn push_presence(&self, room: &GroupRoomRow, user_id: Uuid, inside: bool) {
        let pushed: AppResult<()> = async {
            let presence = pb::GroupRoomPresence {
                group_id: room.id.to_string(),
                user: tokuly_identity::summary(&self.core, user_id).await?.into(),
                inside,
                inside_count: room.inside_count,
                ..Default::default()
            };
            let mut members = tokuly_chat::group_member_ids(&self.core, room.id).await?;
            if !members.contains(&user_id) {
                // Someone who was just removed still learns that they are out.
                members.push(user_id);
            }
            self.push_users(members, presence).await;
            Ok(())
        }
        .await;
        if let Err(e) = pushed {
            tracing::warn!(group_id = %room.id, error = %e, "group room presence push failed");
        }
    }

    /// Tells the members how the room is now.
    async fn push_group_room(&self, group_id: Uuid) {
        let pushed: AppResult<()> = async {
            let core = &self.core;
            let Some(group) = tokuly_chat::group_names(core, &[group_id]).await?.remove(&group_id) else {
                return Ok(());
            };
            let room = self.render_group_room(group_id, group, None).await?;
            let members = tokuly_chat::group_member_ids(core, group_id).await?;
            self.push_users(members, pb::GroupRoomUpdated { room: room.into(), ..Default::default() }).await;
            Ok(())
        }
        .await;
        if let Err(e) = pushed {
            tracing::warn!(%group_id, error = %e, "group room push failed");
        }
    }

    // ───────────────────────────── what the group's events change ─────────────────────────────

    /// `chat.conversation.created` of a group that asks people in (たまり場): its room is there from the start, so that
    /// whoever was asked can report it.
    pub(crate) async fn on_group_made(&self, group_id: Uuid) -> AppResult<()> {
        if tokuly_chat::group_names(&self.core, &[group_id]).await?.contains_key(&group_id) {
            ensure_room(&self.core.db, group_id).await?;
        }
        Ok(())
    }

    /// `chat.member.left`: they are out of the voice as well, unless they are back in the group by now.
    pub(crate) async fn on_member_left(&self, left: MemberLeft) -> AppResult<()> {
        let (group_id, user_id) = (left.conversation_id, left.user_id);
        let mut tx = self.core.db.begin().await?;
        let room = lock_room(&mut tx, group_id).await?;
        if !tokuly_chat::of_these_in_group(&mut tx, group_id, &[user_id]).await?.is_empty() {
            return Ok(());
        }
        sqlx::query("DELETE FROM group_room_mutes WHERE group_id = $1 AND user_id = $2")
            .bind(group_id)
            .bind(user_id)
            .execute(&mut *tx)
            .await?;
        let mut vacated = None;
        if room.is_some_and(|room| room.ended_at.is_none()) {
            vacated = vacate(&mut tx, group_id, Some(&[user_id])).await?;
            remember(&mut tx, group_id, &[user_id]).await?;
        }
        tx.commit().await?;
        if let Some(vacated) = &vacated {
            self.after_vacate(vacated, true).await;
        }
        Ok(())
    }

    /// `chat.invitation.ended`: whoever was asked and did not come may still report what they were asked into.
    pub(crate) async fn on_invitation_ended(&self, ended: InvitationEnded) -> AppResult<()> {
        self.on_group_made(ended.conversation_id).await?;
        let mut tx = self.core.db.begin().await?;
        if lock_room(&mut tx, ended.conversation_id).await?.is_some_and(|room| room.ended_at.is_none()) {
            remember(&mut tx, ended.conversation_id, &[ended.user_id]).await?;
        }
        tx.commit().await?;
        Ok(())
    }

    /// `chat.group.ended`: the room goes with its group. It stays on record, with what it was called and whose it was,
    /// unless that account is gone.
    pub(crate) async fn on_group_ended(&self, ended: GroupEnded) -> AppResult<()> {
        let group_id = ended.conversation_id;
        let mut tx = self.core.db.begin().await?;
        sqlx::query("DELETE FROM group_room_mutes WHERE group_id = $1").bind(group_id).execute(&mut *tx).await?;
        let Some(room) = lock_room(&mut tx, group_id).await? else {
            tx.commit().await?;
            return Ok(());
        };
        if room.ended_at.is_some() {
            return Ok(());
        }
        let vacated = vacate(&mut tx, group_id, None).await?;
        let recorded = sqlx::query(
            "UPDATE group_rooms SET ended_at = now(), name = $2, emoji = $3, owner_id = $4
             WHERE id = $1 AND EXISTS (SELECT 1 FROM users WHERE id = $4 AND deleted_at IS NULL)",
        )
        .bind(group_id)
        .bind(&ended.name)
        .bind(&ended.emoji)
        .bind(ended.owner_id)
        .execute(&mut *tx)
        .await?;
        if recorded.rows_affected() == 0 {
            sqlx::query("DELETE FROM group_rooms WHERE id = $1").bind(group_id).execute(&mut *tx).await?;
        } else {
            remember(&mut tx, group_id, &ended.asked).await?;
        }
        tx.commit().await?;
        if let Some(vacated) = &vacated {
            self.after_vacate(vacated, false).await;
        }
        self.close_room(Venue::Group(group_id)).await;
        Ok(())
    }

    // ───────────────────────────── moderation ─────────────────────────────

    /// A moderator took a group's room down: it closes, with whoever is inside put out. The group, its people and its
    /// messages stay.
    pub(crate) async fn close_group_room(&self, group_id: Uuid) -> AppResult<()> {
        // A group whose room nobody used yet can be named in a report too.
        self.on_group_made(group_id).await?;
        let mut tx = self.core.db.begin().await?;
        let Some(room) = lock_room(&mut tx, group_id).await?.filter(|room| !room.is_closed()) else { return Ok(()) };
        if room.ended_at.is_some() {
            return Ok(());
        }
        sqlx::query("UPDATE group_rooms SET taken_down_at = now() WHERE id = $1")
            .bind(group_id)
            .execute(&mut *tx)
            .await?;
        let vacated = vacate(&mut tx, group_id, None).await?;
        tx.commit().await?;
        if let Some(vacated) = &vacated {
            self.after_vacate(vacated, false).await;
        }
        self.push_group_room(group_id).await;
        self.close_room(Venue::Group(group_id)).await;
        Ok(())
    }

    /// `admin.content.restored`: the takedown was reversed, and the room opens again.
    pub(crate) async fn open_group_room_again(&self, restored: &Restored) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let Some(before) = takedown::claim_marked(&mut tx, restored.action_id, "spaces").await? else {
            return Ok(());
        };
        // Closed by an earlier takedown, which still stands.
        let opened = before["taken_down_at"].is_null()
            && sqlx::query("UPDATE group_rooms SET taken_down_at = NULL WHERE id = $1 AND taken_down_at IS NOT NULL")
                .bind(restored.subject_id)
                .execute(&mut *tx)
                .await?
                .rows_affected()
                > 0;
        tx.commit().await?;
        if opened {
            self.push_group_room(restored.subject_id).await;
        }
        Ok(())
    }
}
