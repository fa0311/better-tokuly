-- When the owner of a hangout removed someone from it: no link brings them
-- back until somebody invites them by name.
ALTER TABLE hangout_members ADD COLUMN removed_at timestamptz;
