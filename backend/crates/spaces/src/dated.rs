//! What rooms put into the calendar: those planned for a time that the person
//! hosts or asked to be reminded of, until they are over.
use tokuly_core::{
    dated::{Dated, DatedSource, Days, Kind, When},
    prelude::*,
};

use crate::{
    Spaces,
    model::{space_path, state},
};

#[async_trait::async_trait]
impl DatedSource for Spaces {
    fn scope(&self) -> &'static str {
        "spaces:read"
    }

    async fn dated(&self, user_id: Uuid, days: &Days) -> AppResult<Vec<Dated>> {
        let rooms: Vec<(Uuid, String, Time)> = sqlx::query_as(
            "SELECT s.id, s.title, s.scheduled_at FROM spaces s
             WHERE s.id IN (SELECT id FROM spaces WHERE host_id = $1
                            UNION SELECT space_id FROM space_reminders WHERE user_id = $1)
               AND s.state IN ($2, $3) AND s.scheduled_at >= $4 AND s.scheduled_at < $5",
        )
        .bind(user_id)
        .bind(state::SCHEDULED)
        .bind(state::LIVE)
        .bind(days.from)
        .bind(days.until)
        .fetch_all(&self.core.db)
        .await?;
        if rooms.is_empty() {
            return Ok(Vec::new());
        }
        let ids: Vec<Uuid> = rooms.iter().map(|(id, _, _)| *id).collect();
        let seen = self.seen_rooms(Some(user_id), &ids).await?;
        let entry = |(id, title, scheduled_at): (Uuid, String, Time)| Dated {
            kind: Kind::Room,
            id,
            when: When::At(scheduled_at),
            title,
            path: space_path(id),
        };
        Ok(rooms.into_iter().filter(|(id, _, _)| seen.contains_key(id)).map(entry).collect())
    }
}
