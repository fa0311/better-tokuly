-- no-transaction
-- Display names as a search compares them (`tokuly_core::names::NameQuery`): full-width letters as half-width ones.
CREATE INDEX CONCURRENTLY IF NOT EXISTS users_plain_display_name_trgm ON users
    USING gin (normalize(display_name, NFKC) gin_trgm_ops);
