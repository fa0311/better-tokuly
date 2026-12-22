//! The reach policy: whether one person may reach another, for every
//! person-to-person action of the product, in one table and one function.
//!
//! The table is [`verdict`]: one exhaustive `match` on the action, how the
//! actor is related to the target ([`Relationship`]) and both [`AgeBand`]s
//! today. A cell is [`Verdict::Allow`], [`Verdict::Deny`], or one of the
//! target's privacy settings ([`Verdict::Setting`]: met against the
//! relationship; [`Verdict::SettingEveryone`]: only when the setting lets
//! everyone in). The compiler checks that every cell has a value; the table
//! in `docs/develop/backend/cross-domain.md` is generated from it
//! ([`markdown`]) and a test fails when the two differ.
//!
//! [`may`] and [`may_many`] load the facts and look the answer up: an
//! account that is suspended or deleted, and a block in either direction,
//! deny before the table is read; then the relationship, both bands and the
//! target's stored settings. Domains call them instead of comparing ages or
//! audiences themselves; only self-regarding limits (a minor's own payment
//! limit, federation, defaults) read the band directly
//! (`tokuly_identity::age`, the one place that computes age).
//!
//! The rule the table keeps (`docs/product.md`, Minors): unknown adults do
//! not reach minors. Minors find and ask any minor; adults reach a minor
//! through friends of friends only; meeting in person (QR code, invite link,
//! nearby, bump) always lets a friend request through. An account without a
//! birthdate is protected like a minor and is nobody's fellow minor.
use std::collections::{HashMap, HashSet};

use tokuly_core::prelude::*;
use tokuly_identity::{
    age::{self, AgeBand},
    settings, users,
};
use tokuly_proto::identity::{Audience, PrivacySettings};

use crate::graph;

/// A person-to-person action the policy decides.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Action {
    /// Finding someone by search (name, handle, profile terms).
    Find,
    /// Being shown as a friend suggestion ("people you may know").
    Suggest,
    /// Being matched from an address book.
    MatchContacts,
    /// Being suggested as someone to follow.
    SuggestToFollow,
    /// Sending a friend request.
    FriendRequest,
    /// Meeting as strangers by position: nearby discovery and bumps.
    Nearby,
    /// Opening a direct conversation, or naming someone in a direct note.
    DirectMessage,
    /// Calling.
    Call,
    /// Seeing someone's footprints (places visited).
    SeeFootprints,
    /// Putting a question, anonymous or signed, into someone's question box.
    /// The box's own audience (everyone, friends) is the ask domain's.
    AskQuestion,
    /// Naming someone with an `@handle` in a note, a short or a comment, which
    /// links them and notifies them. Where denied the handle stays text.
    Mention,
    /// Following someone, or asking to when their account is locked (the
    /// request notifies them).
    Follow,
    /// Joining a group conversation the target is a member of, by an invite
    /// (a link, its QR code): from then on each reads what the other writes
    /// there. Friendship and privacy settings play no part; being added by a
    /// friend is not this action.
    JoinGroup,
}

impl Action {
    pub const ALL: [Action; 13] = [
        Self::Find,
        Self::Suggest,
        Self::MatchContacts,
        Self::SuggestToFollow,
        Self::FriendRequest,
        Self::Nearby,
        Self::DirectMessage,
        Self::Call,
        Self::SeeFootprints,
        Self::AskQuestion,
        Self::Mention,
        Self::Follow,
        Self::JoinGroup,
    ];

    pub fn name(self) -> &'static str {
        match self {
            Self::Find => "Find (search)",
            Self::Suggest => "Suggest as a friend",
            Self::MatchContacts => "Match from contacts",
            Self::SuggestToFollow => "Suggest to follow",
            Self::FriendRequest => "Friend request",
            Self::Nearby => "Nearby discovery and bumps",
            Self::DirectMessage => "Direct message, direct note",
            Self::Call => "Call",
            Self::SeeFootprints => "See footprints",
            Self::AskQuestion => "Question box",
            Self::Mention => "Mention",
            Self::Follow => "Follow, follow request",
            Self::JoinGroup => "Join a group by invite (the target is a member)",
        }
    }
}

/// How the actor is related to the target, the closest tie first.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Relationship {
    Myself,
    Friend,
    /// The two met in person: the actor holds the target's QR code or invite
    /// link, or was shown the target by nearby discovery a moment ago. Only
    /// the caller knows; it says so with [`may_in_person`].
    MetInPerson,
    FriendOfFriend,
    /// The actor follows the target.
    Follower,
    Stranger,
}

impl Relationship {
    pub const ALL: [Relationship; 6] =
        [Self::Myself, Self::Friend, Self::MetInPerson, Self::FriendOfFriend, Self::Follower, Self::Stranger];

    pub fn name(self) -> &'static str {
        match self {
            Self::Myself => "self",
            Self::Friend => "friend",
            Self::MetInPerson => "met in person",
            Self::FriendOfFriend => "friend of a friend",
            Self::Follower => "follower",
            Self::Stranger => "stranger",
        }
    }
}

/// The target's privacy setting a cell defers to.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Setting {
    Discoverable,
    FriendRequests,
    DirectMessages,
    Calls,
    Footprints,
    NearbyDiscovery,
}

impl Setting {
    pub fn name(self) -> &'static str {
        match self {
            Self::Discoverable => "discoverable_to",
            Self::FriendRequests => "friend_requests_from",
            Self::DirectMessages => "direct_messages_from",
            Self::Calls => "calls_from",
            Self::Footprints => "footprints_visible_to",
            Self::NearbyDiscovery => "nearby_discoverable",
        }
    }
}

/// One cell of the table.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub enum Verdict {
    Allow,
    Deny,
    /// The target's setting, met against the relationship (an audience of
    /// friends of friends lets friends and friends of friends in).
    Setting(Setting),
    /// The target's setting, only when it lets everyone in.
    SettingEveryone(Setting),
}

impl Verdict {
    fn describe(self) -> String {
        match self {
            Self::Allow => "allow".to_owned(),
            Self::Deny => "deny".to_owned(),
            Self::Setting(setting) => format!("`{}`", setting.name()),
            Self::SettingEveryone(setting) => format!("`{}` = everyone", setting.name()),
        }
    }
}

/// The permission table: what `actor` of band `actor` may do to a target of
/// band `target` they are related to by `rel`.
pub const fn verdict(action: Action, rel: Relationship, actor: AgeBand, target: AgeBand) -> Verdict {
    use Action::*;
    use AgeBand::*;
    use Relationship::*;
    use Setting::*;
    use Verdict::{Allow, Deny, Setting as S, SettingEveryone as Everyone};
    // An adult, or someone whose age is unknown, and a minor (or an account
    // whose age is unknown): the pairs the rule for minors is about.
    let adult_toward_minor = !matches!(actor, Child13To15 | Teen16To17) && !matches!(target, Adult);
    // Both minors by a birthdate, or both adults: strangers meet by position
    // within their own group only.
    let same_group = matches!((actor, target), (Child13To15 | Teen16To17, Child13To15 | Teen16To17) | (Adult, Adult));
    match (action, rel) {
        (_, Myself) => Allow,

        (Find | Suggest, Friend | FriendOfFriend) => S(Discoverable),
        (Find | Suggest, MetInPerson | Follower | Stranger) => {
            if adult_toward_minor {
                Deny
            } else {
                S(Discoverable)
            }
        }

        // An address book says nothing about who someone is to a minor.
        (MatchContacts, _) => {
            if adult_toward_minor {
                Deny
            } else {
                Everyone(Discoverable)
            }
        }

        (SuggestToFollow, _) => {
            if same_group {
                Everyone(Discoverable)
            } else {
                Deny
            }
        }

        (FriendRequest, Friend | MetInPerson) => Allow,
        (FriendRequest, FriendOfFriend) => S(FriendRequests),
        (FriendRequest, Follower | Stranger) => {
            if adult_toward_minor {
                Deny
            } else {
                S(FriendRequests)
            }
        }

        (Nearby, Friend) => Allow,
        (Nearby, MetInPerson | FriendOfFriend | Follower | Stranger) => {
            if same_group {
                S(NearbyDiscovery)
            } else {
                Deny
            }
        }

        (DirectMessage, Friend | FriendOfFriend) => S(DirectMessages),
        (DirectMessage, MetInPerson | Follower | Stranger) => {
            if adult_toward_minor {
                Deny
            } else {
                S(DirectMessages)
            }
        }

        (Call, Friend | FriendOfFriend) => S(Calls),
        (Call, MetInPerson | Follower | Stranger) => {
            if adult_toward_minor {
                Deny
            } else {
                S(Calls)
            }
        }

        // A question box open to everyone is open to every minor and, for a
        // minor's box, to adults through friends of friends only: an
        // anonymous question is a message all the same.
        (AskQuestion, Friend | FriendOfFriend) => Allow,
        (AskQuestion, MetInPerson | Follower | Stranger) => {
            if adult_toward_minor {
                Deny
            } else {
                Allow
            }
        }

        // A mention notifies: an unknown adult naming a minor is a message
        // to them, whatever the conversation it is in.
        (Mention, Friend | FriendOfFriend) => Allow,
        (Mention, MetInPerson | Follower | Stranger) => {
            if adult_toward_minor {
                Deny
            } else {
                Allow
            }
        }

        // Following a minor reads what they post for followers, the audience
        // their band limits them to: an unknown adult neither follows nor
        // asks to, locked account or not.
        (Follow, Friend | FriendOfFriend) => Allow,
        (Follow, MetInPerson | Follower | Stranger) => {
            if adult_toward_minor {
                Deny
            } else {
                Allow
            }
        }

        // An invite to a group is passed on by whoever holds it, so holding
        // one says nothing about who someone is to the members: an adult
        // and a minor who are strangers do not end up in one conversation
        // through it, whichever of the two joins. Minors meet minors (a
        // class makes its group), adults meet adults.
        (JoinGroup, Friend | FriendOfFriend) => Allow,
        (JoinGroup, MetInPerson | Follower | Stranger) => {
            if same_group {
                Allow
            } else {
                Deny
            }
        }

        // Where a minor has been reaches their friends only.
        (SeeFootprints, Friend) => S(Footprints),
        (SeeFootprints, MetInPerson | FriendOfFriend | Follower | Stranger) => match target {
            Adult => S(Footprints),
            Child13To15 | Teen16To17 | Unknown => Deny,
        },
    }
}

/// Whether `audience` lets someone of relationship `rel` in.
fn audience_admits(audience: Audience, rel: Relationship) -> bool {
    match audience {
        Audience::AUDIENCE_EVERYONE => true,
        Audience::AUDIENCE_FRIENDS_OF_FRIENDS => matches!(rel, Relationship::Friend | Relationship::FriendOfFriend),
        Audience::AUDIENCE_FRIENDS | Audience::AUDIENCE_UNSPECIFIED => rel == Relationship::Friend,
        Audience::AUDIENCE_NOBODY => false,
    }
}

fn audience_of(privacy: &PrivacySettings, setting: Setting) -> Audience {
    let value = match setting {
        Setting::Discoverable => privacy.discoverable_to,
        Setting::FriendRequests => privacy.friend_requests_from,
        Setting::DirectMessages => privacy.direct_messages_from,
        Setting::Calls => privacy.calls_from,
        Setting::Footprints => privacy.footprints_visible_to,
        Setting::NearbyDiscovery => {
            return if privacy.nearby_discoverable { Audience::AUDIENCE_EVERYONE } else { Audience::AUDIENCE_NOBODY };
        }
    };
    value.as_known().unwrap_or(Audience::AUDIENCE_UNSPECIFIED)
}

/// A cell applied to the target's settings.
fn admits(verdict: Verdict, rel: Relationship, privacy: &PrivacySettings) -> bool {
    match verdict {
        Verdict::Allow => true,
        Verdict::Deny => false,
        Verdict::Setting(setting) => audience_admits(audience_of(privacy, setting), rel),
        Verdict::SettingEveryone(setting) => audience_of(privacy, setting) == Audience::AUDIENCE_EVERYONE,
    }
}

/// What the policy granted one target.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Grant {
    pub relationship: Relationship,
    /// A stranger would have been let in too: nothing about the tie shows
    /// through (a suggestion may then name its own reason).
    pub as_stranger: bool,
}

/// Whether `actor` (`None`: someone without an account) may do `action` to
/// `target`.
pub async fn may(core: &Core, actor: Option<Uuid>, target: Uuid, action: Action) -> AppResult<bool> {
    Ok(allowed_among(core, actor, &[target], action, false).await?.contains_key(&target))
}

/// [`may`], with the two known to have met in person (the caller holds the
/// proof: an invite code of the target, a nearby sighting).
pub async fn may_in_person(core: &Core, actor: Uuid, target: Uuid, action: Action) -> AppResult<bool> {
    Ok(allowed_among(core, Some(actor), &[target], action, true).await?.contains_key(&target))
}

/// The members of `targets` `actor` may do `action` to.
pub async fn may_many(core: &Core, actor: Option<Uuid>, targets: &[Uuid], action: Action) -> AppResult<HashSet<Uuid>> {
    Ok(allowed_among(core, actor, targets, action, false).await?.into_keys().collect())
}

/// [`may_many`] with how each was let in.
pub async fn allowed_among(
    core: &Core,
    actor: Option<Uuid>,
    targets: &[Uuid],
    action: Action,
    in_person: bool,
) -> AppResult<HashMap<Uuid, Grant>> {
    let mut targets: Vec<Uuid> = targets.to_vec();
    targets.sort_unstable();
    targets.dedup();
    if targets.is_empty() {
        return Ok(HashMap::new());
    }
    // Account state and blocks come first, whatever the table says.
    let mut active = users::filter_active(core, &targets).await?;
    let ties = match actor {
        Some(actor) => {
            let blocked: HashSet<Uuid> = graph::blocked_ids_either(core, actor).await?.into_iter().collect();
            active.retain(|id| !blocked.contains(id));
            ties_of(core, actor, &active).await?
        }
        None => Ties::default(),
    };
    if active.is_empty() {
        return Ok(HashMap::new());
    }
    let mut everyone = active.clone();
    everyone.extend(actor);
    let bands = age::bands_among(core, &everyone).await?;
    let band_of = |id: &Uuid| bands.get(id).copied().unwrap_or(AgeBand::Unknown);
    let actor_band = actor.as_ref().map_or(AgeBand::Unknown, band_of);
    let privacy = settings::privacy_of_many(core, &active).await?;
    Ok(active
        .into_iter()
        .filter_map(|id| {
            let privacy = privacy.get(&id)?;
            let rel = match actor {
                Some(actor) if actor == id => Relationship::Myself,
                Some(_) => ties.relationship(id, in_person),
                None => Relationship::Stranger,
            };
            let target_band = band_of(&id);
            let cell = verdict(action, rel, actor_band, target_band);
            admits(cell, rel, privacy).then(|| {
                let stranger = verdict(action, Relationship::Stranger, actor_band, target_band);
                (id, Grant { relationship: rel, as_stranger: admits(stranger, Relationship::Stranger, privacy) })
            })
        })
        .collect())
}

/// The members of `targets` the table denies `actor` outright for `action`,
/// whatever their settings: the relationship and both bands alone. Account
/// state and blocks are left to the caller, for actions where they are not
/// the policy's to decide (a group is not touched by a block between two of
/// its members, and a suspended member is still a member).
pub async fn denied_outright(core: &Core, actor: Uuid, targets: &[Uuid], action: Action) -> AppResult<HashSet<Uuid>> {
    let mut targets: Vec<Uuid> = targets.to_vec();
    targets.sort_unstable();
    targets.dedup();
    targets.retain(|id| *id != actor);
    if targets.is_empty() {
        return Ok(HashSet::new());
    }
    let ties = ties_of(core, actor, &targets).await?;
    let mut everyone = targets.clone();
    everyone.push(actor);
    let bands = age::bands_among(core, &everyone).await?;
    let band_of = |id: &Uuid| bands.get(id).copied().unwrap_or(AgeBand::Unknown);
    let actor_band = band_of(&actor);
    Ok(targets
        .into_iter()
        .filter(|id| matches!(verdict(action, ties.relationship(*id, false), actor_band, band_of(id)), Verdict::Deny))
        .collect())
}

/// Whether at least `n` other accounts could do `action` to `target` as
/// the table has it, for a crowd an anonymous sender hides in. Counted
/// short: when an adult stranger may, everyone with an account could;
/// otherwise the target's friends, their friends of friends and, where the
/// row lets minor strangers in, the accounts that are minors by a
/// birthdate. The target's own settings are not counted (the caller's
/// audience narrows further and is the caller's to count).
pub async fn possible_actors_at_least(core: &Core, target: Uuid, action: Action, n: usize) -> AppResult<bool> {
    let band = age::band(core, target).await?;
    let admitted = |actor| !matches!(verdict(action, Relationship::Stranger, actor, band), Verdict::Deny);
    if admitted(AgeBand::Adult) {
        return Ok(true);
    }
    let minors_too = admitted(AgeBand::Teen16To17) || admitted(AgeBand::Child13To15);
    let count: i64 = sqlx::query_scalar(
        "SELECT count(*) FROM (
             SELECT f.friend_id AS id FROM friendships f WHERE f.user_id = $1
             UNION
             SELECT y.user_id FROM friendships x JOIN friendships y ON y.friend_id = x.friend_id
             WHERE x.user_id = $1 AND y.user_id <> $1
             UNION
             (SELECT u.id FROM users u
              WHERE $2 AND u.id <> $1 AND u.deleted_at IS NULL AND u.birthdate > $3
              LIMIT $4)
             LIMIT $4
         ) possible",
    )
    .bind(target)
    .bind(minors_too)
    .bind(age::adult_if_born_by(chrono::Utc::now().date_naive()))
    .bind(n as i64)
    .fetch_one(&core.db)
    .await?;
    Ok(count as usize >= n)
}

/// Whether someone of `band` today may post content for everyone (public,
/// listed in timelines, search, trends and recommendations). 13–15, and an
/// account without a birthdate, post for their followers at most; 16 and
/// over may post publicly (a public note opens no direct message: that
/// follows the table; for its place tag see [`may_tag_place_publicly_as`]).
pub const fn may_post_publicly_as(band: AgeBand) -> bool {
    band.may_post_publicly()
}

/// Whether content of someone in `band` that everyone may see may carry a
/// place (a note's place tag): only from 18. A minor's footprints reach
/// friends only ([`Action::SeeFootprints`]), so a place they tag stays with
/// followers and friends too; an account without a birthdate counts as a
/// minor.
pub const fn may_tag_place_publicly_as(band: AgeBand) -> bool {
    matches!(band, AgeBand::Adult)
}

/// [`may_tag_place_publicly_as`] for `author` today.
pub async fn may_tag_place_publicly(core: &Core, author: Uuid) -> AppResult<bool> {
    Ok(may_tag_place_publicly_as(age::band(core, author).await?))
}

/// [`may_post_publicly_as`] for `author` today.
pub async fn may_post_publicly(core: &Core, author: Uuid) -> AppResult<bool> {
    Ok(may_post_publicly_as(age::band(core, author).await?))
}

/// For SQL that lists people to strangers in bulk (a ranking of everyone's
/// footprints), where asking per pair is not possible: only accounts born on
/// this day or before are listed, the adults of the [`Action::SeeFootprints`]
/// row for strangers. Use as `u.birthdate <= $n` (no birthdate is never
/// listed).
pub fn strangers_see_footprints_of_born_by() -> chrono::NaiveDate {
    age::adult_if_born_by(chrono::Utc::now().date_naive())
}

/// The actor's ties to a set of targets.
#[derive(Debug, Default)]
struct Ties {
    friends: HashSet<Uuid>,
    friends_of_friends: HashSet<Uuid>,
    following: HashSet<Uuid>,
}

impl Ties {
    fn relationship(&self, target: Uuid, in_person: bool) -> Relationship {
        if self.friends.contains(&target) {
            Relationship::Friend
        } else if in_person {
            Relationship::MetInPerson
        } else if self.friends_of_friends.contains(&target) {
            Relationship::FriendOfFriend
        } else if self.following.contains(&target) {
            Relationship::Follower
        } else {
            Relationship::Stranger
        }
    }
}

async fn ties_of(core: &Core, actor: Uuid, targets: &[Uuid]) -> AppResult<Ties> {
    if targets.is_empty() {
        return Ok(Ties::default());
    }
    let rows: Vec<(Uuid, bool, bool, bool)> = sqlx::query_as(
        "SELECT t.id,
                EXISTS(SELECT 1 FROM friendships f WHERE f.user_id = $1 AND f.friend_id = t.id),
                EXISTS(SELECT 1 FROM friendships x JOIN friendships y ON y.friend_id = x.friend_id
                       WHERE x.user_id = $1 AND y.user_id = t.id),
                EXISTS(SELECT 1 FROM follows w WHERE w.follower_id = $1 AND w.followee_id = t.id)
         FROM unnest($2::uuid[]) AS t(id)",
    )
    .bind(actor)
    .bind(targets)
    .fetch_all(&core.db)
    .await?;
    let mut ties = Ties::default();
    for (id, friend, mutual, following) in rows {
        if friend {
            ties.friends.insert(id);
        }
        if mutual {
            ties.friends_of_friends.insert(id);
        }
        if following {
            ties.following.insert(id);
        }
    }
    Ok(ties)
}

/// The table as Markdown, for `docs/develop/backend/cross-domain.md`: per
/// action, a row per relationship and a column per target band; where actors
/// of different bands get different answers, each is named.
pub fn markdown() -> String {
    let mut out = String::new();
    for action in Action::ALL {
        out.push_str(&format!("**{}**\n\n| relationship | ", action.name()));
        out.push_str(&AgeBand::ALL.map(|band| format!("target {}", band.label())).join(" | "));
        out.push_str(" |\n|---|");
        out.push_str(&"---|".repeat(AgeBand::ALL.len()));
        out.push('\n');
        for rel in Relationship::ALL {
            out.push_str(&format!("| {} |", rel.name()));
            for target in AgeBand::ALL {
                let mut groups: Vec<(Verdict, Vec<&str>)> = Vec::new();
                for actor in AgeBand::ALL {
                    let cell = verdict(action, rel, actor, target);
                    match groups.iter_mut().find(|(verdict, _)| *verdict == cell) {
                        Some((_, bands)) => bands.push(actor.label()),
                        None => groups.push((cell, vec![actor.label()])),
                    }
                }
                let text = match groups.as_slice() {
                    [(only, _)] => only.describe(),
                    _ => groups
                        .iter()
                        .map(|(verdict, bands)| format!("actor {}: {}", bands.join(", "), verdict.describe()))
                        .collect::<Vec<_>>()
                        .join("; "),
                };
                out.push_str(&format!(" {text} |"));
            }
            out.push('\n');
        }
        out.push('\n');
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    const MINORS: [AgeBand; 2] = [AgeBand::Child13To15, AgeBand::Teen16To17];
    const NOT_KNOWN_MINORS: [AgeBand; 2] = [AgeBand::Adult, AgeBand::Unknown];
    const PROTECTED: [AgeBand; 3] = [AgeBand::Child13To15, AgeBand::Teen16To17, AgeBand::Unknown];

    fn everyone() -> PrivacySettings {
        let mut privacy = settings::default_privacy();
        privacy.direct_messages_from = Audience::AUDIENCE_EVERYONE.into();
        privacy.calls_from = Audience::AUDIENCE_EVERYONE.into();
        privacy.footprints_visible_to = Audience::AUDIENCE_EVERYONE.into();
        privacy
    }

    fn allowed(action: Action, rel: Relationship, actor: AgeBand, target: AgeBand) -> bool {
        admits(verdict(action, rel, actor, target), rel, &everyone())
    }

    #[test]
    fn an_unknown_adult_never_reaches_a_minor() {
        for action in Action::ALL {
            for rel in [Relationship::Follower, Relationship::Stranger] {
                for actor in NOT_KNOWN_MINORS {
                    for target in PROTECTED {
                        assert!(!allowed(action, rel, actor, target), "{action:?} {rel:?} {actor:?} -> {target:?}");
                    }
                }
            }
        }
    }

    #[test]
    fn minors_find_and_ask_minors_and_adults_go_through_friends_of_friends() {
        for actor in MINORS {
            for target in MINORS {
                for action in [
                    Action::Find,
                    Action::Suggest,
                    Action::FriendRequest,
                    Action::DirectMessage,
                    Action::AskQuestion,
                    Action::Mention,
                ] {
                    assert!(allowed(action, Relationship::Stranger, actor, target), "{action:?}");
                }
            }
        }
        for target in MINORS {
            assert!(allowed(Action::FriendRequest, Relationship::FriendOfFriend, AgeBand::Adult, target));
            assert!(allowed(Action::Find, Relationship::FriendOfFriend, AgeBand::Adult, target));
            assert!(allowed(Action::AskQuestion, Relationship::FriendOfFriend, AgeBand::Adult, target));
            assert!(allowed(Action::Mention, Relationship::FriendOfFriend, AgeBand::Adult, target));
            assert!(allowed(Action::Follow, Relationship::FriendOfFriend, AgeBand::Adult, target));
            assert!(!allowed(Action::MatchContacts, Relationship::FriendOfFriend, AgeBand::Adult, target));
        }
    }

    #[test]
    fn an_invite_to_a_group_brings_no_adult_and_minor_strangers_together_either_way() {
        for rel in Relationship::ALL {
            for actor in AgeBand::ALL {
                for target in AgeBand::ALL {
                    // Who joins and who is a member already makes no difference.
                    assert_eq!(
                        verdict(Action::JoinGroup, rel, actor, target),
                        verdict(Action::JoinGroup, rel, target, actor),
                        "{rel:?} {actor:?} {target:?}"
                    );
                    // Nobody's settings decide it.
                    assert!(matches!(verdict(Action::JoinGroup, rel, actor, target), Verdict::Allow | Verdict::Deny));
                }
            }
        }
        for rel in [Relationship::MetInPerson, Relationship::Follower, Relationship::Stranger] {
            for minor in PROTECTED {
                for other in NOT_KNOWN_MINORS {
                    assert_eq!(verdict(Action::JoinGroup, rel, minor, other), Verdict::Deny, "{minor:?} joins {other:?}");
                    assert_eq!(verdict(Action::JoinGroup, rel, other, minor), Verdict::Deny, "{other:?} joins {minor:?}");
                }
            }
            for a in MINORS {
                for b in MINORS {
                    assert_eq!(verdict(Action::JoinGroup, rel, a, b), Verdict::Allow, "a class forms its group");
                }
            }
        }
    }

    #[test]
    fn meeting_in_person_always_lets_a_friend_request_through() {
        let mut closed = settings::default_privacy();
        closed.friend_requests_from = Audience::AUDIENCE_NOBODY.into();
        for actor in AgeBand::ALL {
            for target in AgeBand::ALL {
                let cell = verdict(Action::FriendRequest, Relationship::MetInPerson, actor, target);
                assert!(admits(cell, Relationship::MetInPerson, &closed), "{actor:?} -> {target:?}");
            }
        }
    }

    #[test]
    fn strangers_meet_by_position_within_their_own_group_only() {
        for actor in AgeBand::ALL {
            for target in AgeBand::ALL {
                let same = (actor.is_known_minor() && target.is_known_minor())
                    || (actor == AgeBand::Adult && target == AgeBand::Adult);
                assert_eq!(
                    allowed(Action::Nearby, Relationship::Stranger, actor, target),
                    same,
                    "{actor:?} {target:?}"
                );
                assert_eq!(allowed(Action::SuggestToFollow, Relationship::Stranger, actor, target), same);
            }
        }
    }

    #[test]
    fn a_minor_s_footprints_reach_friends_only() {
        for target in PROTECTED {
            for rel in [Relationship::FriendOfFriend, Relationship::Follower, Relationship::Stranger] {
                for actor in AgeBand::ALL {
                    assert!(!allowed(Action::SeeFootprints, rel, actor, target));
                }
            }
            assert!(allowed(Action::SeeFootprints, Relationship::Friend, AgeBand::Adult, target));
        }
    }

    #[test]
    fn from_sixteen_a_minor_may_post_publicly() {
        assert!(!may_post_publicly_as(AgeBand::Child13To15));
        assert!(!may_post_publicly_as(AgeBand::Unknown));
        assert!(may_post_publicly_as(AgeBand::Teen16To17) && may_post_publicly_as(AgeBand::Adult));
    }

    #[test]
    fn only_an_adult_tags_a_place_for_everyone() {
        for band in AgeBand::ALL {
            assert_eq!(may_tag_place_publicly_as(band), band == AgeBand::Adult, "{band:?}");
        }
    }

    #[test]
    fn settings_still_narrow_what_the_table_allows() {
        let mut friends_only = settings::default_privacy();
        friends_only.friend_requests_from = Audience::AUDIENCE_FRIENDS.into();
        let cell = verdict(Action::FriendRequest, Relationship::Stranger, AgeBand::Teen16To17, AgeBand::Teen16To17);
        assert!(!admits(cell, Relationship::Stranger, &friends_only));
        assert!(admits(Verdict::Setting(Setting::FriendRequests), Relationship::Friend, &friends_only));
    }

    /// The table in the docs is the one in the code. Write it with
    /// `TOKULY_WRITE_REACH_TABLE=1 cargo test -p tokuly-social reach`.
    #[test]
    fn the_docs_show_this_table() {
        const START: &str = "<!-- reach-table:start (generated by tokuly_social::reach::markdown) -->\n";
        const END: &str = "<!-- reach-table:end -->";
        let path =
            std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("../../../docs/develop/backend/cross-domain.md");
        let doc = std::fs::read_to_string(&path).unwrap();
        let (Some(start), Some(end)) = (doc.find(START), doc.find(END)) else {
            panic!("{} has no reach-table markers", path.display());
        };
        let generated = markdown();
        let current = &doc[start + START.len()..end];
        if std::env::var_os("TOKULY_WRITE_REACH_TABLE").is_some() {
            let written = format!("{}{START}\n{generated}{}", &doc[..start], &doc[end..]);
            std::fs::write(&path, written).unwrap();
            return;
        }
        assert_eq!(current.trim(), generated.trim(), "regenerate with TOKULY_WRITE_REACH_TABLE=1");
    }

    /// Person-to-person decisions go through this module. A crate that
    /// reads a minor's age for something new fails here: route it through
    /// [`may`], or, for a limit that concerns only the person themselves,
    /// add it below with the reason.
    #[test]
    fn nobody_else_decides_by_age() {
        const ASKS: [&str; 7] = [
            "age::is_minor(",
            "age::minors_among(",
            "age::age_groups_among(",
            "age::age_group(",
            "age::bands_among(",
            "age::band(",
            "age::minor_on(",
        ];
        // (file under backend/crates, why it may read the age itself)
        const SELF_REGARDING: [(&str, &str); 9] = [
            ("federation/src/accounts.rs", "a minor's own account does not federate"),
            ("dev/src/mini_apps.rs", "what third-party apps get of a minor"),
            ("live/src/gifts.rs", "a minor receives no paid gifts"),
            ("notes/src/remote.rs", "a minor reader sees no posts from other servers"),
            ("notify/src/preferences.rs", "the push preview default at sign-up"),
            ("chat/src/assist/settings.rs", "the AI consent default at sign-up"),
            ("wallet/src/spending.rs", "a minor's own monthly payment limit"),
            ("feed/src/news/training.rs", "a minor's reading is never training data"),
            ("social/src/people.rs", "nearby and school indexes are kept per age group; the policy decides"),
        ];
        let root = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("..");
        let mut offenders = Vec::new();
        let mut stack = vec![root.clone()];
        while let Some(dir) = stack.pop() {
            for entry in std::fs::read_dir(&dir).unwrap() {
                let path = entry.unwrap().path();
                let relative = path.strip_prefix(&root).unwrap().to_string_lossy().replace('\\', "/");
                if path.is_dir() {
                    let skip =
                        relative.starts_with("identity") || relative.ends_with("/tests") || relative.contains("target");
                    if !skip {
                        stack.push(path);
                    }
                    continue;
                }
                if !relative.ends_with(".rs") || relative == "social/src/reach.rs" || !relative.contains("/src/") {
                    continue;
                }
                let text = std::fs::read_to_string(&path).unwrap();
                if ASKS.iter().any(|ask| text.contains(ask))
                    && !SELF_REGARDING.iter().any(|(file, _)| *file == relative)
                {
                    offenders.push(relative);
                }
            }
        }
        offenders.sort();
        assert!(offenders.is_empty(), "decide through tokuly_social::reach instead: {offenders:?}");
    }
}
