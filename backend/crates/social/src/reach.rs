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
//! [`may`], [`may_many`] (one actor, many targets) and [`actors_who_may`]
//! (many actors, one target) load the facts and look the answer up: an
//! account that is suspended or deleted, and a block in either direction,
//! deny before the table is read; then the relationship, both bands and the
//! target's stored settings. [`Facts`] is what they load, for whoever asks about
//! several actions at once. Domains call them instead of comparing ages or
//! audiences themselves; only self-regarding limits (a minor's own payment
//! limit, federation, defaults) read the band directly
//! (`tokuly_identity::age`, the one place that computes age).
//!
//! The rule the table keeps (`docs/product.md`, Minors): unknown adults do
//! not reach minors. Minors find and ask any minor; adults reach a minor
//! through friends of friends only; meeting in person (QR code, invite link,
//! nearby, bump) always lets a friend request through. An account without a
//! birthdate is protected like a minor and is nobody's fellow minor; so is
//! one whose birthdate a moderator has to decide between a minor's and an
//! adult's (`AgeBand::TeenOrAdult`).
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
    /// Reaching someone with an `@handle` in a note, a short or a comment: they
    /// are told. The handle links either way, so that the author does not
    /// learn that it was denied.
    Mention,
    /// Following someone, or asking to when their account is locked (the
    /// request notifies them). Where denied, a locked account's request looks
    /// like one that waits.
    Follow,
    /// Joining a group conversation the target is a member of, by an invite
    /// (a link, its QR code): from then on each reads what the other writes
    /// there. Being added by a friend is not this action. The members' setting
    /// is there for everyone: without it a link that refuses one more adult
    /// could only mean a minor among the members.
    JoinGroup,
    /// Turning on disappearing messages in a conversation the target is in.
    /// What an adult wrote to a minor stays, whoever they are to each other,
    /// unless the minor turns it on. The setting is there for everyone:
    /// without it a refusal could only mean a minor.
    Disappearing,
}

impl Action {
    pub const ALL: [Action; 14] = [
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
        Self::Disappearing,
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
            Self::Disappearing => "Turn on disappearing messages (the target is in the conversation)",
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
    Follows,
    GroupJoins,
    DisappearingMessages,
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
            Self::Follows => "follows_from",
            Self::GroupJoins => "group_joins_from",
            Self::DisappearingMessages => "disappearing_messages_from",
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
        // asks to, locked account or not. The setting is there for everyone:
        // without it a refused follow could only mean a minor.
        (Follow, Friend | FriendOfFriend) => S(Follows),
        (Follow, MetInPerson | Follower | Stranger) => {
            if adult_toward_minor {
                Deny
            } else {
                S(Follows)
            }
        }

        // An invite to a group is passed on by whoever holds it, so holding
        // one says nothing about who someone is to the members: an adult
        // and a minor who are strangers do not end up in one conversation
        // through it, whichever of the two joins. Minors meet minors (a
        // class makes its group), adults meet adults, where the member's own
        // setting lets strangers in.
        (JoinGroup, Friend | FriendOfFriend) => Allow,
        (JoinGroup, MetInPerson | Follower | Stranger) => {
            if same_group {
                S(GroupJoins)
            } else {
                Deny
            }
        }

        // Messages that go by themselves take with them what a minor could
        // show somebody: a friend who is an adult does not decide that either.
        (Disappearing, _) => {
            if adult_toward_minor {
                Deny
            } else {
                S(DisappearingMessages)
            }
        }

        // Where a minor has been reaches their friends only.
        (SeeFootprints, Friend) => S(Footprints),
        (SeeFootprints, MetInPerson | FriendOfFriend | Follower | Stranger) => match target {
            Adult => S(Footprints),
            Child13To15 | Teen16To17 | Unknown | TeenOrAdult => Deny,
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
        Setting::Follows => privacy.follows_from,
        Setting::GroupJoins => privacy.group_joins_from,
        Setting::DisappearingMessages => privacy.disappearing_messages_from,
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

/// The members of `actors` who may do `action` to `target`: [`may`] for many
/// actors, in as many queries as for one. For whoever decides about people
/// that wait for one account (its follow requests).
pub async fn actors_who_may(core: &Core, actors: &[Uuid], target: Uuid, action: Action) -> AppResult<HashSet<Uuid>> {
    let mut actors: Vec<Uuid> = actors.to_vec();
    actors.sort_unstable();
    actors.dedup();
    if actors.is_empty() || users::filter_active(core, &[target]).await?.is_empty() {
        return Ok(HashSet::new());
    }
    let blocked: HashSet<Uuid> = graph::blocked_ids_either(core, target).await?.into_iter().collect();
    actors.retain(|id| !blocked.contains(id));
    let ties = ties_of(core, &actors, &vec![target; actors.len()]).await?;
    let mut everyone = actors.clone();
    everyone.push(target);
    let bands = age::bands_among(core, &everyone).await?;
    let band_of = |id: &Uuid| bands.get(id).copied().unwrap_or(AgeBand::Unknown);
    let privacy = settings::privacy_of(core, target).await?;
    Ok(actors
        .into_iter()
        .filter(|actor| {
            let rel =
                if *actor == target { Relationship::Myself } else { tie(&ties, *actor, target).relationship(false) };
            admits(verdict(action, rel, band_of(actor), band_of(&target)), rel, &privacy)
        })
        .collect())
}

/// [`may_many`] with how each was let in.
pub async fn allowed_among(
    core: &Core,
    actor: Option<Uuid>,
    targets: &[Uuid],
    action: Action,
    in_person: bool,
) -> AppResult<HashMap<Uuid, Grant>> {
    let facts = Facts::load(core, actor, targets).await?;
    Ok(facts.targets.keys().filter_map(|id| Some((*id, facts.grant(*id, action, in_person)?))).collect())
}

/// What the table is read with, loaded once for one actor and many targets:
/// whoever asks about several actions looks each up without another query.
pub struct Facts {
    actor: Option<Uuid>,
    actor_band: AgeBand,
    /// The targets that are active and in no block with the actor. Nothing
    /// is granted on anyone else.
    targets: HashMap<Uuid, Target>,
}

struct Target {
    tie: Tie,
    band: AgeBand,
    privacy: PrivacySettings,
}

impl Facts {
    pub async fn load(core: &Core, actor: Option<Uuid>, targets: &[Uuid]) -> AppResult<Self> {
        let nobody = Self { actor, actor_band: AgeBand::Unknown, targets: HashMap::new() };
        let mut targets: Vec<Uuid> = targets.to_vec();
        targets.sort_unstable();
        targets.dedup();
        if targets.is_empty() {
            return Ok(nobody);
        }
        // Account state and blocks come first, whatever the table says.
        let mut active = users::filter_active(core, &targets).await?;
        let ties = match actor {
            Some(actor) => {
                let blocked: HashSet<Uuid> = graph::blocked_ids_either(core, actor).await?.into_iter().collect();
                active.retain(|id| !blocked.contains(id));
                ties_of(core, &vec![actor; active.len()], &active).await?
            }
            None => HashMap::new(),
        };
        if active.is_empty() {
            return Ok(nobody);
        }
        let mut everyone = active.clone();
        everyone.extend(actor);
        let bands = age::bands_among(core, &everyone).await?;
        let band_of = |id: &Uuid| bands.get(id).copied().unwrap_or(AgeBand::Unknown);
        let mut privacy = settings::privacy_of_many(core, &active).await?;
        let targets = active
            .into_iter()
            .filter_map(|id| {
                let tie = actor.map(|actor| tie(&ties, actor, id)).unwrap_or_default();
                Some((id, Target { tie, band: band_of(&id), privacy: privacy.remove(&id)? }))
            })
            .collect();
        Ok(Self { actor, actor_band: actor.as_ref().map_or(AgeBand::Unknown, band_of), targets })
    }

    /// Whether anything may be granted on `target`: active, and in no block
    /// with the actor. To the actor anyone else does not exist.
    pub fn knows(&self, target: Uuid) -> bool {
        self.targets.contains_key(&target)
    }

    /// Whether the actor and `target` are friends.
    pub fn are_friends(&self, target: Uuid) -> bool {
        self.targets.get(&target).is_some_and(|target| target.tie.friends)
    }

    /// [`may`], from the facts.
    pub fn may(&self, target: Uuid, action: Action) -> bool {
        self.grant(target, action, false).is_some()
    }

    /// What the table grants the actor on `target`, if anything.
    pub fn grant(&self, target: Uuid, action: Action, in_person: bool) -> Option<Grant> {
        let Target { tie, band, privacy } = self.targets.get(&target)?;
        let rel = match self.actor {
            Some(actor) if actor == target => Relationship::Myself,
            Some(_) => tie.relationship(in_person),
            None => Relationship::Stranger,
        };
        let admitted = |rel| admits(verdict(action, rel, self.actor_band, *band), rel, privacy);
        admitted(rel).then(|| Grant { relationship: rel, as_stranger: admitted(Relationship::Stranger) })
    }
}

/// Whether the policy keeps `actor` from doing `action` ([`Action::JoinGroup`],
/// [`Action::Disappearing`]) because of one of `members` of a conversation. Not
/// [`may_many`]: a suspended member is still a member, and a group is not
/// touched by a block between two of its members, so account state and blocks
/// are the caller's.
pub async fn kept_from_members(core: &Core, actor: Uuid, action: Action, members: &[Uuid]) -> AppResult<bool> {
    let targets: Vec<Uuid> = members.iter().copied().filter(|id| *id != actor).collect();
    if targets.is_empty() {
        return Ok(false);
    }
    let ties = ties_of(core, &vec![actor; targets.len()], &targets).await?;
    let mut everyone = targets.clone();
    everyone.push(actor);
    let bands = age::bands_among(core, &everyone).await?;
    let band_of = |id: &Uuid| bands.get(id).copied().unwrap_or(AgeBand::Unknown);
    let actor_band = band_of(&actor);
    let privacy = settings::privacy_of_many(core, &targets).await?;
    Ok(targets.iter().any(|id| {
        let rel = tie(&ties, actor, *id).relationship(false);
        let cell = verdict(action, rel, actor_band, band_of(id));
        !privacy.get(id).is_some_and(|privacy| admits(cell, rel, privacy))
    }))
}

/// How the two of each of many pairs stand to each other today, for whoever
/// asks the table itself ([`verdict`]) and not the target's settings, blocks
/// and account states: what was begun before ([`crate::age_limits`]).
pub(crate) struct Pairs {
    ties: Ties,
    bands: HashMap<Uuid, AgeBand>,
}

impl Pairs {
    /// Of each actor and the target at the same position.
    pub(crate) async fn load(core: &Core, actors: &[Uuid], targets: &[Uuid]) -> AppResult<Self> {
        let ties = ties_of(core, actors, targets).await?;
        Ok(Self { ties, bands: age::bands_among(core, &[actors, targets].concat()).await? })
    }

    /// Their tie, and the bands of the actor and the target.
    pub(crate) fn of(&self, actor: Uuid, target: Uuid, in_person: bool) -> (Relationship, AgeBand, AgeBand) {
        let band_of = |id: Uuid| self.bands.get(&id).copied().unwrap_or(AgeBand::Unknown);
        let rel =
            if actor == target { Relationship::Myself } else { tie(&self.ties, actor, target).relationship(in_person) };
        (rel, band_of(actor), band_of(target))
    }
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
              WHERE $2 AND u.id <> $1 AND u.deleted_at IS NULL AND u.birthdate_oldest > $3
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

/// Whether something of someone in `band` that everyone may see may tell a
/// place (a note's place tag, a place of their own on the map): only from 18. A minor's footprints reach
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

/// Those of `authors` whose place tag everyone may see today
/// ([`may_tag_place_publicly_as`]). What is shown follows the author's age
/// on the day it is read: a place tagged on a public note before the rule,
/// or by someone whose birthdate changed since, stays stored and is
/// withheld from everyone but the author until they are 18. A public place of
/// their own on the map is read as one for friends the same way.
pub async fn public_place_taggers_among(core: &Core, authors: &[Uuid]) -> AppResult<HashSet<Uuid>> {
    let bands = age::bands_among(core, authors).await?;
    Ok(bands.into_iter().filter(|(_, band)| may_tag_place_publicly_as(*band)).map(|(id, _)| id).collect())
}

/// [`may_post_publicly_as`] for `author` today.
pub async fn may_post_publicly(core: &Core, author: Uuid) -> AppResult<bool> {
    Ok(everyone(core, author).await?.is_some())
}

/// Those of `authors` who may open something to everyone today
/// ([`may_post_publicly_as`]), for a reader that filters many owners at
/// once (search results).
pub async fn public_posters_among(core: &Core, authors: &[Uuid]) -> AppResult<HashSet<Uuid>> {
    let bands = age::bands_among(core, authors).await?;
    Ok(bands.into_iter().filter(|(_, band)| may_post_publicly_as(*band)).map(|(id, _)| id).collect())
}

/// Leaves out of a listing for everyone what is there because it is open to
/// everyone, of owners who may not open anything today
/// ([`public_posters_among`], asked once for all rows): what an account
/// under 16 opened before the rule keeps its audience and is not listed.
/// `owner` answers `None` for a row the viewer gets for another reason
/// (their own, a friend's). Cut the page before calling this: a dropped row
/// must not read as the end of the listing.
pub async fn retain_public_posters<R>(
    core: &Core,
    rows: &mut Vec<R>,
    owner: impl Fn(&R) -> Option<Uuid>,
) -> AppResult<()> {
    let mut owners: Vec<Uuid> = rows.iter().filter_map(&owner).collect();
    owners.sort_unstable();
    owners.dedup();
    if owners.is_empty() {
        return Ok(());
    }
    let posters = public_posters_among(core, &owners).await?;
    rows.retain(|row| owner(row).is_none_or(|owner| posters.contains(&owner)));
    Ok(())
}

/// The proof that `author` may open something to everyone today
/// ([`may_post_publicly_as`]): what a domain needs to store anything as
/// public, listed or readable by guests (`tokuly_identity::age::Everyone`).
pub async fn everyone(core: &Core, author: Uuid) -> AppResult<Option<age::Everyone>> {
    age::everyone(core, author).await
}

/// [`everyone`] on the caller's transaction.
pub async fn everyone_in(conn: &mut sqlx::PgConnection, author: Uuid) -> AppResult<Option<age::Everyone>> {
    age::everyone_in(conn, author).await
}

/// For SQL that lists people to strangers in bulk (a ranking of everyone's
/// footprints), where asking per pair is not possible: only accounts born on
/// this day or before are listed, the adults of the [`Action::SeeFootprints`]
/// row for strangers. Use as `u.birthdate <= $n` (no birthdate is never
/// listed).
pub fn strangers_see_footprints_of_born_by() -> chrono::NaiveDate {
    age::adult_if_born_by(chrono::Utc::now().date_naive())
}

/// [`public_place_taggers_among`] for SQL that picks places page by page or
/// takes the nearest, where filtering afterwards would give short pages or
/// the wrong one: everyone sees the public places of accounts born on this day
/// or before. Use as `birthdate <= $n`, with a bot's owner's birthdate for a
/// bot (no birthdate is never shown to everyone).
pub fn public_places_of_born_by() -> chrono::NaiveDate {
    age::adult_if_born_by(chrono::Utc::now().date_naive())
}

/// How an actor is tied to a target, before the table names it.
#[derive(Debug, Clone, Copy, Default)]
struct Tie {
    friends: bool,
    friends_of_friends: bool,
    following: bool,
}

impl Tie {
    fn relationship(self, in_person: bool) -> Relationship {
        if self.friends {
            Relationship::Friend
        } else if in_person {
            Relationship::MetInPerson
        } else if self.friends_of_friends {
            Relationship::FriendOfFriend
        } else if self.following {
            Relationship::Follower
        } else {
            Relationship::Stranger
        }
    }
}

/// Ties by (actor, target).
type Ties = HashMap<(Uuid, Uuid), Tie>;

fn tie(ties: &Ties, actor: Uuid, target: Uuid) -> Tie {
    ties.get(&(actor, target)).copied().unwrap_or_default()
}

/// The tie of each actor to the target at the same position.
async fn ties_of(core: &Core, actors: &[Uuid], targets: &[Uuid]) -> AppResult<Ties> {
    if targets.is_empty() {
        return Ok(Ties::new());
    }
    let rows: Vec<(Uuid, Uuid, bool, bool, bool)> = sqlx::query_as(
        "SELECT t.actor, t.target,
                EXISTS(SELECT 1 FROM friendships f WHERE f.user_id = t.actor AND f.friend_id = t.target),
                EXISTS(SELECT 1 FROM friendships x JOIN friendships y ON y.friend_id = x.friend_id
                       WHERE x.user_id = t.actor AND y.user_id = t.target),
                EXISTS(SELECT 1 FROM follows w WHERE w.follower_id = t.actor AND w.followee_id = t.target)
         FROM unnest($1::uuid[], $2::uuid[]) AS t(actor, target)",
    )
    .bind(actors)
    .bind(targets)
    .fetch_all(&core.db)
    .await?;
    Ok(rows
        .into_iter()
        .map(|(actor, target, friends, friends_of_friends, following)| {
            ((actor, target), Tie { friends, friends_of_friends, following })
        })
        .collect())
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
                }
            }
        }
        for rel in [Relationship::MetInPerson, Relationship::Follower, Relationship::Stranger] {
            for minor in PROTECTED {
                for other in NOT_KNOWN_MINORS {
                    assert_eq!(
                        verdict(Action::JoinGroup, rel, minor, other),
                        Verdict::Deny,
                        "{minor:?} joins {other:?}"
                    );
                    assert_eq!(
                        verdict(Action::JoinGroup, rel, other, minor),
                        Verdict::Deny,
                        "{other:?} joins {minor:?}"
                    );
                }
            }
            for a in MINORS {
                for b in MINORS {
                    let cell = verdict(Action::JoinGroup, rel, a, b);
                    assert_eq!(cell, Verdict::Setting(Setting::GroupJoins), "a class forms its group");
                }
            }
            // An adult can choose what holds for a minor, so a link that
            // refuses an adult does not mean there is one.
            let mut closed = settings::default_privacy();
            let adults = verdict(Action::JoinGroup, rel, AgeBand::Adult, AgeBand::Adult);
            assert!(admits(adults, rel, &closed));
            closed.group_joins_from = Audience::AUDIENCE_FRIENDS_OF_FRIENDS.into();
            assert!(!admits(adults, rel, &closed));
        }
    }

    #[test]
    fn an_adult_never_turns_on_disappearing_messages_with_a_minor() {
        for rel in Relationship::ALL.into_iter().filter(|rel| *rel != Relationship::Myself) {
            for minor in PROTECTED {
                for adult in NOT_KNOWN_MINORS {
                    assert!(!allowed(Action::Disappearing, rel, adult, minor), "{rel:?} {adult:?} -> {minor:?}");
                }
            }
            for minor in MINORS {
                assert!(allowed(Action::Disappearing, rel, minor, AgeBand::Adult), "the minor may");
                assert!(allowed(Action::Disappearing, rel, minor, AgeBand::Teen16To17));
            }
            // An adult can choose what holds for a minor, so a refusal does
            // not mean there is one.
            let mut closed = settings::default_privacy();
            let adults = verdict(Action::Disappearing, rel, AgeBand::Adult, AgeBand::Adult);
            assert!(admits(adults, rel, &closed));
            closed.disappearing_messages_from = Audience::AUDIENCE_NOBODY.into();
            assert!(!admits(adults, rel, &closed));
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

    /// Whose birthdate a moderator has to decide between a minor's and an
    /// adult's reaches nobody whom either could not, and is reached by nobody
    /// who could not reach either.
    #[test]
    fn two_possible_ages_are_as_strict_as_either() {
        let others = [AgeBand::Child13To15, AgeBand::Teen16To17, AgeBand::Adult, AgeBand::Unknown];
        for (both, minor) in [(AgeBand::TeenOrAdult, AgeBand::Teen16To17), (AgeBand::Unknown, AgeBand::Child13To15)] {
            for action in Action::ALL {
                for rel in Relationship::ALL {
                    for other in others {
                        let stricter = |a: Verdict, b: Verdict| if a == Verdict::Deny { a } else { b };
                        assert_eq!(
                            verdict(action, rel, both, other),
                            stricter(verdict(action, rel, minor, other), verdict(action, rel, AgeBand::Adult, other)),
                            "{action:?} {rel:?} {both:?} -> {other:?}"
                        );
                        assert_eq!(
                            verdict(action, rel, other, both),
                            stricter(verdict(action, rel, other, minor), verdict(action, rel, other, AgeBand::Adult)),
                            "{action:?} {rel:?} {other:?} -> {both:?}"
                        );
                    }
                }
            }
        }
    }

    #[test]
    fn from_sixteen_a_minor_may_post_publicly() {
        assert!(!may_post_publicly_as(AgeBand::Child13To15));
        assert!(!may_post_publicly_as(AgeBand::Unknown));
        assert!(may_post_publicly_as(AgeBand::Teen16To17) && may_post_publicly_as(AgeBand::Adult));
        assert!(may_post_publicly_as(AgeBand::TeenOrAdult), "by either date");
    }

    #[test]
    fn only_an_adult_tags_a_place_for_everyone() {
        for band in AgeBand::ALL {
            assert_eq!(may_tag_place_publicly_as(band), band == AgeBand::Adult, "{band:?}");
        }
        // The form for SQL says the same, to the day.
        let (today, limit) = (chrono::Utc::now().date_naive(), public_places_of_born_by());
        for born in [limit, limit.succ_opt().unwrap(), limit.pred_opt().unwrap()] {
            assert_eq!(born <= limit, may_tag_place_publicly_as(AgeBand::on(Some(born), today)), "{born}");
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
        const SELF_REGARDING: [(&str, &str); 11] = [
            ("video/src/access.rs", "a minor's own viewing of age-restricted videos"),
            ("federation/src/accounts.rs", "a minor's own account does not federate"),
            ("dev/src/mini_apps.rs", "what third-party apps get of a minor"),
            ("live/src/gifts.rs", "a minor receives no paid gifts"),
            ("notes/src/remote.rs", "a minor reader sees no posts from other servers"),
            ("notify/src/preferences.rs", "the push preview default at sign-up"),
            ("chat/src/assist/settings.rs", "the AI consent default at sign-up"),
            ("wallet/src/spending.rs", "a minor's own monthly payment limit"),
            ("feed/src/news/training.rs", "a minor's reading is never training data"),
            ("geo/src/ctx.rs", "a minor's own live position is shared with nobody until they choose"),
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
