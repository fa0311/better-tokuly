-- A mini app that no longer asks for a scope: one row for the scope, however many people allowed it
-- (crates/dev/src/oauth_store.rs, `drop_scopes`). In every consent of the kind whose scopes are from until then the scope
-- counts no more (writing leaves reading, unless that went too), and what was issued with it until then is over. The job
-- `dev.clear_mini_app` writes that into the consents (`cleared_to_ns`: as far as it has come, by when they were given) and
-- takes the row away at the end. The name of a scope is the one in a consent or the one in a token.
CREATE TABLE dev_oauth_dropped_scopes (
    client_id     text   NOT NULL,
    kind          text   NOT NULL CHECK (kind IN ('mini_app', 'mini_app_draft')),
    scope         text   NOT NULL,
    dropped_at_ns bigint NOT NULL,
    cleared_to_ns bigint NOT NULL DEFAULT -1,
    PRIMARY KEY (client_id, kind, scope)
);

-- Until when what was dropped has been taken into account in the scopes of a consent: later than its own moment when the
-- person allowed more while there was something to take out.
ALTER TABLE dev_oauth_consents ADD COLUMN scopes_at_ns bigint NOT NULL DEFAULT -1;

-- What is left of the scopes `held` of a consent of `of_kind`, written as of `since`.
CREATE FUNCTION dev_scopes_left(client text, of_kind text, since bigint, held text) RETURNS text
LANGUAGE sql STABLE PARALLEL SAFE AS $$
    WITH gone AS MATERIALIZED (
        SELECT scope FROM dev_oauth_dropped_scopes WHERE client_id = client AND kind = of_kind AND dropped_at_ns >= since
    ), had AS (
        SELECT s, s IN (SELECT scope FROM gone) AS over FROM unnest(string_to_array(held, ' ')) AS s
    )
    SELECT COALESCE(string_agg(s, ' ' ORDER BY s COLLATE "C"), '') FROM (
        SELECT s FROM had WHERE NOT over
        UNION
        SELECT r FROM had, regexp_replace(s, ':write$', ':read') AS r WHERE over AND r NOT IN (SELECT scope FROM gone)) AS kept
$$;

CREATE OR REPLACE VIEW dev_oauth_standing_consents AS
SELECT c.consent_id, c.client_id, c.subject, c.granted_at_ns,
       CASE WHEN EXISTS (SELECT 1 FROM dev_oauth_dropped_scopes d
                         WHERE d.client_id = c.client_id AND d.kind = c.kind
                           AND d.dropped_at_ns >= GREATEST(c.granted_at_ns, c.scopes_at_ns))
            THEN jsonb_set(c.record, '{scope}', to_jsonb(
                     dev_scopes_left(c.client_id, c.kind, GREATEST(c.granted_at_ns, c.scopes_at_ns), c.record->>'scope')))
            ELSE c.record END AS record,
       c.listed_id, c.last_used_at, c.noticed_at, c.kind, c.for_origin
FROM dev_oauth_consents c
WHERE NOT EXISTS (
    SELECT 1 FROM dev_oauth_revocation_barriers b
    WHERE b.scope IN ('client', 'everyone', 'minors') AND b.client_id = c.client_id AND b.family_id = '' AND b.subject = ''
      AND b.consent_kind IN ('', c.kind) AND b.recorded_at_ns >= c.granted_at_ns
      AND (b.scope <> 'minors' OR (c.subject <> b.spared
               AND NOT is_adult_on(c.subject::uuid, to_timestamp(b.recorded_at_ns / 1000000000)::date))))
  -- One with nothing left is none.
  AND CASE WHEN EXISTS (SELECT 1 FROM dev_oauth_dropped_scopes d
                        WHERE d.client_id = c.client_id AND d.kind = c.kind
                          AND d.dropped_at_ns >= GREATEST(c.granted_at_ns, c.scopes_at_ns))
           THEN dev_scopes_left(c.client_id, c.kind, GREATEST(c.granted_at_ns, c.scopes_at_ns), c.record->>'scope') <> ''
           ELSE true END;
