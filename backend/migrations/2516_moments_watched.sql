-- When the viewer watched it, played in the row of today above the notes: null, it was only listed.
ALTER TABLE moment_deliveries ADD COLUMN watched_at timestamptz;
ALTER TABLE moment_vlog_deliveries ADD COLUMN watched_at timestamptz;
