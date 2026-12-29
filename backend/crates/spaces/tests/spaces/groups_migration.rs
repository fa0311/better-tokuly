//! Migration 2901 makes every hangout a group with its voice room: nobody is in a group they were not in the hangout of,
//! nobody who was in is left out, and nothing is there twice. A module of its own: it changes tables of the whole
//! database, which it first makes again as their own migrations made them.
use std::collections::BTreeSet;

use serde_json::{Value, json};
use sqlx::PgConnection;
use tokuly_core::events::Event;
use tokuly_proto::common::SubjectType;
use tokuly_testkit::TestUser;
use uuid::Uuid;

use crate::common::*;

const MIGRATION: &str = include_str!("../../../../migrations/2901_invites_hangouts_are_groups.sql");

/// The tables of hangouts, as 2200 and 2201 made them.
fn before() -> String {
    let made = include_str!("../../../../migrations/2200_spaces.sql");
    let from = made.find("CREATE TABLE hangouts (").expect("the hangouts");
    let to = made.find("CREATE INDEX hangout_presence_user").expect("their presence");
    format!("{}{}", &made[from..to], include_str!("../../../../migrations/2201_spaces_removed_members.sql"))
}

/// One hangout as `main` stores it.
struct Hangout {
    id: Uuid,
    owner: Uuid,
}

impl Hangout {
    async fn new(conn: &mut PgConnection, owner: &TestUser, name: &str, members_can_invite: bool) -> Hangout {
        let id = Uuid::now_v7();
        sqlx::query(
            "INSERT INTO hangouts (id, owner_id, name, emoji, members_can_invite, room, created_at)
             VALUES ($1, $2, $3, '🎸', $4, 'tokuly-hangout-' || $1, now() - interval '30 days')",
        )
        .bind(id)
        .bind(owner.id)
        .bind(name)
        .bind(members_can_invite)
        .execute(&mut *conn)
        .await
        .unwrap();
        let hangout = Hangout { id, owner: owner.id };
        hangout.person(conn, owner, 2, "").await;
        hangout
    }

    /// `state`: 1 asked, 2 in, 3 was. `more` sets further columns.
    async fn person(&self, conn: &mut PgConnection, user: &TestUser, state: i16, more: &str) {
        sqlx::query(
            "INSERT INTO hangout_members (hangout_id, user_id, state, invited_by, joined_at, left_at)
             VALUES ($1, $2, $3, $4, CASE WHEN $3 = 2 THEN now() - interval '20 days' END,
                     CASE WHEN $3 = 3 THEN now() - interval '1 day' END)",
        )
        .bind(self.id)
        .bind(user.id)
        .bind(state)
        .bind((user.id != self.owner).then_some(self.owner))
        .execute(&mut *conn)
        .await
        .unwrap();
        if !more.is_empty() {
            let set = format!("UPDATE hangout_members SET {more} WHERE hangout_id = $1 AND user_id = $2");
            sqlx::query(sqlx::AssertSqlSafe(set)).bind(self.id).bind(user.id).execute(conn).await.unwrap();
        }
    }

    async fn link(&self, conn: &mut PgConnection, maker: &TestUser, ended: bool, came: &[&TestUser]) -> String {
        let code = tokuly_core::ids::random_base62(16);
        let id: Uuid = sqlx::query_scalar(
            "INSERT INTO invites (room_kind, room_id, code, created_by, use_count, ended_at)
             VALUES (3, $1, $2, $3, $4, CASE WHEN $5 THEN now() END) RETURNING id",
        )
        .bind(self.id)
        .bind(&code)
        .bind(maker.id)
        .bind(came.len() as i32)
        .bind(ended)
        .fetch_one(&mut *conn)
        .await
        .unwrap();
        for user in came {
            sqlx::query("INSERT INTO invite_uses (invite_id, user_id) VALUES ($1, $2)")
                .bind(id)
                .bind(user.id)
                .execute(&mut *conn)
                .await
                .unwrap();
        }
        code
    }
}

async fn pairs(conn: &mut PgConnection, sql: &'static str) -> BTreeSet<(Uuid, Uuid)> {
    let rows: Vec<(Uuid, Uuid)> = sqlx::query_as(sql).fetch_all(conn).await.unwrap();
    let count = rows.len();
    let rows = BTreeSet::from_iter(rows);
    assert_eq!(rows.len(), count, "nothing is there twice");
    rows
}

#[tokio::test]
async fn every_hangout_is_a_group_with_its_room() {
    let ctx = start().await;
    let _turn = SWEEPS.lock().await;
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    let conn = &mut *conn;
    let owner = ctx.app.user("owner").await;
    let mut people = Vec::new();
    for name in ["member", "silent", "asked", "removed", "left", "friend"] {
        let user = ctx.app.user(name).await;
        ctx.befriend(&owner, &user).await;
        people.push(user);
    }
    let [member, silent, asked, removed, left, friend] = &people[..] else { unreachable!() };
    // A group that is there already, muted by one of its members.
    let plain: Value = ctx
        .app
        .call(
            "tokuly.chat.v1.ConversationService/CreateGroup",
            Some(&owner),
            &json!({ "name": "3年B組", "memberIds": [silent.id] }),
        )
        .await
        .unwrap();
    let plain = plain["conversation"]["id"].as_str().unwrap().to_owned();
    let mute = json!({ "conversationId": plain, "muted": true });
    ctx.chat("Conversation", "UpdatePreferences", silent, &mute).await;

    sqlx::raw_sql(sqlx::AssertSqlSafe(before())).execute(&mut *conn).await.unwrap();
    let alone = Hangout::new(conn, &owner, "ひとり", false).await;
    let full = Hangout::new(conn, &owner, "いつメン", true).await;
    full.person(conn, member, 2, "").await;
    full.person(conn, silent, 2, "muted = true").await;
    full.person(conn, asked, 1, "").await;
    full.person(conn, removed, 3, "removed_at = now() - interval '1 day'").await;
    full.person(conn, left, 3, "").await;
    let open = full.link(conn, &owner, false, &[member, removed]).await;
    let ended = full.link(conn, member, true, &[silent]).await;
    sqlx::query("INSERT INTO hangout_presence (hangout_id, user_id) VALUES ($1, $2)")
        .bind(full.id)
        .bind(member.id)
        .execute(&mut *conn)
        .await
        .unwrap();
    sqlx::query("UPDATE hangouts SET inside_count = 1, last_active_at = now() WHERE id = $1")
        .bind(full.id)
        .execute(&mut *conn)
        .await
        .unwrap();
    let closed = Hangout::new(conn, &owner, "とじた", false).await;
    closed.person(conn, member, 2, "").await;
    closed.link(conn, &owner, true, &[member]).await;
    sqlx::query("UPDATE hangouts SET deleted_at = now() - interval '2 days' WHERE id = $1")
        .bind(closed.id)
        .execute(&mut *conn)
        .await
        .unwrap();

    let was = [
        "SELECT m.hangout_id, m.user_id FROM hangout_members m JOIN hangouts h ON h.id = m.hangout_id
         WHERE m.state = 2 AND h.deleted_at IS NULL",
        "SELECT m.hangout_id, m.user_id FROM hangout_members m JOIN hangouts h ON h.id = m.hangout_id
         WHERE m.state = 1 AND h.deleted_at IS NULL",
        "SELECT hangout_id, user_id FROM hangout_members WHERE removed_at IS NOT NULL",
        "SELECT hangout_id, user_id FROM hangout_members WHERE muted",
        "SELECT hangout_id, user_id FROM hangout_presence",
        "SELECT id, owner_id FROM hangouts WHERE deleted_at IS NULL",
        "SELECT l.room_id, u.user_id FROM invites l JOIN invite_uses u ON u.invite_id = l.id
         JOIN hangouts h ON h.id = l.room_id AND h.deleted_at IS NULL WHERE l.room_kind = 3",
    ];
    let is = [
        "SELECT m.conversation_id, m.user_id FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
         WHERE c.asks_first",
        "SELECT conversation_id, user_id FROM chat_group_invitations",
        "SELECT conversation_id, user_id FROM chat_removed_members",
        "SELECT m.group_id, m.user_id FROM group_room_mutes m JOIN chat_conversations c ON c.id = m.group_id
         WHERE c.asks_first",
        "SELECT group_id, user_id FROM group_room_presence",
        "SELECT m.conversation_id, m.user_id FROM chat_members m JOIN chat_conversations c ON c.id = m.conversation_id
         WHERE c.asks_first AND m.role = 3",
        "SELECT l.room_id, u.user_id FROM invites l JOIN invite_uses u ON u.invite_id = l.id
         JOIN chat_conversations c ON c.id = l.room_id AND c.asks_first WHERE l.room_kind = 1",
    ];
    let mut expected = Vec::new();
    for sql in was {
        expected.push(pairs(conn, sql).await);
    }
    assert_eq!(expected.iter().map(BTreeSet::len).collect::<Vec<_>>(), [4, 1, 1, 1, 1, 2, 3], "the rows are made");
    sqlx::raw_sql(MIGRATION).execute(&mut *conn).await.unwrap();
    for (sql, expected) in is.into_iter().zip(&expected) {
        let mut found = pairs(conn, sql).await;
        // Of the other test's nothing.
        found.retain(|(id, _)| [alone.id, full.id].contains(id));
        assert_eq!(&found, expected, "{sql}");
    }
    let gone: Option<String> =
        sqlx::query_scalar("SELECT to_regclass('hangouts')::text").fetch_one(&mut *conn).await.unwrap();
    assert_eq!(gone, None);

    // As the people see it.
    let id = &full.id.to_string();
    let of_group = json!({ "conversationId": id });
    let group: Value =
        ctx.app.call("tokuly.chat.v1.ConversationService/GetConversation", Some(member), &of_group).await.unwrap();
    let group = &group["conversation"];
    for setting in ["membersCanInvite", "asksFirst", "linksForFriends", "ownerCanClose"] {
        assert_eq!(group[setting], true, "{setting}");
    }
    assert_eq!((&group["name"], &group["emoji"], &group["memberCount"]), (&json!("いつメン"), &json!("🎸"), &json!(3)));
    let room = ctx.group_room(silent, id).await;
    assert_eq!((room.inside.len(), room.muted, room.closed), (1, true, false), "whoever is inside stays connected");
    assert!(!ctx.group_room(member, id).await.muted);
    assert_eq!(ctx.group_room(&owner, &alone.id.to_string()).await.member_count, 1);
    // A group that was there keeps its ways, and starts its room as muted as itself.
    let kept: Value = ctx
        .app
        .call("tokuly.chat.v1.ConversationService/GetConversation", Some(&owner), &json!({ "conversationId": plain }))
        .await
        .unwrap();
    assert!(kept["conversation"].get("asksFirst").is_none(), "{kept}");
    assert!(ctx.group_room(silent, &plain).await.muted && !ctx.group_room(&owner, &plain).await.muted);

    // Who may come in, by name and by the links that were made before.
    ctx.answer(asked, id, true).await;
    let take = async |user: &TestUser, code: &str| {
        let path = "tokuly.chat.v1.GroupInviteService/JoinGroupByInvite";
        ctx.app.call::<_, Value>(path, Some(user), &json!({ "code": code })).await.map_err(|error| error.reason)
    };
    assert_eq!(take(removed, &open).await.unwrap_err(), "INVITE_INVALID");
    assert_eq!(take(friend, &ended).await.unwrap_err(), "INVITE_INVALID");
    take(friend, &open).await.unwrap();
    ctx.join_group_room(friend, id).await;

    // Who was there may still report it; a closed hangout is on record and no group.
    let subjects = &ctx.app.core.subjects;
    let space = SubjectType::SUBJECT_TYPE_SPACE;
    for person in [removed, left] {
        assert_eq!(subjects.resolve_for_report(space, id, Some(person.id)).await.unwrap().owner_id, owner.id);
    }
    let on_record = subjects.resolve_for_report(space, &closed.id.to_string(), Some(member.id)).await.unwrap();
    assert_eq!((on_record.owner_id, on_record.title.as_str()), (owner.id, "とじた"));
    let gets = json!({ "groupId": closed.id });
    assert_eq!(ctx.reason("GroupRoom", "GetGroupRoom", &owner, &gets).await, "CONVERSATION_NOT_FOUND");
}

#[tokio::test]
async fn who_was_erased_during_the_update_is_told_of_once_more() {
    let ctx = start().await;
    let mut conn = ctx.app.core.db.acquire().await.unwrap();
    let conn = &mut *conn;
    let (owner, heir) = ctx.friends("owner", "heir").await;
    // The tables are for one test at a time to make and to drop.
    let _turn = SWEEPS.lock().await;
    sqlx::raw_sql(sqlx::AssertSqlSafe(before())).execute(&mut *conn).await.unwrap();
    let hangout = Hangout::new(conn, &owner, "のこる", false).await;
    hangout.person(conn, &heir, 2, "").await;
    sqlx::query("UPDATE users SET deleted_at = now() WHERE id = $1").bind(owner.id).execute(&mut *conn).await.unwrap();
    sqlx::raw_sql(MIGRATION).execute(&mut *conn).await.unwrap();
    let told: Vec<Event> = ctx
        .app
        .events("identity.user.deleted")
        .await
        .into_iter()
        .filter(|event| event.data["user_id"] == json!(owner.id))
        .collect();
    assert_eq!(told.len(), 1);
    ctx.chat.handle_event(&told[0]).await.unwrap();
    let id = hangout.id.to_string();
    let now: Value = ctx
        .app
        .call("tokuly.chat.v1.ConversationService/ListMembers", Some(&heir), &json!({ "conversationId": id }))
        .await
        .unwrap();
    assert_eq!(now["members"].as_array().unwrap().len(), 1);
    assert_eq!(now["members"][0]["role"], "MEMBER_ROLE_OWNER");
}
