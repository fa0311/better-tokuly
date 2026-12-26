//! What is there for a viewer right now, whatever it is: the one question for
//! everything that shows a copy of a subject (a search hit) or something that
//! must vanish together with it (a place on the map).
//!
//! The domain that has the subject says who it is for
//! (`SubjectResolver::seen_among`: its audience, the owner's lock, the mark
//! for adults only, deletion). What holds for everybody's things alike is
//! added here, once, so that no domain can forget it: nothing across a block
//! in either direction, and nothing of a suspended or deleted account. The
//! owner has their own.
use std::collections::{HashMap, HashSet};

use tokuly_core::prelude::*;
use tokuly_proto::common::SubjectType;

use crate::graph;

/// A subject: its type's number and its ID.
pub type Key = (i32, Uuid);

/// Of `subjects`, those that are there for `viewer` (`None`: a visitor) at
/// this moment. Each domain is asked once for all of its subjects. A type
/// this process does not serve has nobody to answer, so nothing of it is.
pub async fn seen(
    core: &Core,
    viewer: Option<Uuid>,
    subjects: impl IntoIterator<Item = Key>,
) -> AppResult<HashSet<Key>> {
    let mut asked: HashMap<i32, HashSet<Uuid>> = HashMap::new();
    for (kind, id) in subjects {
        asked.entry(kind).or_default().insert(id);
    }
    let domains = asked.into_iter().filter_map(|(kind, ids)| {
        let subject_type = buffa::EnumValue::<SubjectType>::from(kind).as_known()?;
        core.subjects.is_registered(subject_type).then_some(async move {
            let seen = core.subjects.seen_among(subject_type, &Vec::from_iter(ids), viewer).await?;
            AppResult::Ok(seen.into_iter().map(move |(id, owner)| ((kind, id), owner)))
        })
    });
    let answers = futures::future::try_join_all(domains).await?;
    let mut seen: HashMap<Key, Uuid> = answers.into_iter().flatten().collect();
    let owners: HashSet<Uuid> =
        seen.values().copied().filter(|owner| !owner.is_nil() && viewer != Some(*owner)).collect();
    if owners.is_empty() {
        return Ok(seen.into_keys().collect());
    }
    let owners = Vec::from_iter(owners);
    let hidden = async {
        match viewer {
            Some(viewer) => graph::blocked_ids_either(core, viewer).await,
            None => Ok(Vec::new()),
        }
    };
    let (active, hidden) = tokio::try_join!(tokuly_identity::users::filter_active(core, &owners), hidden)?;
    let mut shown: HashSet<Uuid> = active.into_iter().collect();
    for owner in &hidden {
        shown.remove(owner);
    }
    seen.retain(|_, owner| owner.is_nil() || viewer == Some(*owner) || shown.contains(owner));
    Ok(seen.into_keys().collect())
}

/// How long after an account was locked or suspended, or deleted, a domain may
/// still have rows that say otherwise: its worker applies it in moments, and
/// its hourly job what a worker missed.
const APPLIED_WITHIN: &str = "1 day";

/// Whose things a stored number of "what is open to everyone" may still count
/// although they are not there for a reader ([`apart`]).
#[derive(Debug, Clone, Default, PartialEq, Eq)]
pub struct Apart {
    /// They do not exist for the reader: in a block with them, or suspended or
    /// deleted so lately that a domain may not have applied it yet. Nothing of
    /// them is shown, their name in a list of people included.
    pub gone: Vec<Uuid>,
    /// Locked so lately, and the reader is no friend and does not follow them:
    /// what they posted is not shown, they themselves are.
    pub locked: Vec<Uuid>,
}

impl Apart {
    /// Whose posts are not there for the reader, whatever the reason.
    pub fn authors(&self) -> Vec<Uuid> {
        let all: HashSet<Uuid> = self.gone.iter().chain(&self.locked).copied().collect();
        all.into_iter().collect()
    }
}

/// Who is apart from `reader` (`None`: a visitor), given everybody in a block
/// with them (`blocked`) and whom they follow or are friends with (`tied`). A
/// domain takes their rows that still say "open" off the number it shows.
pub async fn apart(
    core: &Core,
    reader: Option<Uuid>,
    blocked: &[Uuid],
    tied: impl Fn(Uuid) -> bool,
) -> AppResult<Apart> {
    let sql = format!(
        "SELECT user_id, true FROM follow_settings WHERE locked AND updated_at > now() - interval '{APPLIED_WITHIN}'
         UNION ALL
         SELECT id, false FROM users WHERE (banned_at IS NOT NULL OR deleted_at IS NOT NULL)
            AND GREATEST(banned_at, deleted_at) > now() - interval '{APPLIED_WITHIN}'"
    );
    let lately: Vec<(Uuid, bool)> = sqlx::query_as(sqlx::AssertSqlSafe(sql)).fetch_all(&core.db).await?;
    let mut gone: HashSet<Uuid> = blocked.iter().copied().collect();
    gone.extend(lately.iter().filter(|(_, locked)| !locked).map(|(owner, _)| *owner));
    let mut locked: HashSet<Uuid> =
        lately.into_iter().filter(|(owner, locked)| *locked && !tied(*owner)).map(|(owner, _)| owner).collect();
    if let Some(reader) = reader {
        gone.remove(&reader);
        locked.remove(&reader);
    }
    Ok(Apart { gone: gone.into_iter().collect(), locked: locked.into_iter().collect() })
}

/// [`Apart::authors`] for whoever has not read `viewer`'s blocks and ties.
pub async fn maybe_miscounted(core: &Core, viewer: Option<Uuid>) -> AppResult<Vec<Uuid>> {
    let Some(viewer) = viewer else { return Ok(apart(core, None, &[], |_| false).await?.authors()) };
    let (blocked, friends, following) = tokio::try_join!(
        graph::blocked_ids_either(core, viewer),
        graph::friend_ids(core, viewer),
        graph::following_ids(core, viewer)
    )?;
    let tied: HashSet<Uuid> = friends.into_iter().chain(following).collect();
    Ok(apart(core, Some(viewer), &blocked, |owner| tied.contains(&owner)).await?.authors())
}
