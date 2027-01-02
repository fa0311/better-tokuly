-- A mini app that is taken down, deleted or moved to another address ends for everybody at once: one barrier says that
-- every consent of a kind given to the application until then is over, with all that was issued from it
-- (crates/dev/src/oauth_store.rs, `end_for_everyone`). The job `dev.clear_mini_app` takes the rows away afterwards.
-- The barriers there are stay as they are: each is one person's, one family's or the whole application's.
ALTER TABLE dev_oauth_revocation_barriers
    DROP CONSTRAINT dev_oauth_revocation_barriers_scope_check,
    DROP CONSTRAINT dev_oauth_revocation_barriers_kind,
    ADD CONSTRAINT dev_oauth_revocation_barriers_scope_check CHECK (scope IN ('client', 'family', 'consent', 'everyone')),
    ADD CONSTRAINT dev_oauth_revocation_barriers_kind CHECK ((scope IN ('consent', 'everyone')) = (consent_kind <> '')),
    ADD CONSTRAINT dev_oauth_revocation_barriers_everyone CHECK (scope <> 'everyone' OR (client_id <> '' AND subject = ''));

-- What people allow applications now. Whoever asks what somebody allowed reads this; the table also holds what has
-- ended for everybody and is not taken away yet.
CREATE VIEW dev_oauth_standing_consents AS
SELECT c.consent_id, c.client_id, c.subject, c.granted_at_ns, c.record, c.listed_id, c.last_used_at, c.noticed_at, c.kind, c.for_origin
FROM dev_oauth_consents c
WHERE NOT EXISTS (
    SELECT 1 FROM dev_oauth_revocation_barriers b
    WHERE b.scope = 'everyone' AND b.client_id = c.client_id AND b.family_id = '' AND b.subject = ''
      AND b.consent_kind = c.kind AND b.recorded_at_ns >= c.granted_at_ns);

-- Who opened a mini app that is deleted is taken off by the same job. Until then the rows are of no mini app, or of one
-- from before the one the application has now. (The reference is checked against the rows there are by 2422.)
ALTER TABLE dev_mini_app_uses
    DROP CONSTRAINT dev_mini_app_uses_app_id_fkey,
    ADD CONSTRAINT dev_mini_app_uses_app_id_fkey FOREIGN KEY (app_id) REFERENCES dev_apps (id) ON DELETE CASCADE NOT VALID;
CREATE VIEW dev_mini_app_current_uses AS
SELECT u.app_id, u.user_id, u.used_at
FROM dev_mini_app_uses u JOIN dev_mini_apps m ON m.app_id = u.app_id AND m.created_at <= u.used_at;
