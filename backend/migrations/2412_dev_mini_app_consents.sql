-- What a person allowed an application is one table, `dev_oauth_consents`,
-- with a row per kind: what they allowed on the consent screen (or the
-- device page), what they allowed inside its mini app, and what its owner
-- allowed the draft of that mini app. Each ends by itself, so everything
-- issued (tokens, codes) says which of them it came from.

ALTER TABLE dev_oauth_consents
    ADD COLUMN kind text NOT NULL DEFAULT 'screen' CHECK (kind IN ('screen', 'mini_app', 'mini_app_draft')),
    -- The origin of the mini app the person allowed: another one is another party.
    ADD COLUMN for_origin text,
    ADD CONSTRAINT dev_oauth_consents_origin CHECK ((kind = 'screen') = (for_origin IS NULL));
ALTER TABLE dev_oauth_consents ALTER COLUMN kind DROP DEFAULT;
DROP INDEX dev_oauth_consents_one_per_pair;
CREATE UNIQUE INDEX dev_oauth_consents_one_per_kind ON dev_oauth_consents (client_id, subject, kind);

-- Every grant to a mini app, as the record the library would have written.
-- A scope the manifest no longer asks for is not carried.
INSERT INTO dev_oauth_consents (consent_id, client_id, subject, kind, for_origin, granted_at_ns, record)
SELECT g.consent_id, g.client_id, g.subject, g.kind, g.for_origin,
       (floor(extract(epoch FROM g.since)) * 1000000000 + extract(microseconds FROM g.since)::bigint % 1000000 * 1000)::bigint,
       jsonb_build_object(
           'consent_id', g.consent_id,
           'client_id', g.client_id,
           'subject', g.subject,
           'scope', g.scope,
           'resource', '[]'::jsonb,
           'granted_at', jsonb_build_object(
               'secs_since_epoch', floor(extract(epoch FROM g.since))::bigint,
               'nanos_since_epoch', extract(microseconds FROM g.since)::bigint % 1000000 * 1000),
           'authentication', NULL)
FROM (SELECT replace(gen_random_uuid()::text, '-', '') AS consent_id, g.app_id::text AS client_id, g.user_id::text AS subject,
             CASE WHEN g.draft THEN 'mini_app_draft' ELSE 'mini_app' END AS kind, g.for_origin, g.created_at AS since,
             (SELECT string_agg(DISTINCT s, ' ') FROM unnest(g.scopes) AS s
              WHERE s = ANY (CASE WHEN g.draft THEN m.scopes ELSE COALESCE(m.live_scopes, g.scopes) END)) AS scope
      FROM dev_mini_app_grants g JOIN dev_mini_apps m ON m.app_id = g.app_id) g
WHERE g.scope IS NOT NULL;

DROP TABLE dev_mini_app_grants;

-- The consent a row was issued from is (client_id, subject, consent_kind).
-- A device grant is always the consent screen's. `scopes` is what the row
-- carries, so that a scope that is withdrawn ends it; NULL until the server
-- has read it out of a record sealed before this migration
-- (`OAuthStore::read_earlier_records`, which also sets the kind of those).
ALTER TABLE dev_oauth_codes
    ADD COLUMN consent_kind text NOT NULL DEFAULT 'screen' CHECK (consent_kind IN ('screen', 'mini_app', 'mini_app_draft')),
    ADD COLUMN scopes text[];
ALTER TABLE dev_oauth_codes ALTER COLUMN consent_kind DROP DEFAULT;
ALTER TABLE dev_oauth_access_tokens
    ADD COLUMN consent_kind text NOT NULL DEFAULT 'screen' CHECK (consent_kind IN ('screen', 'mini_app', 'mini_app_draft')),
    ADD COLUMN scopes text[];
ALTER TABLE dev_oauth_access_tokens ALTER COLUMN consent_kind DROP DEFAULT;
ALTER TABLE dev_oauth_refresh_tokens
    ADD COLUMN consent_kind text NOT NULL DEFAULT 'screen' CHECK (consent_kind IN ('screen', 'mini_app', 'mini_app_draft')),
    ADD COLUMN scopes text[];
ALTER TABLE dev_oauth_refresh_tokens ALTER COLUMN consent_kind DROP DEFAULT;

-- A consent's barrier is that of one kind. Those so far ended everything the
-- person had allowed the application, so each stands for all three.
ALTER TABLE dev_oauth_revocation_barriers
    ADD COLUMN consent_kind text NOT NULL DEFAULT '' CHECK (consent_kind IN ('', 'screen', 'mini_app', 'mini_app_draft')),
    DROP CONSTRAINT dev_oauth_revocation_barriers_scope_client_id_family_id_sub_key,
    ADD UNIQUE (scope, client_id, family_id, subject, consent_kind);
INSERT INTO dev_oauth_revocation_barriers (scope, client_id, family_id, subject, consent_kind, recorded_at_ns, expires_at_ns)
SELECT b.scope, b.client_id, b.family_id, b.subject, k.kind, b.recorded_at_ns, b.expires_at_ns
FROM dev_oauth_revocation_barriers b CROSS JOIN (VALUES ('mini_app'), ('mini_app_draft')) AS k (kind)
WHERE b.scope = 'consent';
UPDATE dev_oauth_revocation_barriers SET consent_kind = 'screen' WHERE scope = 'consent' AND consent_kind = '';
ALTER TABLE dev_oauth_revocation_barriers
    ADD CONSTRAINT dev_oauth_revocation_barriers_kind CHECK ((scope = 'consent') = (consent_kind <> ''));
