-- no-transaction
-- What accounts elsewhere did to one account here, by that account: where it is known is read from them
-- (`tokuly_federation::known_to`).
CREATE INDEX CONCURRENTLY IF NOT EXISTS federation_interactions_user ON federation_interactions (user_id, actor_uri);
