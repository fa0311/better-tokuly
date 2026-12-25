-- Looks of staff at one person, and entries about somebody hidden, in the audit log.
--
-- One entry stands for the calls of an hour by which a staff member went on
-- with one look, and says how many they were and when the last one was.
-- `look_hour` is the hour of such an entry; NULL for everything else, and for a
-- look whose person was erased.
ALTER TABLE admin_audit_log
    ADD COLUMN times     integer NOT NULL DEFAULT 1,
    ADD COLUMN last_at   timestamptz,
    ADD COLUMN look_hour timestamptz,
    -- When the log says it was, which is where the entry stands in it and what a
    -- filter by time asks for: of an entry about a hidden author only the day
    -- (UTC). Its moment, or its place between two others, would line up with what
    -- was done about the author's account.
    ADD COLUMN shown_at  timestamptz NOT NULL GENERATED ALWAYS AS (
        CASE WHEN target_hidden THEN date_trunc('day', created_at AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' ELSE created_at END
    ) STORED;

-- A uuidv7 says when it was made, to the millisecond, and every reader of the log
-- gets it: an entry about a hidden author has a random ID.
CREATE FUNCTION admin_audit_log_untimed_id() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    NEW.id := gen_random_uuid();
    RETURN NEW;
END $$;
CREATE TRIGGER admin_audit_log_untimed_id BEFORE INSERT OR UPDATE OF target_hidden ON admin_audit_log
    FOR EACH ROW WHEN (NEW.target_hidden AND uuid_extract_version(NEW.id) IS DISTINCT FROM 4)
    EXECUTE FUNCTION admin_audit_log_untimed_id();
UPDATE admin_audit_log SET target_hidden = true WHERE target_hidden;

CREATE UNIQUE INDEX admin_audit_log_one_look ON admin_audit_log
    (target_type, target_id, actor_id, action, look_hour, ip, COALESCE(after, 'null'::jsonb))
    WHERE look_hour IS NOT NULL;

DROP INDEX admin_audit_log_actor, admin_audit_log_target_user, admin_audit_log_action, admin_audit_log_target;
CREATE INDEX admin_audit_log_shown ON admin_audit_log (shown_at DESC, id DESC);
CREATE INDEX admin_audit_log_actor ON admin_audit_log (actor_id, shown_at DESC, id DESC) WHERE actor_id IS NOT NULL;
CREATE INDEX admin_audit_log_target_user ON admin_audit_log (target_user_id, shown_at DESC, id DESC)
    WHERE target_user_id IS NOT NULL;
CREATE INDEX admin_audit_log_action ON admin_audit_log (action text_pattern_ops, shown_at DESC, id DESC);
CREATE INDEX admin_audit_log_target ON admin_audit_log (target_type, target_id, shown_at DESC, id DESC);
