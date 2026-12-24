//! The reach policy: whether one person may reach another, for every
//! person-to-person action of the product, in one table and one function.
//!
//! The table is [`verdict`]: one exhaustive `match` on the action and how the
//! actor is related to the target ([`Relationship`]), the same for every age:
//! nothing here takes one. A cell is [`Verdict::Allow`] or one of the
//! target's privacy settings ([`Verdict::Setting`]: met against the
//! relationship; [`Verdict::SettingEveryone`]: only when the setting lets
//! everyone in). The compiler checks that every cell has a value; the table
//! in `docs/develop/backend/cross-domain.md` is generated from it
//! ([`markdown`]) and a test fails when the two differ.
//!
//! [`may`], [`may_many`] (one actor, many targets) and [`actors_who_may`]
//! (many actors, one target) load the facts and look the answer up: an
//! account that is suspended or deleted, and a block in either direction,
//! deny before the table is read; then the relationship and the target's
//! stored settings. [`Facts`] is what they load, for whoever asks about
//! several actions at once. Domains call them instead of comparing audiences
//! themselves.
//!
//! The rule the table keeps (`docs/product.md`, "One Tokuly for every age"):
//! who reaches a person is decided by that person's own settings. Meeting in
//! person (QR code, invite link, nearby, bump) always lets a friend request
//! through.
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
    /// Following someone, or asking to when their account is locked (the
    /// request notifies them).
    Follow,
    /// Joining a group conversation the target is a member of, by an invite
    /// (a link, its QR code): from then on each reads what the other writes
    /// there. Being added by a friend is not this action.
    JoinGroup,
    /// Turning on disappearing messages in a conversation the target is in.
    Disappearing,
}

impl Action {
    pub const ALL: [Action; 12] = [
        Self::Find,
        Self::Suggest,
        Self::MatchContacts,
        Self::SuggestToFollow,
        Self::FriendRequest,
        Self::Nearby,
        Self::DirectMessage,
        Self::Call,
        Self::SeeFootprints,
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
            Self::Setting(setting) => format!("`{}`", setting.name()),
            Self::SettingEveryone(setting) => format!("`{}` = everyone", setting.name()),
        }
    }
}

/// The permission table: what someone may do to a target they are related to
/// by `rel`.
pub const fn verdict(action: Action, rel: Relationship) -> Verdict {
    use Action::*;
    use Relationship::*;
    use Setting::*;
    use Verdict::{Allow, Setting as S, SettingEveryone as Everyone};
    match (action, rel) {
        (_, Myself) => Allow,

        (Find | Suggest, _) => S(Discoverable),
        (MatchContacts | SuggestToFollow, _) => Everyone(Discoverable),

        (FriendRequest, Friend | MetInPerson) => Allow,
        (FriendRequest, FriendOfFriend | Follower | Stranger) => S(FriendRequests),

        (Nearby, Friend) => Allow,
        (Nearby, MetInPerson | FriendOfFriend | Follower | Stranger) => S(NearbyDiscovery),

        (DirectMessage, _) => S(DirectMessages),
        (Call, _) => S(Calls),
        (SeeFootprints, _) => S(Footprints),
        (Follow, _) => S(Follows),

        // An invite to a group is passed on by whoever holds it, so holding
        // one says nothing about who someone is to the members.
        (JoinGroup, Friend | FriendOfFriend) => Allow,
        (JoinGroup, MetInPerson | Follower | Stranger) => S(GroupJoins),

        (Disappearing, _) => S(DisappearingMessages),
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
    let privacy = settings::privacy_of(core, target).await?;
    Ok(actors
        .into_iter()
        .filter(|actor| {
            let rel =
                if *actor == target { Relationship::Myself } else { tie(&ties, *actor, target).relationship(false) };
            admits(verdict(action, rel), rel, &privacy)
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
    /// The targets that are active and in no block with the actor. Nothing
    /// is granted on anyone else.
    targets: HashMap<Uuid, Target>,
}

struct Target {
    tie: Tie,
    privacy: PrivacySettings,
}

impl Facts {
    pub async fn load(core: &Core, actor: Option<Uuid>, targets: &[Uuid]) -> AppResult<Self> {
        let nobody = Self { actor, targets: HashMap::new() };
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
        let mut privacy = settings::privacy_of_many(core, &active).await?;
        let targets = active
            .into_iter()
            .filter_map(|id| {
                let tie = actor.map(|actor| tie(&ties, actor, id)).unwrap_or_default();
                Some((id, Target { tie, privacy: privacy.remove(&id)? }))
            })
            .collect();
        Ok(Self { actor, targets })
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
        let Target { tie, privacy } = self.targets.get(&target)?;
        let rel = match self.actor {
            Some(actor) if actor == target => Relationship::Myself,
            Some(_) => tie.relationship(in_person),
            None => Relationship::Stranger,
        };
        let admitted = |rel| admits(verdict(action, rel), rel, privacy);
        admitted(rel).then(|| Grant { relationship: rel, as_stranger: admitted(Relationship::Stranger) })
    }
}

/// Whether the setting of one of `members` of a conversation keeps `actor`
/// from doing `action` ([`Action::JoinGroup`], [`Action::Disappearing`]). Not
/// [`may_many`]: a suspended member is still a member, and a group is not
/// touched by a block between two of its members, so account state and blocks
/// are the caller's.
pub async fn kept_from_members(core: &Core, actor: Uuid, action: Action, members: &[Uuid]) -> AppResult<bool> {
    let targets: Vec<Uuid> = members.iter().copied().filter(|id| *id != actor).collect();
    if targets.is_empty() {
        return Ok(false);
    }
    let ties = ties_of(core, &vec![actor; targets.len()], &targets).await?;
    let privacy = settings::privacy_of_many(core, &targets).await?;
    Ok(targets.iter().any(|id| {
        let rel = tie(&ties, actor, *id).relationship(false);
        !privacy.get(id).is_some_and(|privacy| admits(verdict(action, rel), rel, privacy))
    }))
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

/// The table as Markdown, for `docs/develop/backend/cross-domain.md`: a row
/// per action and a column per relationship.
pub fn markdown() -> String {
    let mut out = format!("| action | {} |\n", Relationship::ALL.map(Relationship::name).join(" | "));
    out.push_str(&format!("|---|{}\n", "---|".repeat(Relationship::ALL.len())));
    for action in Action::ALL {
        let cells = Relationship::ALL.map(|rel| verdict(action, rel).describe()).join(" | ");
        out.push_str(&format!("| {} | {cells} |\n", action.name()));
    }
    out
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn meeting_in_person_always_lets_a_friend_request_through() {
        let mut closed = settings::default_privacy();
        closed.friend_requests_from = Audience::AUDIENCE_NOBODY.into();
        let cell = verdict(Action::FriendRequest, Relationship::MetInPerson);
        assert!(admits(cell, Relationship::MetInPerson, &closed));
    }

    #[test]
    fn a_link_to_a_group_lets_in_whom_every_member_s_setting_does() {
        let mut privacy = settings::default_privacy();
        let cell = |rel| verdict(Action::JoinGroup, rel);
        assert!(admits(cell(Relationship::Stranger), Relationship::Stranger, &privacy));
        privacy.group_joins_from = Audience::AUDIENCE_FRIENDS_OF_FRIENDS.into();
        for rel in [Relationship::MetInPerson, Relationship::Follower, Relationship::Stranger] {
            assert!(!admits(cell(rel), rel, &privacy), "{rel:?}");
        }
        assert!(admits(cell(Relationship::FriendOfFriend), Relationship::FriendOfFriend, &privacy));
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
        let cell = verdict(Action::FriendRequest, Relationship::Stranger);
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
        const SELF_REGARDING: [(&str, &str); 10] = [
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
