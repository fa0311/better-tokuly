-- What a message of a secret talk says, as a report opened it: [OpenedMessage as JSON]
-- (crates/admin/src/events.rs), with whether it is what was sent. NULL for every other report, and once the
-- case has let go of its evidence. Rules: docs/domains/admin.md.
ALTER TABLE moderation_reports ADD COLUMN opened jsonb;
