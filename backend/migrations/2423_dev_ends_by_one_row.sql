-- Two more ends that were a row for each person are one (crates/dev/src/oauth_store.rs):
-- `minors`: a mini app is for adults only from then on. Every consent of the kind given until then is over of whoever was
-- not an adult that day, but for the one it spares (the owner). The job `dev.clear_mini_app` goes through the consents
-- (`cleared_to_ns`: as far as it has looked, by when they were given) and takes the barrier away at the end.
-- `client`: a deleted application. The barrier was there already; what it ended is taken away by the same job.
-- The barriers there are stay as they are.
ALTER TABLE dev_oauth_revocation_barriers
    ADD COLUMN spared text NOT NULL DEFAULT '',
    ADD COLUMN cleared_to_ns bigint NOT NULL DEFAULT -1,
    DROP CONSTRAINT dev_oauth_revocation_barriers_scope_check,
    DROP CONSTRAINT dev_oauth_revocation_barriers_kind,
    DROP CONSTRAINT dev_oauth_revocation_barriers_everyone,
    ADD CONSTRAINT dev_oauth_revocation_barriers_scope_check
        CHECK (scope IN ('client', 'family', 'consent', 'everyone', 'minors')),
    ADD CONSTRAINT dev_oauth_revocation_barriers_kind
        CHECK ((scope IN ('consent', 'everyone', 'minors')) = (consent_kind <> '')),
    ADD CONSTRAINT dev_oauth_revocation_barriers_everyone
        CHECK (scope NOT IN ('everyone', 'minors') OR (client_id <> '' AND subject = '')),
    ADD CONSTRAINT dev_oauth_revocation_barriers_minors
        CHECK (scope = 'minors' OR (spared = '' AND cleared_to_ns = -1));

CREATE OR REPLACE VIEW dev_oauth_standing_consents AS
SELECT c.consent_id, c.client_id, c.subject, c.granted_at_ns, c.record, c.listed_id, c.last_used_at, c.noticed_at, c.kind, c.for_origin
FROM dev_oauth_consents c
WHERE NOT EXISTS (
    SELECT 1 FROM dev_oauth_revocation_barriers b
    WHERE b.scope IN ('client', 'everyone', 'minors') AND b.client_id = c.client_id AND b.family_id = '' AND b.subject = ''
      AND b.consent_kind IN ('', c.kind) AND b.recorded_at_ns >= c.granted_at_ns
      AND (b.scope <> 'minors' OR (c.subject <> b.spared
               AND NOT is_adult_on(c.subject::uuid, to_timestamp(b.recorded_at_ns / 1000000000)::date))));

-- Who opened the mini app of a deleted application, and where its webhooks went, are taken away by the same job. As a
-- cascade they, and every webhook with its log, were part of the deletion.
ALTER TABLE dev_mini_app_uses DROP CONSTRAINT dev_mini_app_uses_app_id_fkey;
ALTER TABLE dev_webhook_destinations DROP CONSTRAINT dev_webhook_destinations_app_id_fkey;
