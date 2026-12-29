# invites — links that invite to a room

Crate `tokuly-invites`, migration `2900_invites.sql`, API `tokuly.invites.v1` (`RoomInviteService`; no realtime event).
Depends on `identity` and `social`. The domains that keep rooms depend on it: chat, community, spaces and school.

A link, `/join/…/<code>`, and its QR code invite somebody to a room without naming them.

## Behaviour

- **One table for every room.** `invites` holds the links of groups, communities, spaces and study rooms, and
  `invite_uses` who came by which. A link has a creator, may run out, may be for a number of people, and ends once for
  good. `links.rs` is the only code that reads or writes them.
- **Two ways in.** Groups and communities have rules of their own for who joins (approval, bans, a member's own
  settings), so they keep their own calls and their own page of the link (`/join/group/<code>`, `/join/<code>`) over the
  shared table ([chat](chat.md#behaviour), [community](community.md#behaviour)). A space and a study room ask
  nothing but the right to be there: their links are made, listed, reset, ended, shown and used by `RoomInviteService`
  (`/join/room/<code>`), over the rules each room registers (`Rooms`, `rooms.rs`).
- **A link is its creator's word.** It lets in whom its creator could invite by name, and whom the room lets in anyway:
  - a space: anyone it is open to; else a friend of the creator who is not banned from it;
  - a study room: anyone it is open to; else a friend of the host whom they have not removed.

  Anyone else is told what the room tells somebody who comes without a link. The link works while its creator may
  invite there and their account is not suspended.
- **What a link has** is what a group's has: at most 30 days or no end, at most 1,000 uses or no limit, 20 open ones to
  a room. Its creator and whoever runs the room see who came by it and end or reset it; whoever runs the room sees the
  last 20 that ended after somebody used them.
- **Before joining**, the page says what the room is, how many people are there and who invites. Without an account,
  only a public space is told that way; of any other room its kind and the inviter: whether it would let the reader in is
  not known yet.
- **A withdrawn invitation** (by name) is not a ban: the person comes by a link like any friend. Whom a manager of a
  group removed does not ([chat](chat.md#behaviour)).
- **A link of a たまり場 made before it was a group** (`/join/room/<code>`) still works: `PreviewRoomInvite` answers with
  `group` alone, and the page leads on to `/join/group/<code>`.
- Making links, looking at them and joining by them are limited per account, the last two also per address: a code is
  found only by trying. Codes are 16 random characters, those of a community 10.
- An API token needs the scope of the domain that keeps the room (`spaces`, `school`), `read` to look and `write` to make,
  end and join; the handler asks for it once it knows the room.
- A watch party has no link here: its code is the party's own address and lives as long as the party
  ([video](video.md)).

## Events and jobs

None. A room's domain ends the links of whoever may not invite any more and deletes those of a room that is gone, in the
transaction that changes the room.

## Registrations

- Subject `SUBJECT_TYPE_ROOM_INVITE`, named by its code: the card of a link to it, for whoever the link would let in. No
  comments, reactions or reports.
- The links somebody made and came by are in the export of each room's domain (`links::export`, `links::made_by`).
