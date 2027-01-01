-- Study time is counted to the millisecond. In whole seconds every pause took the rest of its second off what is
-- shown, and the 25 minutes of a pomodoro that was paused once stood at 24. A session that goes on is counted again
-- from its segments with its next change.
ALTER TABLE school_study_sessions RENAME COLUMN counted_seconds TO counted_ms;
UPDATE school_study_sessions SET counted_ms = counted_ms * 1000 WHERE counted_ms > 0;
COMMENT ON COLUMN school_study_sessions.counted_ms IS 'Sum of the session''s segments, in milliseconds.';
