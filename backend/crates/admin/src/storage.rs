//! How much the object store holds, by kind, for the operations dashboard
//! and the monitoring stack.
//!
//! A worker lists both buckets every `storage_usage_interval_minutes`, adds
//! up bytes and objects under each first key segment (`originals`, `video`,
//! `img`, …; `tokuly_core::storage`), and keeps one row per day, bucket and
//! kind. The dashboard reads the latest day and compares it with the day
//! before it; the same numbers go out as the metrics `tokuly.storage.bytes`
//! and `tokuly.storage.objects` (attributes `bucket`, `kind`).
use std::sync::LazyLock;

use chrono::{DateTime, Duration, Utc};
use opentelemetry::{KeyValue, metrics::Gauge};
use tokuly_core::{prelude::*, storage::Bucket};
use tokuly_proto::admin::StorageUsage;

use crate::Admin;

/// Days of daily rows kept.
const KEEP_DAYS: i32 = 90;

static BYTES: LazyLock<Gauge<u64>> = LazyLock::new(|| {
    opentelemetry::global::meter("tokuly")
        .u64_gauge("tokuly.storage.bytes")
        .with_unit("By")
        .with_description("Bytes the object store holds, by bucket and kind (first key segment)")
        .build()
});
static OBJECTS: LazyLock<Gauge<u64>> = LazyLock::new(|| {
    opentelemetry::global::meter("tokuly")
        .u64_gauge("tokuly.storage.objects")
        .with_description("Objects the object store holds, by bucket and kind (first key segment)")
        .build()
});

/// Bytes gained per day between two measurements `days` apart; a kind that
/// was not there before grew by all it holds.
fn growth_per_day(bytes: i64, previous: Option<i64>, days: i32) -> i64 {
    (bytes - previous.unwrap_or(0)) / i64::from(days.max(1))
}

#[derive(sqlx::FromRow)]
struct Row {
    bucket: String,
    kind: String,
    bytes: i64,
    objects: i64,
    measured_at: DateTime<Utc>,
    previous_bytes: Option<i64>,
    /// Days between the latest day and the one it is compared with; NULL
    /// while there is only one day.
    days: Option<i32>,
}

impl Admin {
    /// The latest measurement, largest first, each kind with its growth per
    /// day since the measurement of the day before (or the last earlier day).
    pub(crate) async fn storage_usage(&self) -> AppResult<Vec<StorageUsage>> {
        let rows: Vec<Row> = sqlx::query_as(
            "WITH latest AS (SELECT max(day) AS day FROM admin_storage_usage),
                  earlier AS (SELECT max(u.day) AS day FROM admin_storage_usage u, latest WHERE u.day < latest.day)
             SELECT u.bucket, u.kind, u.bytes, u.objects, u.measured_at, p.bytes AS previous_bytes,
                    (latest.day - earlier.day) AS days
             FROM latest
             CROSS JOIN earlier
             JOIN admin_storage_usage u ON u.day = latest.day
             LEFT JOIN admin_storage_usage p ON p.day = earlier.day AND p.bucket = u.bucket AND p.kind = u.kind
             ORDER BY u.bytes DESC, u.bucket, u.kind",
        )
        .fetch_all(&self.core.db)
        .await?;
        Ok(rows
            .into_iter()
            .map(|row| StorageUsage {
                growth_bytes_per_day: row.days.map(|days| growth_per_day(row.bytes, row.previous_bytes, days)),
                bucket: row.bucket,
                kind: row.kind,
                bytes: row.bytes,
                objects: row.objects,
                measured_at: ts(row.measured_at),
                ..Default::default()
            })
            .collect())
    }

    /// Measures the object store when the last measurement is older than the
    /// interval, and reports the latest numbers as metrics either way (every
    /// worker process reports them; read them with `max`). Returns whether
    /// it measured.
    pub(crate) async fn measure_storage_if_due(&self) -> AppResult<bool> {
        let interval = self.cfg.storage_usage_interval_minutes;
        if interval == 0 {
            return Ok(false);
        }
        let last: Option<DateTime<Utc>> =
            sqlx::query_scalar("SELECT max(measured_at) FROM admin_storage_usage").fetch_one(&self.core.db).await?;
        let due = last.is_none_or(|at| Utc::now() - at >= Duration::minutes(i64::from(interval)));
        if due {
            self.measure_storage().await?;
        }
        self.report_storage().await?;
        Ok(due)
    }

    /// Lists both buckets and writes today's rows.
    pub(crate) async fn measure_storage(&self) -> AppResult<()> {
        let started = Utc::now();
        let mut tx_rows = Vec::new();
        for bucket in [Bucket::Media, Bucket::Private] {
            for usage in self.core.storage.usage_by_kind(bucket).await? {
                tx_rows.push((bucket.label(), usage));
            }
        }
        let mut tx = self.core.db.begin().await?;
        for (bucket, usage) in &tx_rows {
            sqlx::query(
                "INSERT INTO admin_storage_usage (day, bucket, kind, bytes, objects, measured_at)
                 VALUES (($1 AT TIME ZONE 'UTC')::date, $2, $3, $4, $5, $1)
                 ON CONFLICT (day, bucket, kind)
                 DO UPDATE SET bytes = EXCLUDED.bytes, objects = EXCLUDED.objects, measured_at = EXCLUDED.measured_at",
            )
            .bind(started)
            .bind(bucket)
            .bind(&usage.kind)
            .bind(usage.bytes as i64)
            .bind(usage.objects as i64)
            .execute(&mut *tx)
            .await?;
        }
        // A kind that held something earlier today and holds nothing now, and days past keeping.
        sqlx::query(
            "DELETE FROM admin_storage_usage
             WHERE (day = ($1 AT TIME ZONE 'UTC')::date AND measured_at < $1)
                OR day < ($1 AT TIME ZONE 'UTC')::date - $2::integer",
        )
        .bind(started)
        .bind(KEEP_DAYS)
        .execute(&mut *tx)
        .await?;
        tx.commit().await?;
        Ok(())
    }

    async fn report_storage(&self) -> AppResult<()> {
        let rows: Vec<(String, String, i64, i64)> = sqlx::query_as(
            "SELECT bucket, kind, bytes, objects FROM admin_storage_usage
             WHERE day = (SELECT max(day) FROM admin_storage_usage)",
        )
        .fetch_all(&self.core.db)
        .await?;
        for (bucket, kind, bytes, objects) in rows {
            let attributes = [KeyValue::new("bucket", bucket), KeyValue::new("kind", kind)];
            BYTES.record(bytes.max(0) as u64, &attributes);
            OBJECTS.record(objects.max(0) as u64, &attributes);
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn growth_is_per_day_and_a_new_kind_grew_by_all_it_holds() {
        assert_eq!(growth_per_day(1_500, Some(1_000), 1), 500);
        assert_eq!(growth_per_day(1_600, Some(1_000), 3), 200);
        assert_eq!(growth_per_day(700, Some(1_000), 1), -300);
        assert_eq!(growth_per_day(900, None, 1), 900);
    }
}
