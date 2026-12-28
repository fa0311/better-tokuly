//! What school puts into the calendar: the person's exams, on every day they
//! last, and their assignments that are not done, when they are due.
use chrono::NaiveDate;
use tokuly_core::{
    dated::{Dated, DatedSource, Days, Kind, When},
    pages,
    prelude::*,
};

use crate::School;

#[async_trait::async_trait]
impl DatedSource for School {
    fn scope(&self) -> &'static str {
        "school:read"
    }

    async fn dated(&self, user_id: Uuid, days: &Days) -> AppResult<Vec<Dated>> {
        let exams: Vec<(Uuid, String, NaiveDate, NaiveDate)> = sqlx::query_as(
            "SELECT id, name, start_date, end_date FROM school_exams
             WHERE user_id = $1 AND start_date <= $3 AND end_date >= $2",
        )
        .bind(user_id)
        .bind(days.first)
        .bind(days.last)
        .fetch_all(&self.core.db)
        .await?;
        let assignments: Vec<(Uuid, String, Time)> = sqlx::query_as(
            "SELECT id, title, due_at FROM school_assignments
             WHERE user_id = $1 AND done_at IS NULL AND due_at >= $2 AND due_at < $3",
        )
        .bind(user_id)
        .bind(days.from)
        .bind(days.until)
        .fetch_all(&self.core.db)
        .await?;
        let exams = exams.into_iter().map(|(id, title, first, last)| Dated {
            kind: Kind::Exam,
            id,
            when: When::Days(first, last),
            title,
            path: pages::school_exam(id),
        });
        let assignments = assignments.into_iter().map(|(id, title, due_at)| Dated {
            kind: Kind::Assignment,
            id,
            when: When::At(due_at),
            title,
            path: pages::school_assignment(id),
        });
        Ok(exams.chain(assignments).collect())
    }
}
