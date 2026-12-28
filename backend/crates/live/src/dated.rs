//! What live puts into the calendar: the streams planned for a time that the
//! person holds or asked to be reminded of, until they are over.
use tokuly_core::{
    dated::{Dated, DatedSource, Days, Kind, When},
    prelude::*,
};
use tokuly_video::access::Viewer;

use crate::{
    Live, access,
    streams::{StreamRow, stream_columns},
};

#[async_trait::async_trait]
impl DatedSource for Live {
    fn scope(&self) -> &'static str {
        "live:read"
    }

    async fn dated(&self, user_id: Uuid, days: &Days) -> AppResult<Vec<Dated>> {
        let core = &self.core;
        let mut streams: Vec<StreamRow> = sqlx::query_as(concat!(
            "SELECT ",
            stream_columns!(),
            " FROM live_streams s
              WHERE s.id IN (SELECT id FROM live_streams WHERE owner_id = $1
                             UNION SELECT stream_id FROM live_reminders WHERE user_id = $1)
                AND s.deleted_at IS NULL AND s.status IN ($2, $3) AND s.scheduled_at >= $4 AND s.scheduled_at < $5"
        ))
        .bind(user_id)
        .bind(access::UPCOMING)
        .bind(access::LIVE)
        .bind(days.from)
        .bind(days.until)
        .fetch_all(&core.db)
        .await?;
        if streams.is_empty() {
            return Ok(Vec::new());
        }
        // Whoever could open its page now (`access::can_watch_now`), for all of them at once.
        let viewer = Viewer::load(core, Some(user_id)).await?;
        streams.retain(|stream| access::can_watch(&viewer, &stream.facts()));
        viewer.drop_locked(core, &mut streams, StreamRow::lock_facts).await?;
        let entry = |stream: StreamRow| {
            Some(Dated {
                kind: Kind::Stream,
                id: stream.id,
                when: When::At(stream.scheduled_at?),
                path: stream.path(),
                title: stream.title,
            })
        };
        Ok(streams.into_iter().filter_map(entry).collect())
    }
}
