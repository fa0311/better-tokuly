//! Photos and videos that each person opens once.
//!
//! The message ([`msg::VIEW_ONCE`]) says that there is one and who opened it;
//! nothing that renders a message holds the upload. The one way to it is
//! [`Chat::open_view_once`], which writes the view down and hands out addresses
//! that answer for a while: [`VIEW_SECONDS`] and the length of a video.
//!
//! Who may open it is fixed as it is sent (`chat_view_once_recipients`).
//! Leaving the conversation or clearing the history gives it up. Once nobody
//! is left who may, it closes with the last view (`closes_at`, kept by a
//! trigger on the recipients). The job `chat.view_once` then takes the upload
//! away, and [`REPORT_GRACE_MINUTES`] later lets go of the file: whoever saw it
//! a moment ago can still report it with the picture.
//!
//! Everything that changes a recipient locks the conversation first.
use std::collections::HashMap;

use sqlx::{Postgres, Transaction};
use tokuly_core::{jobs::Turns, prelude::*};
use tokuly_media::assets::{self, AssetRow};
use tokuly_proto::{
    chat as pb,
    media::{AssetPurpose, AssetStatus, Attachment},
};

use crate::{
    Chat,
    access::{self, Access, message_not_found},
    content,
    disappearing::REPORT_GRACE_MINUTES,
    model::{MessageRow, SystemPayload, msg, request},
    send::{Draft, message_holder},
};

/// Seconds the addresses of one view answer, on top of a video's length:
/// enough to load a large photo over a bad connection, or to pause a video.
const VIEW_SECONDS: f64 = 300.0;

/// Messages one run of the job looks for at a time.
const BATCH: i64 = 200;

const PURPOSES: &[AssetPurpose] = &[AssetPurpose::ASSET_PURPOSE_CHAT_IMAGE, AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO];

fn content_invalid() -> AppError {
    AppError::invalid("VIEW_ONCE_CONTENT", "what opens once is one photo or one video, without text")
}

fn over() -> AppError {
    AppError::precondition("VIEW_ONCE_OVER", "this photo or video cannot be opened by you (any more)")
}

/// What the job does with one nobody is left to open.
#[derive(Debug, Clone, Copy)]
enum Step {
    TakeAway,
    Erase,
}

impl Step {
    const fn due(self) -> &'static str {
        match self {
            Self::TakeAway => "v.closes_at <= now() AND v.over_at IS NULL",
            Self::Erase => "v.over_at <= now() - make_interval(mins => 10) AND v.erased_at IS NULL",
        }
    }

    const fn mark(self) -> &'static str {
        match self {
            Self::TakeAway => "over_at",
            Self::Erase => "erased_at",
        }
    }
}

// The interval above is this constant.
const _: () = assert!(REPORT_GRACE_MINUTES == 10);

/// One opening of a photo or video.
pub(crate) struct OpenView {
    pub attachment: Attachment,
    pub ends_at: Time,
}

#[derive(sqlx::FromRow)]
struct InfoRow {
    message_id: Uuid,
    video: bool,
    over: bool,
    asset_id: Option<Uuid>,
    opened_by: Vec<Uuid>,
}

/// Stores who may open the message just stored in `tx`: the members it
/// reaches, without its sender and Tokuly Bot.
pub(crate) async fn store(
    tx: &mut Transaction<'_, Postgres>,
    row: &MessageRow,
    uploads: &[AssetRow],
    bot: Uuid,
) -> AppResult<()> {
    let video = uploads.iter().any(|asset| asset.asset_purpose() == AssetPurpose::ASSET_PURPOSE_CHAT_VIDEO);
    sqlx::query("INSERT INTO chat_view_once (message_id, video) VALUES ($1, $2)")
        .bind(row.id)
        .bind(video)
        .execute(&mut **tx)
        .await?;
    let recipients = sqlx::query(
        "INSERT INTO chat_view_once_recipients (message_id, conversation_id, user_id)
         SELECT $1, conversation_id, user_id FROM chat_members
         WHERE conversation_id = $2 AND user_id IS DISTINCT FROM $3 AND user_id <> $4 AND request_state <> $5",
    )
    .bind(row.id)
    .bind(row.conversation_id)
    .bind(row.sender_id)
    .bind(bot)
    .bind(request::DECLINED)
    .execute(&mut **tx)
    .await?;
    if recipients.rows_affected() == 0 {
        sqlx::query("UPDATE chat_view_once SET closes_at = now() WHERE message_id = $1")
            .bind(row.id)
            .execute(&mut **tx)
            .await?;
    }
    Ok(())
}

/// `user_id` does not see the messages up to `seq` any more. The caller has
/// the conversation locked.
pub(crate) async fn give_up(
    tx: &mut Transaction<'_, Postgres>,
    conversation_id: Uuid,
    user_id: Uuid,
    seq: i64,
) -> AppResult<()> {
    sqlx::query(
        "DELETE FROM chat_view_once_recipients r USING chat_live_messages x
         WHERE r.conversation_id = $1 AND r.user_id = $2 AND r.opened_at IS NULL AND x.id = r.message_id AND x.seq <= $3",
    )
    .bind(conversation_id)
    .bind(user_id)
    .bind(seq)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

impl Chat {
    /// The draft of a `SendMessage` request with `view_once`.
    pub(crate) async fn compose_view_once(&self, user_id: Uuid, req: &pb::SendMessageRequest) -> AppResult<Draft> {
        let alone = req.attachment_asset_ids.len() == 1
            && content::normalize_text(&req.text)?.is_empty()
            && req.stamp_id.is_empty()
            && req.location.is_unset();
        if !alone {
            return Err(content_invalid());
        }
        let attachments = self.resolve_attachments(user_id, &req.attachment_asset_ids, PURPOSES, 1).await?;
        // Known before the transaction that asks for it ([`store`]).
        self.bot_id().await?;
        Ok(Draft { attachments, ..Draft::from_user(msg::VIEW_ONCE, user_id) })
    }

    pub(crate) async fn is_view_once(&self, message_id: Uuid) -> AppResult<bool> {
        Ok(sqlx::query_scalar("SELECT EXISTS (SELECT 1 FROM chat_view_once WHERE message_id = $1)")
            .bind(message_id)
            .fetch_one(&self.core.db)
            .await?)
    }

    /// What the members see of those of `rows` that open once.
    pub(crate) async fn view_once_of(&self, rows: &[MessageRow]) -> AppResult<HashMap<Uuid, pb::ViewOnce>> {
        let ids: Vec<Uuid> =
            rows.iter().filter(|row| row.kind == msg::VIEW_ONCE && !row.is_deleted()).map(|row| row.id).collect();
        if ids.is_empty() {
            return Ok(HashMap::new());
        }
        let found: Vec<InfoRow> = sqlx::query_as(
            "SELECT v.message_id, v.video, COALESCE(v.closes_at <= now(), false) AS over,
                    (SELECT a.asset_id FROM chat_message_assets a WHERE a.message_id = v.message_id LIMIT 1) AS asset_id,
                    ARRAY(SELECT r.user_id FROM chat_view_once_recipients r
                          WHERE r.message_id = v.message_id AND r.opened_at IS NOT NULL ORDER BY r.opened_at, r.user_id) AS opened_by
             FROM chat_view_once v WHERE v.message_id = ANY($1)",
        )
        .bind(&ids)
        .fetch_all(&self.core.db)
        .await?;
        let uploads: Vec<Uuid> = found.iter().filter(|info| !info.over).filter_map(|info| info.asset_id).collect();
        let uploads: HashMap<Uuid, AssetRow> =
            assets::find_many(&self.core, &uploads).await?.into_iter().map(|asset| (asset.id, asset)).collect();
        let state = |info: &InfoRow| {
            if info.over {
                return pb::ViewOnceState::VIEW_ONCE_STATE_OVER;
            }
            match info.asset_id.and_then(|id| uploads.get(&id)).filter(|asset| !asset.held) {
                Some(asset) if asset.is_playable() => pb::ViewOnceState::VIEW_ONCE_STATE_READY,
                Some(asset) if !asset.has_status(AssetStatus::ASSET_STATUS_FAILED) => {
                    pb::ViewOnceState::VIEW_ONCE_STATE_PROCESSING
                }
                _ => pb::ViewOnceState::VIEW_ONCE_STATE_FAILED,
            }
        };
        Ok(found
            .iter()
            .map(|info| {
                let shown = pb::ViewOnce {
                    video: info.video,
                    state: state(info).into(),
                    opened_by_ids: info.opened_by.iter().map(Uuid::to_string).collect(),
                    ..Default::default()
                };
                (info.message_id, shown)
            })
            .collect())
    }

    /// The one time `user_id` gets the photo or video. `view_id` is the view:
    /// the same again, while its addresses answer, is a retry.
    pub(crate) async fn open_view_once(
        &self,
        user_id: Uuid,
        message_id: Uuid,
        view_id: &str,
    ) -> AppResult<(Access, MessageRow, OpenView)> {
        let (access, row) = self.message_access(user_id, message_id).await?;
        if row.is_deleted() {
            return Err(message_not_found());
        }
        self.ensure_accepted(&access)?;
        let asset_id: Option<Uuid> =
            sqlx::query_scalar("SELECT asset_id FROM chat_message_assets WHERE message_id = $1 LIMIT 1")
                .bind(message_id)
                .fetch_optional(&self.core.db)
                .await?;
        let asset = match asset_id.filter(|_| row.kind == msg::VIEW_ONCE) {
            Some(asset_id) => assets::find(&self.core, asset_id).await?,
            None => None,
        };
        let asset = asset.filter(|asset| !asset.held && !asset.has_status(AssetStatus::ASSET_STATUS_FAILED));
        let asset = asset.ok_or_else(over)?;
        ensure!(asset.is_playable(), precondition, "ASSET_NOT_READY", "the upload is still being processed");
        let length = asset.video().map_or(0.0, |video| video.duration_seconds.max(0.0));

        let mut tx = self.core.db.begin().await?;
        access::lock_conversation(&mut tx, access.conv.id).await?;
        let mine: Option<(Option<String>, Option<Time>, bool)> = sqlx::query_as(
            "SELECT view_id, ends_at, COALESCE(ends_at > now(), false) FROM chat_view_once_recipients
             WHERE message_id = $1 AND user_id = $2",
        )
        .bind(message_id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?;
        let (ends_at, first) = match mine {
            None => return Err(over()),
            Some((Some(seen), Some(ends_at), true)) if seen == view_id => (ends_at, false),
            Some((Some(_), ..)) => {
                return Err(AppError::precondition("VIEW_ONCE_OPENED", "you have opened this already"));
            }
            Some(_) => {
                let ends_at: Time = sqlx::query_scalar(
                    "UPDATE chat_view_once_recipients
                     SET view_id = $3, opened_at = now(), ends_at = LEAST(now() + make_interval(secs => $4), $5)
                     WHERE message_id = $1 AND user_id = $2 RETURNING ends_at",
                )
                .bind(message_id)
                .bind(user_id)
                .bind(view_id)
                .bind(VIEW_SECONDS + length)
                .bind(row.expires_at)
                .fetch_one(&mut *tx)
                .await?;
                (ends_at, true)
            }
        };
        tx.commit().await?;
        if first {
            self.push_message_updated(&row, pb::MessageUpdateReason::MESSAGE_UPDATE_REASON_VIEW_ONCE).await;
        }
        let mut attachment = asset.to_attachment();
        assets::refresh_attachments_until(&self.core, vec![(&mut attachment, Some(ends_at))]).await?;
        Ok((access, row, OpenView { attachment, ends_at }))
    }

    /// `user_id` took a screenshot of what they opened: the first time, a line
    /// tells everyone.
    pub(crate) async fn report_screenshot(&self, user_id: Uuid, message_id: Uuid) -> AppResult<()> {
        let (access, row) = self.message_access(user_id, message_id).await?;
        if row.is_deleted() {
            return Err(message_not_found());
        }
        let mut tx = self.core.db.begin().await?;
        let mut conv = access::lock_conversation(&mut tx, access.conv.id).await?;
        let first: Option<bool> = sqlx::query_scalar(
            "SELECT screenshot_at IS NULL FROM chat_view_once_recipients
             WHERE message_id = $1 AND user_id = $2 AND opened_at IS NOT NULL",
        )
        .bind(message_id)
        .bind(user_id)
        .fetch_optional(&mut *tx)
        .await?;
        if !first.ok_or_else(over)? {
            return Ok(());
        }
        sqlx::query(
            "UPDATE chat_view_once_recipients SET screenshot_at = now() WHERE message_id = $1 AND user_id = $2",
        )
        .bind(message_id)
        .bind(user_id)
        .execute(&mut *tx)
        .await?;
        let payload = SystemPayload::new(pb::SystemEventType::SYSTEM_EVENT_TYPE_SCREENSHOT_TAKEN, Some(user_id))
            .message(message_id);
        let posted = self.post(&mut tx, &mut conv, Draft::system(payload)).await?;
        tx.commit().await?;
        self.announce(&posted).await;
        Ok(())
    }

    /// Takes away the uploads of those nobody is left to open, and lets go of
    /// the files of those taken away a while ago. Returns how many of each.
    /// What disappeared meanwhile goes with its message ([`crate::disappearing`]).
    pub async fn sweep_view_once(&self) -> AppResult<(u64, u64)> {
        let (taken, erased) = (self.sweep_views(Step::TakeAway).await, self.sweep_views(Step::Erase).await);
        Ok((taken?, erased?))
    }

    async fn sweep_views(&self, step: Step) -> AppResult<u64> {
        let mut done = 0;
        let mut turns = Turns::new("ending a view once message");
        let mut after = Uuid::nil();
        loop {
            let due: Vec<(Uuid, Uuid)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
                "SELECT v.message_id, x.conversation_id FROM chat_view_once v JOIN chat_live_messages x ON x.id = v.message_id
                 WHERE {} AND v.message_id > $1 ORDER BY v.message_id LIMIT $2",
                step.due()
            )))
            .bind(after)
            .bind(BATCH)
            .fetch_all(&self.core.db)
            .await?;
            let Some((last, _)) = due.last() else { return turns.end().map(|()| done) };
            after = *last;
            for (message_id, conversation_id) in due {
                let went = self.end_view_once(conversation_id, message_id, step).await;
                done += u64::from(turns.took(message_id, went).unwrap_or(false));
            }
        }
    }

    async fn end_view_once(&self, conversation_id: Uuid, message_id: Uuid, step: Step) -> AppResult<bool> {
        let mut tx = self.core.db.begin().await?;
        if access::lock_conversation_if_present(&mut tx, conversation_id).await?.is_none() {
            return Ok(false);
        }
        let marked = sqlx::query(sqlx::AssertSqlSafe(format!(
            "UPDATE chat_view_once v SET {} = now() WHERE v.message_id = $1 AND {}",
            step.mark(),
            step.due()
        )))
        .bind(message_id)
        .execute(&mut *tx)
        .await?;
        if marked.rows_affected() == 0 {
            return Ok(false);
        }
        let holder = message_holder(message_id);
        match step {
            Step::TakeAway => assets::withdraw(&mut tx, &[holder]).await?,
            Step::Erase => {
                assets::detach_holder(&mut tx, &holder).await?;
                sqlx::query("DELETE FROM chat_message_assets WHERE message_id = $1")
                    .bind(message_id)
                    .execute(&mut *tx)
                    .await?;
            }
        }
        tx.commit().await?;
        if matches!(step, Step::TakeAway) {
            let reason = pb::MessageUpdateReason::MESSAGE_UPDATE_REASON_VIEW_ONCE;
            self.push_message_updated_by_id(message_id, reason).await;
        }
        Ok(true)
    }
}
