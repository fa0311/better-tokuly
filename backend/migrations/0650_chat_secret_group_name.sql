-- What a secret group is called is in its MLS group, encrypted for its devices. The server keeps a digest of it: 32
-- bytes that say nothing (random ones are hashed with the name), by which it lets only the owner and admins change it.
-- Rules: docs/domains/chat.md#secret-talk.

-- The digest of the name the group was last given.
ALTER TABLE chat_mls_groups
    ADD COLUMN name_digest bytea CHECK (octet_length(name_digest) = 32);

-- The digest of the name the group has after the commit; NULL when it has none.
ALTER TABLE chat_mls_commits
    ADD COLUMN name_digest bytea CHECK (octet_length(name_digest) = 32);
