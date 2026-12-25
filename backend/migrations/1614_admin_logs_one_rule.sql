-- What the two logs (the audit log and the moderation log) say about when an
-- `untimed` entry was, by one rule: its day (UTC), and an ID that does not tell
-- more. A uuidv7 says when it was made to the millisecond. Untimed is an entry
-- about a hidden author, whose moment lines up with what was done about the
-- author's account, and the end of a suspension that ran out, whose moment less
-- the length is when it began.

-- When a log says an entry was: where it stands, and what a filter by time asks for.
CREATE FUNCTION admin_log_shown_at(untimed boolean, at timestamptz) RETURNS timestamptz
    LANGUAGE sql IMMUTABLE PARALLEL SAFE
    RETURN CASE WHEN untimed THEN date_trunc('day', at AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' ELSE at END;

-- The ID a log gives an entry: `id`, or a random one when that would tell the time.
CREATE FUNCTION admin_log_shown_id(untimed boolean, id uuid) RETURNS uuid
    LANGUAGE sql VOLATILE
    RETURN CASE WHEN untimed AND uuid_extract_version(id) IS DISTINCT FROM 4 THEN gen_random_uuid() ELSE id END;

DROP TRIGGER admin_audit_log_untimed_id ON admin_audit_log;
DROP FUNCTION admin_audit_log_untimed_id();
ALTER TABLE admin_audit_log ADD COLUMN untimed boolean NOT NULL DEFAULT false;
UPDATE admin_audit_log SET untimed = true, id = admin_log_shown_id(true, id)
WHERE target_hidden OR action = 'user.suspension_expired';
ALTER TABLE admin_audit_log ALTER COLUMN shown_at SET EXPRESSION AS (admin_log_shown_at(untimed, created_at));
CREATE FUNCTION admin_audit_log_untimed() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.untimed := NEW.untimed OR NEW.target_hidden;
    NEW.id := admin_log_shown_id(NEW.untimed, NEW.id);
    RETURN NEW;
END $$;
CREATE TRIGGER admin_audit_log_untimed BEFORE INSERT OR UPDATE OF target_hidden, untimed ON admin_audit_log
    FOR EACH ROW EXECUTE FUNCTION admin_audit_log_untimed();

-- An action's own ID stays what it is: takedowns, appeals and the notices to the
-- person refer to it. The log shows it under `shown_id`.
ALTER TABLE moderation_actions
    ADD COLUMN untimed  boolean NOT NULL DEFAULT false,
    ADD COLUMN shown_id uuid;
-- 6 is the end of a suspension; one that a moderator ended says so with its moderator or, once their account is
-- erased, with a note of its own.
UPDATE moderation_actions a SET untimed = e.untimed, shown_id = admin_log_shown_id(e.untimed, a.id)
FROM (SELECT id, target_hidden OR (kind = 6 AND moderator_id IS NULL AND note = 'suspension expired') AS untimed
      FROM moderation_actions) e
WHERE e.id = a.id;
ALTER TABLE moderation_actions
    ALTER COLUMN shown_id SET NOT NULL,
    ADD COLUMN shown_at timestamptz NOT NULL GENERATED ALWAYS AS (admin_log_shown_at(untimed, created_at)) STORED;

CREATE FUNCTION moderation_actions_untimed() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.untimed := NEW.untimed OR NEW.target_hidden;
    NEW.shown_id := admin_log_shown_id(NEW.untimed, COALESCE(NEW.shown_id, NEW.id));
    RETURN NEW;
END $$;
CREATE TRIGGER moderation_actions_untimed BEFORE INSERT OR UPDATE OF target_hidden, untimed ON moderation_actions
    FOR EACH ROW EXECUTE FUNCTION moderation_actions_untimed();

DROP INDEX moderation_actions_target, moderation_actions_moderator, moderation_actions_case, moderation_actions_kind;
CREATE UNIQUE INDEX moderation_actions_shown ON moderation_actions (shown_at DESC, shown_id DESC);
CREATE INDEX moderation_actions_target ON moderation_actions (target_user_id, shown_at DESC, shown_id DESC)
    WHERE target_user_id IS NOT NULL;
CREATE INDEX moderation_actions_moderator ON moderation_actions (moderator_id, shown_at DESC, shown_id DESC)
    WHERE moderator_id IS NOT NULL;
CREATE INDEX moderation_actions_case ON moderation_actions (case_id, shown_at DESC, shown_id DESC)
    WHERE case_id IS NOT NULL;
CREATE INDEX moderation_actions_kind ON moderation_actions (kind, shown_at DESC, shown_id DESC);

-- The days with something about a hidden author (`Admin::untold_days`).
CREATE INDEX moderation_actions_hidden ON moderation_actions (shown_at) WHERE target_hidden;
CREATE INDEX admin_audit_log_hidden ON admin_audit_log (shown_at) WHERE target_hidden;

-- A suspension's ID is in the audit entries of its beginning and its end, which name the account: it does not say when
-- the suspension began either. Those there are get new ones, in the entries too.
ALTER TABLE user_suspensions ALTER COLUMN id SET DEFAULT gen_random_uuid();
CREATE TEMP TABLE suspension_ids ON COMMIT DROP AS
SELECT id AS was, gen_random_uuid() AS becomes FROM user_suspensions WHERE uuid_extract_version(id) IS DISTINCT FROM 4;
ANALYZE suspension_ids;
UPDATE user_suspensions s SET id = i.becomes FROM suspension_ids i WHERE i.was = s.id;
UPDATE admin_audit_log l SET before = l.before || jsonb_build_object('suspension_id', i.becomes)
FROM suspension_ids i
WHERE l.action IN ('user.unsuspended', 'user.suspension_expired', 'user.suspension_resumed')
    AND l.before ->> 'suspension_id' = i.was::text;
UPDATE admin_audit_log l SET after = l.after || jsonb_build_object('suspension_id', i.becomes)
FROM suspension_ids i
WHERE l.action IN ('user.suspended', 'user.suspension_resumed') AND l.after ->> 'suspension_id' = i.was::text;
UPDATE admin_audit_log l SET before = l.before || jsonb_build_object('replaced_suspension_id', i.becomes)
FROM suspension_ids i
WHERE l.action = 'user.suspended' AND l.before ->> 'replaced_suspension_id' = i.was::text;
