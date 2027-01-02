-- no-transaction
-- What was allowed an application until a moment, of one kind: the last one, and pages of those that have ended.
CREATE INDEX CONCURRENTLY dev_oauth_consents_by_age ON dev_oauth_consents (client_id, kind, granted_at_ns);
