//! What the stamp domain plugs into the generic domains: subject resolvers,
//! so packs can be liked, commented on and reported and single stamps
//! reported, the number of packs on their maker's profile, and the personal
//! data export.
use std::{collections::HashMap, sync::Arc};

use async_trait::async_trait;
use tokuly_core::{
    adults_only::Marks,
    export::DataExporter,
    ids::Ref,
    prelude::*,
    subject::{Numbers, Seen, SubjectInfo, SubjectResolver},
};
use tokuly_identity::{Identity, ProfileExtension};
use tokuly_proto::{common::SubjectType, identity::Profile};

use crate::{
    access::Viewer,
    model::{PackRow, StampView},
    packs, stamps, store,
};

/// Registers the resolvers, the profile's count and the exporter. Called once from `Stamp::new`.
pub fn register(core: &Core, identity: &Identity) {
    core.subjects.register(SubjectType::SUBJECT_TYPE_STAMP_PACK, Arc::new(PackSubjects { core: core.clone() }));
    core.subjects.register(SubjectType::SUBJECT_TYPE_STAMP, Arc::new(StampSubjects { core: core.clone() }));
    core.content_tables.register(&[("stamp_packs", "stamp_packs"), ("stamps", "stamps")]);
    core.exporters.register(Arc::new(StampExporter { core: core.clone() }));
    identity.add_profile_extension(Arc::new(PackCount { core: core.clone() }));
}

/// Fills in `ProfileStats.stamp_pack_count`: the owner's packs in the store as the viewer finds them
/// (a draft or a pack in review is not in it, not even for its maker).
struct PackCount {
    core: Core,
}

#[async_trait]
impl ProfileExtension for PackCount {
    async fn enrich_profile(&self, viewer: Option<Uuid>, owner: Uuid, profile: &mut Profile) -> AppResult<()> {
        let count = store::count_by_creator(&self.core, viewer, owner).await?;
        profile.stats.get_or_insert_default().stamp_pack_count = count.min(i64::from(i32::MAX)) as i32;
        Ok(())
    }
}

/// Generic domains know viewers only by ID, so nobody is staff here.
fn viewer_of(user_id: Option<Uuid>) -> Viewer {
    user_id.map(Viewer::user).unwrap_or_default()
}

/// `SubjectInfo::owner_id` of official packs and their stamps: they belong
/// to the platform, so there is no user to notify.
const NO_OWNER: Uuid = Uuid::nil();

struct PackSubjects {
    core: Core,
}

#[async_trait]
impl SubjectResolver for PackSubjects {
    /// The store is one for everybody.
    fn decides_on_blocks(&self) -> bool {
        true
    }

    fn marks(&self) -> Option<Marks> {
        Some(packs::MARKS)
    }

    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        // A malformed ID names no pack; that is "not found", not a client error.
        if Ref::parse(id).is_err() {
            return Ok(None);
        }
        let Some(pack) = packs::find(&self.core, id).await? else { return Ok(None) };
        let holding = packs::holding(&self.core, viewer, pack.id).await?;
        if !viewer_of(viewer).can_view(&pack.facts(), holding) {
            return Ok(None);
        }
        Ok(Some(SubjectInfo {
            id: pack.id,
            owner_id: pack.creator_id.unwrap_or(NO_OWNER),
            title: pack.name.clone(),
            path: pack.path(),
            image_url: pack.cover_url(),
            // Likes and comments belong to the store page.
            interactions_enabled: pack.is_published(),
            own_replies: false,
        }))
    }

    /// The packs in the store, as the store shows them to the viewer: a draft
    /// or one that was taken out of it is not there, not even for its maker.
    async fn seen_among(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<Seen> {
        let mut packs = packs::find_many(&self.core, ids).await?;
        packs.retain(PackRow::is_published);
        let holdings = packs::holdings(&self.core, viewer, ids).await?;
        let viewer = viewer_of(viewer);
        packs.retain(|pack| viewer.can_view(&pack.facts(), holdings.get(&pack.id).copied().unwrap_or_default()));
        Ok(packs.into_iter().map(|pack| (pack.id, pack.creator_id.unwrap_or(NO_OWNER))).collect())
    }

    /// How many stamps a pack has for the viewer: its maker has those that wait for review too.
    async fn numbers_now(&self, ids: &[Uuid], viewer: Option<Uuid>) -> AppResult<HashMap<Uuid, Numbers>> {
        let packs = packs::find_many(&self.core, ids).await?;
        let viewer = viewer_of(viewer);
        let of = |pack: &PackRow| ("stamp_count".to_owned(), pack.visible_stamp_count(&viewer).into());
        Ok(packs.iter().map(|pack| (pack.id, Numbers::from_iter([of(pack)]))).collect())
    }

    async fn counter_changed(&self, id: Uuid, counter: &str, delta: i64) -> AppResult<()> {
        let sql = match counter {
            "like_count" => "UPDATE stamp_packs SET like_count = GREATEST(like_count + $2, 0) WHERE id = $1",
            "comment_count" => "UPDATE stamp_packs SET comment_count = GREATEST(comment_count + $2, 0) WHERE id = $1",
            _ => return Ok(()),
        };
        sqlx::query(sql).bind(id).bind(delta).execute(&self.core.db).await?;
        Ok(())
    }
}

struct StampSubjects {
    core: Core,
}

#[async_trait]
impl SubjectResolver for StampSubjects {
    /// Names nobody for a personal stamp of somebody else. Whoever received one
    /// is not told whose it is (`StampRef`), and a subject with an owner is kept
    /// from people in a block with them: blocking somebody would show whether
    /// the stamp is theirs, and who the persona in an anonymous group is that sent it.
    /// A report names nobody either: its case asks for the owner (`tokuly_admin::HiddenOwners`).
    async fn resolve(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<SubjectInfo>> {
        let found = self.lookup(id, viewer).await?;
        Ok(found.map(|(view, info)| {
            let told = view.pack_id.is_some() || view.owner_id == viewer;
            if told { info } else { SubjectInfo { owner_id: NO_OWNER, ..info } }
        }))
    }
}

impl StampSubjects {
    async fn lookup(&self, id: &str, viewer: Option<Uuid>) -> AppResult<Option<(StampView, SubjectInfo)>> {
        let Ok(stamp_id) = Uuid::parse_str(id) else { return Ok(None) };
        let Some(view) =
            stamps::view(&self.core, viewer, stamp_id).await?.filter(|view| view.visible_to(&viewer_of(viewer)))
        else {
            return Ok(None);
        };
        let path = match view.pack_id {
            Some(pack_id) => packs::find_by_id(&self.core.db, pack_id).await?.map(|pack| pack.path()),
            None => None,
        };
        let info = SubjectInfo {
            id: view.id,
            owner_id: view.responsible_user().unwrap_or(NO_OWNER),
            title: if view.name.is_empty() { "スタンプ".to_owned() } else { view.name.clone() },
            path: path.unwrap_or(tokuly_core::pages::STAMPS),
            image_url: Some(view.image_url.clone()).filter(|url| !url.is_empty()),
            // A single stamp can be reported, not liked or commented on.
            interactions_enabled: false,
            own_replies: false,
        };
        Ok(Some((view, info)))
    }
}

struct StampExporter {
    core: Core,
}

#[async_trait]
impl DataExporter for StampExporter {
    fn name(&self) -> &'static str {
        "stamp"
    }

    async fn export(&self, user_id: Uuid) -> AppResult<serde_json::Value> {
        let db = &self.core.db;
        let section = |sql: &'static str| async move {
            let rows: Vec<serde_json::Value> = sqlx::query_scalar(sql).bind(user_id).fetch_all(db).await?;
            AppResult::Ok(serde_json::Value::Array(rows))
        };
        Ok(serde_json::json!({
            "packs": section(
                "SELECT jsonb_build_object('id', p.id, 'name', p.name, 'description', p.description, 'tags', p.tags, 'price', p.price, 'adults_only', p.adults_only,
                        'status', p.status, 'created_at', p.created_at, 'published_at', p.published_at,
                        'stamps', (SELECT COALESCE(jsonb_agg(jsonb_build_object('id', s.id, 'name', s.name, 'emoji', s.emoji,
                                          'keywords', s.keywords, 'image_url', s.image_url, 'animation_url', s.animation_url)
                                          ORDER BY s.position, s.id), '[]')
                                   FROM stamps s WHERE s.pack_id = p.id))
                 FROM stamp_packs p WHERE p.creator_id = $1 ORDER BY p.id"
            ).await?,
            "personal_stamps": section(
                "SELECT jsonb_build_object('id', id, 'name', name, 'emoji', emoji, 'keywords', keywords, 'image_url', image_url,
                        'animation_url', animation_url, 'created_at', created_at)
                 FROM stamps WHERE owner_id = $1 ORDER BY position, id"
            ).await?,
            "installed_packs": section(
                "SELECT jsonb_build_object('pack_id', i.pack_id, 'name', p.name, 'installed_at', i.installed_at)
                 FROM stamp_pack_installs i JOIN stamp_packs p ON p.id = i.pack_id WHERE i.user_id = $1 ORDER BY i.position"
            ).await?,
            "purchases": section(
                "SELECT jsonb_build_object('pack_id', o.pack_id, 'name', p.name, 'price', o.price, 'purchased_at', o.purchased_at)
                 FROM stamp_pack_purchases o JOIN stamp_packs p ON p.id = o.pack_id WHERE o.user_id = $1 ORDER BY o.purchased_at"
            ).await?,
            "favorite_stamps": section(
                "SELECT jsonb_build_object('stamp_id', stamp_id, 'added_at', created_at) FROM stamp_favorites WHERE user_id = $1 ORDER BY created_at"
            ).await?,
            "usage_log": section(
                "SELECT jsonb_build_object('stamp_id', stamp_id, 'context', context, 'sent_at', created_at)
                 FROM stamp_usage WHERE user_id = $1 ORDER BY id"
            ).await?,
        }))
    }
}
