-- Other servers that staff suspended while what there was of them here is still being cleared away
-- (`tokuly_federation::clearing`): their posts are shown to nobody from the decision on. Handed over by the federation
-- domain, and empty but for those minutes.
CREATE TABLE note_remote_closed_servers (
    -- `host[:port]`, as an author's address names it.
    host   text NOT NULL,
    -- The suspended server it is a name of: the host itself, or a domain it is under.
    server text NOT NULL,
    PRIMARY KEY (host, server)
);

-- The authors elsewhere whose posts can be asked for: whatever shows or names a post from another server reads these.
CREATE VIEW note_remote_open_authors AS
SELECT a.id, a.actor_uri, a.address, a.display_name, a.profile_url, a.avatar_url, a.emojis, a.suspended
FROM note_remote_authors a
WHERE NOT EXISTS (SELECT 1 FROM note_remote_closed_servers c WHERE c.host = split_part(a.address, '@', 3));
