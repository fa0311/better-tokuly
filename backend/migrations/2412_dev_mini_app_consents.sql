-- One record of what a person allowed an application: `dev_oauth_consents`.
-- What they allowed its mini app hangs on it and goes with it. The library's
-- record keeps the scopes of the consent screen; a row here keeps those
-- allowed inside the mini app, which hold for one copy of it (the approved
-- one, or the draft its owner tries) as it was then: its origin and the
-- scopes it asked for.
CREATE TABLE dev_mini_app_consents (
    consent_id text        NOT NULL REFERENCES dev_oauth_consents (consent_id) ON DELETE CASCADE,
    draft      boolean     NOT NULL,
    scopes     text[]      NOT NULL,
    for_origin text        NOT NULL,
    for_scopes text[]      NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (consent_id, draft)
);

-- A person whose only authorization was a mini app's gets the record the
-- library would have written, with no scope of the consent screen.
INSERT INTO dev_oauth_consents (consent_id, client_id, subject, granted_at_ns, record)
SELECT g.consent_id, g.client_id, g.subject,
       (floor(extract(epoch FROM g.since)) * 1000000000 + extract(microseconds FROM g.since)::bigint % 1000000 * 1000)::bigint,
       jsonb_build_object(
           'consent_id', g.consent_id,
           'client_id', g.client_id,
           'subject', g.subject,
           'scope', '',
           'resource', '[]'::jsonb,
           'granted_at', jsonb_build_object(
               'secs_since_epoch', floor(extract(epoch FROM g.since))::bigint,
               'nanos_since_epoch', extract(microseconds FROM g.since)::bigint % 1000000 * 1000),
           'authentication', NULL)
FROM (SELECT replace(gen_random_uuid()::text, '-', '') AS consent_id, app_id::text AS client_id, user_id::text AS subject,
             min(created_at) AS since
      FROM dev_mini_app_grants GROUP BY app_id, user_id) g
ON CONFLICT (client_id, subject) DO NOTHING;

INSERT INTO dev_mini_app_consents (consent_id, draft, scopes, for_origin, for_scopes, created_at, updated_at)
SELECT c.consent_id, g.draft, g.scopes, g.for_origin, g.for_scopes, g.created_at, g.updated_at
FROM dev_mini_app_grants g
JOIN dev_oauth_consents c ON c.client_id = g.app_id::text AND c.subject = g.user_id::text;

DROP TABLE dev_mini_app_grants;
