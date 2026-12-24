-- The sessions that are signed in. What belongs to a session in another domain
-- (a push registration, a device of secret talks) lives as long as it does,
-- and is read and swept in one statement: identity says here what "signed in"
-- means, and the others join it instead of `sessions`.
CREATE VIEW live_sessions AS
SELECT id FROM sessions WHERE revoked_at IS NULL AND expires_at > now();
