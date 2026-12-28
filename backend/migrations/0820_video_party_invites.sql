-- Who was invited to a watch party by somebody in it: the party is among the
-- places friends are together in for them, as it is in the notification they got.
CREATE TABLE watch_party_invites (
    party_id   uuid        NOT NULL REFERENCES watch_parties (id) ON DELETE CASCADE,
    user_id    uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- Whoever asked them last.
    invited_by uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (party_id, user_id)
);

CREATE INDEX watch_party_invites_user ON watch_party_invites (user_id);
CREATE INDEX watch_party_invites_by ON watch_party_invites (invited_by);
