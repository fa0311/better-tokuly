//! Links that invite to a room, whatever the room is: a group, a community, a hangout, a space or a study room.
//!
//! A link belongs to a room of another domain and is its creator's word. This crate keeps the links and who came by them
//! ([`links`]): their codes, ends, limits and counts, the same for every kind of room. Who may make one, whom one lets in
//! and what its page shows are the room's own rules, so the domain of the room asks them and calls these functions inside
//! its own transaction, and it takes the links with it when a room is deleted ([`links::forget_rooms`]).
//!
//! Groups and communities ask more of a joiner than being let in (a manager's approval, rules, a persona), so they keep the
//! API they have. A room that asks nothing more implements [`Rooms`] and gets `RoomInviteService` with it ([`Invites`]).
pub mod links;
mod rooms;
mod service;

pub use links::{Link, NewLink, Room, RoomKind};
pub use rooms::{Invites, Right, Rooms, Seen};
