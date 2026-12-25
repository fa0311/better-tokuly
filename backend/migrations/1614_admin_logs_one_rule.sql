-- What the two logs (the audit log and the moderation log) say about when an
-- entry about a hidden author was, by one rule: its day (UTC), and an ID that
-- does not tell more. A uuidv7 says when it was made to the millisecond, and
-- the moment lines up with what was done about the author's account.

-- When a log says an entry was: where it stands, and what a filter by time asks for.
CREATE FUNCTION admin_log_shown_at(hidden boolean, at timestamptz) RETURNS timestamptz
    LANGUAGE sql IMMUTABLE PARALLEL SAFE
    RETURN CASE WHEN hidden THEN date_trunc('day', at AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' ELSE at END;

-- The ID a log gives an entry: `id`, or a random one when that would tell the time.
CREATE FUNCTION admin_log_shown_id(hidden boolean, id uuid) RETURNS uuid
    LANGUAGE sql VOLATILE
    RETURN CASE WHEN hidden AND uuid_extract_version(id) IS DISTINCT FROM 4 THEN gen_random_uuid() ELSE id END;

ALTER TABLE admin_audit_log ALTER COLUMN shown_at SET EXPRESSION AS (admin_log_shown_at(target_hidden, created_at));
CREATE OR REPLACE FUNCTION admin_audit_log_untimed_id() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.id := admin_log_shown_id(NEW.target_hidden, NEW.id);
    RETURN NEW;
END $$;

-- An action's own ID stays what it is: takedowns, appeals and the notices to the
-- person refer to it. The log shows it under `shown_id`.
ALTER TABLE moderation_actions
    ADD COLUMN shown_id uuid,
    ADD COLUMN shown_at timestamptz NOT NULL GENERATED ALWAYS AS (admin_log_shown_at(target_hidden, created_at)) STORED;
UPDATE moderation_actions SET shown_id = admin_log_shown_id(target_hidden, id);
ALTER TABLE moderation_actions ALTER COLUMN shown_id SET NOT NULL;

CREATE FUNCTION moderation_actions_shown_id() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.shown_id := admin_log_shown_id(NEW.target_hidden, COALESCE(NEW.shown_id, NEW.id));
    RETURN NEW;
END $$;
CREATE TRIGGER moderation_actions_shown_id BEFORE INSERT OR UPDATE OF target_hidden ON moderation_actions
    FOR EACH ROW EXECUTE FUNCTION moderation_actions_shown_id();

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
