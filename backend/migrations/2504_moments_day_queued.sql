-- When the job that sends the day's prompt was queued, in the same transaction
-- (`moments.prompt`): the planner queues each day once, and the queue does the
-- rest. A day of the release before that is not told to the end is queued again.
ALTER TABLE moment_days ADD COLUMN queued_at timestamptz;
