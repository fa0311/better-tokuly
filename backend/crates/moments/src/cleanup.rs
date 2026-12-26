//! Reactions to what happens elsewhere — erased accounts, moderation, uploads
//! that are gone — and the purge of what was kept for reports.
//!
//! Events are delivered at least once and not always in order: every
//! handler gives the same result when its event arrives twice, and one about
//! a row that is gone does nothing. Blocks, unfriendings and suspensions need
//! no handler: every read asks the social graph and the account's state.
use tokuly_core::{events::Event, jobs::Turns, outbound, prelude::*};
use tokuly_media::assets;
use tokuly_proto::common::SubjectType;

use crate::{
    Moments,
    events::{
        ASSET_DELETED, AssetDeleted, CONTENT_REMOVED, ContentRemoved, GROUP_LEFT, MOMENT_DELETED, MemberLeft,
        MomentDeleted, USER_DELETED, UserDeleted, VLOG_DELETED, VlogDeleted,
    },
    model::{moment_holder, reaction_holder, realmoji_holder, reason},
    vlogs::vlog_holder,
};

impl Moments {
    /// Handles one of the events the domain consumes (see `workers`).
    pub async fn handle_event(&self, event: &Event) -> AppResult<()> {
        match event.topic.as_str() {
            USER_DELETED => self.erase_account(event.data::<UserDeleted>()?.user_id).await,
            CONTENT_REMOVED => self.on_content_removed(event.data()?).await,
            GROUP_LEFT => {
                let left: MemberLeft = event.data()?;
                self.on_group_left(left.user_id, left.conversation_id).await
            }
            ASSET_DELETED => self.on_asset_deleted(event.data::<AssetDeleted>()?.asset_id).await,
            _ => Ok(()),
        }
    }

    async fn on_content_removed(&self, removed: ContentRemoved) -> AppResult<()> {
        if removed.subject_type == SubjectType::SUBJECT_TYPE_MOMENT as i32 {
            self.withdraw(removed.subject_id, reason::MODERATION, removed.moderator_id).await
        } else if removed.subject_type == SubjectType::SUBJECT_TYPE_MOMENT_REACTION as i32 {
            self.take_down_reactions("r.id = $1", removed.subject_id).await
        } else if removed.subject_type == SubjectType::SUBJECT_TYPE_VLOG as i32 {
            self.withdraw_vlog(removed.subject_id, reason::MODERATION, removed.moderator_id).await
        } else {
            Ok(())
        }
    }

    /// An upload a moment, a reaction or a library entry shows is gone: the
    /// moment is deleted, the reaction taken down, the entry removed.
    async fn on_asset_deleted(&self, asset_id: Uuid) -> AppResult<()> {
        let moment_ids: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM moments WHERE (back_asset_id = $1 OR front_asset_id = $1) AND deleted_at IS NULL",
        )
        .bind(asset_id)
        .fetch_all(&self.core.db)
        .await?;
        for moment_id in moment_ids {
            self.withdraw(moment_id, reason::MEDIA_DELETED, None).await?;
        }
        let vlog_ids: Vec<Uuid> =
            sqlx::query_scalar("SELECT id FROM moment_vlogs WHERE asset_id = $1 AND deleted_at IS NULL")
                .bind(asset_id)
                .fetch_all(&self.core.db)
                .await?;
        for vlog_id in vlog_ids {
            self.withdraw_vlog(vlog_id, reason::MEDIA_DELETED, None).await?;
        }
        self.take_down_reactions("r.asset_id = $1", asset_id).await?;
        sqlx::query("DELETE FROM moment_realmojis WHERE asset_id = $1").bind(asset_id).execute(&self.core.db).await?;
        Ok(())
    }

    /// Marks the live reactions matching `filter` (on `r`, with `$1`) as
    /// removed and tells the owners of their moments.
    async fn take_down_reactions(&self, filter: &'static str, id: Uuid) -> AppResult<()> {
        let mut tx = self.core.db.begin().await?;
        let touched: Vec<(Uuid, Uuid, Uuid)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
            "UPDATE moment_reactions r SET removed_at = now() FROM moments m
             WHERE {filter} AND r.removed_at IS NULL AND m.id = r.moment_id
             RETURNING m.id, m.user_id, r.id"
        )))
        .bind(id)
        .fetch_all(&mut *tx)
        .await?;
        let holders: Vec<String> = touched.iter().map(|(_, _, reaction_id)| reaction_holder(*reaction_id)).collect();
        assets::withdraw(&mut tx, &holders).await?;
        tx.commit().await?;
        for (moment_id, owner_id, _) in touched {
            self.tell_reactions_changed(moment_id, owner_id).await?;
        }
        Ok(())
    }

    /// `identity.user.deleted`: everything of the account goes at once —
    /// its moments with the reactions on them, its reactions on others',
    /// its library, its vlogs, settings and deliveries — with the uploads
    /// released.
    pub async fn erase_account(&self, user_id: Uuid) -> AppResult<()> {
        self.erase_day_videos(user_id).await?;
        let mut tx = self.core.db.begin().await?;
        let moments: Vec<(Uuid, bool)> =
            sqlx::query_as("SELECT id, deleted_at IS NULL FROM moments WHERE user_id = $1 ORDER BY id FOR UPDATE")
                .bind(user_id)
                .fetch_all(&mut *tx)
                .await?;
        let moment_ids: Vec<Uuid> = moments.iter().map(|(id, _)| *id).collect();
        let reactions: Vec<Uuid> =
            sqlx::query_scalar("SELECT id FROM moment_reactions WHERE moment_id = ANY($1) OR user_id = $2 ORDER BY id")
                .bind(&moment_ids)
                .bind(user_id)
                .fetch_all(&mut *tx)
                .await?;
        for (moment_id, live) in &moments {
            assets::detach_holder(&mut tx, &moment_holder(*moment_id)).await?;
            if *live {
                let deleted =
                    MomentDeleted { moment_id: *moment_id, owner_id: user_id, reason: reason::ACCOUNT_DELETED.into() };
                tokuly_core::events::emit(&mut *tx, MOMENT_DELETED, Key::of("moment", *moment_id), None, &deleted)
                    .await?;
            }
        }
        for reaction_id in &reactions {
            assets::detach_holder(&mut tx, &reaction_holder(*reaction_id)).await?;
        }
        let emojis: Vec<i16> = sqlx::query_scalar("DELETE FROM moment_realmojis WHERE user_id = $1 RETURNING emoji")
            .bind(user_id)
            .fetch_all(&mut *tx)
            .await?;
        for emoji in emojis {
            assets::detach_holder(&mut tx, &realmoji_holder(user_id, emoji)).await?;
        }
        let vlogs: Vec<(Uuid, bool)> =
            sqlx::query_as("DELETE FROM moment_vlogs WHERE user_id = $1 RETURNING id, deleted_at IS NULL")
                .bind(user_id)
                .fetch_all(&mut *tx)
                .await?;
        let vlog_ids: Vec<Uuid> = vlogs.iter().map(|(id, _)| *id).collect();
        for (vlog_id, live) in &vlogs {
            assets::detach_holder(&mut tx, &vlog_holder(*vlog_id)).await?;
            if *live {
                let deleted =
                    VlogDeleted { vlog_id: *vlog_id, owner_id: user_id, reason: reason::ACCOUNT_DELETED.into() };
                tokuly_core::events::emit(&mut *tx, VLOG_DELETED, Key::of("vlog", *vlog_id), None, &deleted).await?;
            }
        }
        sqlx::query("DELETE FROM moment_vlog_deliveries WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        outbound::subjects_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_VLOG, &vlog_ids).await?;
        sqlx::query("DELETE FROM moment_reactions WHERE id = ANY($1)").bind(&reactions).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM moments WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM moment_deliveries WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM moment_settings WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        sqlx::query("DELETE FROM moment_people WHERE user_id = $1").bind(user_id).execute(&mut *tx).await?;
        outbound::subjects_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_MOMENT, &moment_ids).await?;
        outbound::subjects_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_MOMENT_REACTION, &reactions).await?;
        tx.commit().await?;
        Ok(())
    }

    /// Removes for good what was kept for reports and whose evidence period
    /// is over: deleted moments (with every reaction on them) and replaced or
    /// taken back reactions. Returns how many moments and reactions went.
    /// Each moment goes with its reactions, and each reaction by itself, in a
    /// transaction of its own: one that fails keeps no other here longer.
    pub async fn purge(&self) -> AppResult<(usize, usize)> {
        let days = self.cfg.evidence_days as i32;
        let (mut moments_gone, mut reactions_gone) = (0, 0);
        let mut turns = Turns::new("purging a deleted moment or reaction");
        let moments: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM moments WHERE deleted_at < now() - make_interval(days => $1::int) ORDER BY deleted_at",
        )
        .bind(days)
        .fetch_all(&self.core.db)
        .await?;
        for moment_id in moments {
            if let Some(Some(reactions)) = turns.took(moment_id, self.purge_moment(moment_id).await) {
                moments_gone += 1;
                reactions_gone += reactions;
            }
        }
        let reactions: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM moment_reactions WHERE removed_at < now() - make_interval(days => $1::int) ORDER BY id",
        )
        .bind(days)
        .fetch_all(&self.core.db)
        .await?;
        for reaction_id in reactions {
            let went = self.purge_reaction(reaction_id).await;
            reactions_gone += usize::from(turns.took(reaction_id, went).unwrap_or(false));
        }
        turns.end().map(|()| (moments_gone, reactions_gone))
    }

    /// Removes one moment and every reaction on it, and returns how many
    /// those were; `None` if somebody else has the moment.
    async fn purge_moment(&self, moment_id: Uuid) -> AppResult<Option<usize>> {
        let mut tx = self.core.db.begin().await?;
        let claimed: Option<Uuid> = sqlx::query_scalar(
            "SELECT id FROM moments WHERE id = $1 AND deleted_at IS NOT NULL FOR UPDATE SKIP LOCKED",
        )
        .bind(moment_id)
        .fetch_optional(&mut *tx)
        .await?;
        if claimed.is_none() {
            return Ok(None);
        }
        let reactions: Vec<Uuid> = sqlx::query_scalar("DELETE FROM moment_reactions WHERE moment_id = $1 RETURNING id")
            .bind(moment_id)
            .fetch_all(&mut *tx)
            .await?;
        for reaction_id in &reactions {
            assets::detach_holder(&mut tx, &reaction_holder(*reaction_id)).await?;
        }
        assets::detach_holder(&mut tx, &moment_holder(moment_id)).await?;
        sqlx::query("DELETE FROM moments WHERE id = $1").bind(moment_id).execute(&mut *tx).await?;
        outbound::subject_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_MOMENT, moment_id).await?;
        outbound::subjects_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_MOMENT_REACTION, &reactions).await?;
        tx.commit().await?;
        Ok(Some(reactions.len()))
    }

    /// Removes one reaction that was replaced or taken back; false if
    /// somebody else has it.
    async fn purge_reaction(&self, reaction_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let gone = sqlx::query(
            "DELETE FROM moment_reactions
             WHERE id = (SELECT id FROM moment_reactions WHERE id = $1 AND removed_at IS NOT NULL FOR UPDATE SKIP LOCKED)",
        )
        .bind(reaction_id)
        .execute(&mut *tx)
        .await?;
        if gone.rows_affected() == 0 {
            return Ok(false);
        }
        assets::detach_holder(&mut tx, &reaction_holder(reaction_id)).await?;
        outbound::subject_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_MOMENT_REACTION, reaction_id).await?;
        tx.commit().await?;
        Ok(true)
    }

    /// Removes for good the deleted vlogs whose evidence period is over.
    /// Returns how many went.
    pub async fn purge_vlogs(&self) -> AppResult<usize> {
        let vlogs: Vec<Uuid> = sqlx::query_scalar(
            "SELECT id FROM moment_vlogs WHERE deleted_at < now() - make_interval(days => $1::int) ORDER BY deleted_at",
        )
        .bind(self.cfg.evidence_days as i32)
        .fetch_all(&self.core.db)
        .await?;
        let mut gone = 0;
        let mut turns = Turns::new("purging a deleted vlog");
        for vlog_id in vlogs {
            gone += usize::from(turns.took(vlog_id, self.purge_vlog(vlog_id).await).unwrap_or(false));
        }
        turns.end().map(|()| gone)
    }

    /// Removes one vlog; false if somebody else has it.
    async fn purge_vlog(&self, vlog_id: Uuid) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        let gone = sqlx::query(
            "DELETE FROM moment_vlogs
             WHERE id = (SELECT id FROM moment_vlogs WHERE id = $1 AND deleted_at IS NOT NULL FOR UPDATE SKIP LOCKED)",
        )
        .bind(vlog_id)
        .execute(&mut *tx)
        .await?;
        if gone.rows_affected() == 0 {
            return Ok(false);
        }
        assets::detach_holder(&mut tx, &vlog_holder(vlog_id)).await?;
        outbound::subject_deleted(&mut *tx, SubjectType::SUBJECT_TYPE_VLOG, vlog_id).await?;
        tx.commit().await?;
        Ok(true)
    }
}
