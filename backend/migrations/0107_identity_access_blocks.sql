-- Which network a security event came from, as blocks and the count of the other accounts there see
-- it: an IPv4 address itself, the /64 of an IPv6 one (`tokuly_core::proxies::network_of`). Kept
-- beside the address and gone with it. Written with the event from now on.
ALTER TABLE security_events ADD COLUMN network cidr;

UPDATE security_events
SET network = network(set_masklen(ip::inet, CASE family(ip::inet) WHEN 6 THEN 64 ELSE 32 END))
WHERE ip <> '' AND pg_input_is_valid(ip, 'inet');

CREATE INDEX security_events_network ON security_events (network, created_at) WHERE network IS NOT NULL;

-- Who may not sign up here (and, where chosen, not sign in): one address range or one mail domain
-- each. Asked through `Identity::admit` only.
CREATE TABLE access_blocks (
    id                   uuid PRIMARY KEY DEFAULT uuidv7(),
    network              cidr,
    -- A registrable domain in lower case; its subdomains are covered too.
    domain               text,
    -- A block always stops sign-ups (and, of a mail domain, changing an address to it).
    covers_sign_in       boolean     NOT NULL DEFAULT false,
    -- Internal, never shown to who is stopped. Empty for one made with a suspension, which must
    -- not say whose address it was.
    reason               text        NOT NULL DEFAULT '',
    from_suspension      boolean     NOT NULL DEFAULT false,
    created_by           uuid REFERENCES users (id) ON DELETE SET NULL,
    created_at           timestamptz NOT NULL DEFAULT now(),
    -- NULL: until somebody lifts it.
    expires_at           timestamptz,
    lifted_at            timestamptz,
    -- NULL with `lifted_at` set: from the server's command line.
    lifted_by            uuid REFERENCES users (id) ON DELETE SET NULL,
    -- How many attempts it stopped. Nothing else about an attempt is kept.
    sign_ups_stopped     bigint      NOT NULL DEFAULT 0,
    sign_ins_stopped     bigint      NOT NULL DEFAULT 0,
    mail_changes_stopped bigint      NOT NULL DEFAULT 0,
    last_stopped_at      timestamptz,
    CHECK (num_nonnulls(network, domain) = 1),
    CHECK (reason <> '' OR from_suspension)
);

CREATE INDEX access_blocks_network ON access_blocks USING gist (network inet_ops) WHERE lifted_at IS NULL;
CREATE INDEX access_blocks_domain ON access_blocks (domain) WHERE lifted_at IS NULL;
