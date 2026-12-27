//! Every page the server names that is not one thing of the table: the
//! list a [`PagePath`] is made from.
//!
//! An entry is a URI Template (RFC 6570): `/developers/apps/{id}` takes an
//! ID into the path, `/map{?friend}` a query the page reads. A page without
//! anything to fill in is a constant, one with something is a function of
//! what it takes, named as the template names it. A new address gets its
//! entry here, in the block of its area; the checked-in list
//! (`packages/core/src/pages/published.json`) then changes with it, and
//! the tests of the web and the app say whether the page exists.
use std::fmt::Display;

use super::path::{PagePath, expand};

/// Who opens a page of the list.
#[cfg(test)]
#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub(super) enum Shown {
    /// The web has the page and the app opens the address: every address
    /// that reaches a person inside Tokuly (a notification, a card, a hit).
    Everywhere,
    /// Only a browser opens it: a link in a mail, an address handed to
    /// another program, a page for someone without an account.
    WebOnly,
}

/// An entry of the list.
#[cfg(test)]
#[derive(Clone, Copy, Debug)]
pub(super) struct Page {
    pub template: &'static str,
    /// What the function of the entry takes, as the template names it.
    pub takes: &'static [&'static str],
    pub shown: Shown,
}

/// Pages without anything to fill in.
macro_rules! fixed {
    ($list:ident, $shown:ident: $( $(#[$doc:meta])* $name:ident = $template:literal; )*) => {
        $( $(#[$doc])* pub const $name: PagePath = PagePath::fixed($template); )*
        #[cfg(test)]
        pub(in crate::pages) const $list: &[$crate::pages::list::Page] = &[
            $( $crate::pages::list::Page { template: $template, takes: &[], shown: $crate::pages::list::Shown::$shown }, )*
        ];
    };
}

/// Pages that take something into their path or their query.
macro_rules! taking {
    ($list:ident, $shown:ident: $( $(#[$doc:meta])* $name:ident($($takes:ident),+) = $template:literal; )*) => {
        $(
            $(#[$doc])*
            pub fn $name($($takes: impl Display),+) -> PagePath {
                expand($template, &[$((stringify!($takes), $takes.to_string())),+])
            }
        )*
        #[cfg(test)]
        pub(in crate::pages) const $list: &[$crate::pages::list::Page] = &[
            $( $crate::pages::list::Page { template: $template, takes: &[$(stringify!($takes)),+], shown: $crate::pages::list::Shown::$shown }, )*
        ];
    };
}

fixed! { FIXED, Everywhere:
    HOME = "/";
    MAP = "/map";
    /// The map with its safety panel open.
    MAP_SAFETY = "/map?panel=safety";
    FOOTPRINTS = "/footprints";
    CHAT = "/chat";
    NOTES = "/notes";
    NOTES_DRAFTS = "/notes/drafts";
    MOMENTS_CAMERA = "/moments/camera";
    NOTIFICATIONS = "/notifications";
    NOTIFICATION_SETTINGS = "/notifications/settings";
    FRIENDS_FIND = "/friends?tab=find";
    /// People who asked to follow.
    FOLLOW_REQUESTS = "/friends/follow-requests";
    ASK = "/ask";
    ASK_INBOX = "/ask/inbox";
    /// The polls in which somebody chose the person.
    ASK_FLAMES = "/ask/flames";
    ASK_POLLS = "/ask/polls";
    PLANS = "/plans";
    PLANS_FREE = "/plans/free";
    SCHOOL_STUDY = "/school/study";
    SCHOOL_TIMETABLE = "/school/timetable";
    SCHOOL_ASSIGNMENTS = "/school/assignments";
    QUEST = "/quest";
    QUEST_STREAKS = "/quest/streaks";
    QUEST_RANKING = "/quest/ranking";
    STAMPS = "/stamps";
    /// The packs the person makes.
    STAMPS_STUDIO = "/stamps/studio";
    EMOJI_SUBMISSIONS = "/emoji/submissions";
    STUDIO = "/studio";
    WALLET = "/wallet";
    WALLET_EARNINGS = "/wallet/earnings";
    SETTINGS = "/settings";
    SETTINGS_SECURITY = "/settings/security";
    SETTINGS_MOVE = "/settings/move";
    DEVELOPERS = "/developers";
    /// The apps the person let in.
    DEVELOPERS_AUTHORIZED = "/developers/authorized";
    DEVELOPERS_TOKENS = "/developers/tokens";
    DEVELOPERS_BOTS = "/developers/bots";
    /// The console of the staff.
    ADMIN = "/admin";
    ADMIN_CHAT_AI = "/admin/chat-ai";
}

taking! { TAKING, Everywhere:
    /// The map, at a friend.
    map_friend(friend) = "/map{?friend}";
    map_place(place) = "/map{?place}";
    map_gathering(gathering) = "/map{?gathering}";
    /// Something left at a place for friends, at its pin.
    map_drop(drop) = "/map{?drop}";
    /// The map, at a call for help.
    map_sos(sos) = "/map{?sos}";
    chat_conversation(id) = "/chat/{id}";
    /// A conversation, opened at one of its messages.
    chat_message(id, message) = "/chat/{id}{?message}";
    /// Somebody of another server, by `@name@host`.
    fediverse(address) = "/fediverse/{+address}";
    followers(handle) = "/u/{handle}/followers";
    notes_tag(tag) = "/notes/tags/{tag}";
    notes_channel(id) = "/notes/channels/{id}";
    notes_list(id) = "/notes/lists/{id}";
    notes_antenna(id) = "/notes/antennas/{id}";
    notes_clip(id) = "/notes/clips/{id}";
    shorts_tag(tag) = "/shorts/tags/{tag}";
    /// A short as its author works on it.
    shorts_studio(id) = "/shorts/studio/{id}";
    /// A video as its author works on it.
    studio_video(id) = "/studio/videos/{id}";
    /// A pack as its author works on it.
    stamps_studio(id) = "/stamps/studio/{id}";
    /// The emoji one person made.
    emoji_by(author) = "/emoji{?author}";
    /// The communities one person is in.
    communities_of(member) = "/communities{?member}";
    /// Somebody's question box.
    ask_box(handle) = "/ask/u/{handle}";
    ask_prompt(id) = "/ask/prompts/{id}";
    plans_poll(id) = "/plans/polls/{id}";
    plans_countdown(id) = "/plans/countdowns/{id}";
    plans_anniversary(id) = "/plans/anniversaries/{id}";
    school_timetable_of(owner) = "/school/timetable/{owner}";
    school_exam(id) = "/school/exams/{id}";
    quest_of(handle) = "/quest/u/{handle}";
    quest_badge(key) = "/quest/badges/{key}";
    /// A year (`2026`) or a month (`2026-03`) looked back at.
    recap(period) = "/recap/{period}";
    wallet_payout(id) = "/wallet/payouts/{id}";
    wallet_purchase(id) = "/wallet/purchases/{id}";
    developer_app(id) = "/developers/apps/{id}";
    developer_webhook(id) = "/developers/webhooks/{id}";
    developer_bot(id) = "/developers/bots/{id}";
    mini_app(id) = "/miniapps/{id}";
    /// What the moderation team decided about the reader.
    decision(id) = "/decisions/{id}";
    announcement(id) = "/announcements/{id}";
}

fixed! { FIXED_WEB, WebOnly:
    LOGIN = "/login";
    RESET_PASSWORD = "/reset-password";
    /// Where a device's code is typed in.
    DEVICE = "/device";
    OAUTH_AUTHORIZE = "/oauth/authorize";
}

taking! { TAKING_WEB, WebOnly:
    /// A position shared with someone without an account.
    share(token) = "/share/{token}";
    /// What a streaming program shows over the picture.
    overlay(token) = "/overlay/{token}";
    /// A payment a mini app asks for.
    pay(id) = "/pay/{id}";
    /// The short address of a question box, for other sites.
    ask_box_short(handle) = "/q/{handle}";
    /// An invitation to Tokuly.
    invite(code) = "/invite/{code}";
    device_code(code) = "/device{?code}";
    reset_password_with(token) = "/reset-password{?token}";
    verify_email(token) = "/verify-email{?token}";
    undo_email_change(token) = "/undo-email-change{?token}";
}

/// A community and what is inside it. Its pages hang under the community's
/// handle.
pub mod community {
    use std::fmt::Display;

    use super::super::path::{PagePath, expand};

    /// The first segment of every page of a community.
    pub(in super::super) const AT: &str = "g";

    taking! { PAGES, Everywhere:
        home(handle) = "/g/{handle}";
        thread(handle, thread) = "/g/{handle}/t/{thread}";
        /// A thread, opened at one of its replies.
        reply(handle, thread, reply) = "/g/{handle}/t/{thread}{?reply}";
        event(handle, event) = "/g/{handle}/events/{event}";
        /// People who asked to join.
        requests(handle) = "/g/{handle}/manage/requests";
        /// Posts held for review.
        queue(handle) = "/g/{handle}/manage/queue";
        /// What the staff did.
        log(handle) = "/g/{handle}/manage/log";
        /// The page an invitation's code opens.
        invite(code) = "/join/{code}";
    }
}

/// Every entry, in the order of the file.
#[cfg(test)]
pub(super) fn all() -> impl Iterator<Item = &'static Page> {
    [FIXED, TAKING, FIXED_WEB, TAKING_WEB, community::PAGES].into_iter().flatten()
}
