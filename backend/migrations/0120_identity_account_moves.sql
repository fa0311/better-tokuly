-- Accounts here that moved to another one, by their owner's word (docs/domains/federation.md, "Moving an account").
-- One row an account: its last move, kept after it was undone because the time before the next one counts from it.
CREATE TABLE account_moves (
    user_id        uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    -- Names this move: a new one gets a new ID, so what was begun for an earlier one stops.
    id             uuid NOT NULL,
    -- The new account: its actor, its address (`@name@host`) when it was named, and, when it is one of this server's,
    -- its user.
    target_uri     text NOT NULL,
    target_address text NOT NULL,
    target_user_id uuid REFERENCES users (id) ON DELETE SET NULL,
    moved_at       timestamptz NOT NULL DEFAULT now(),
    -- The account is back: it has not moved.
    undone_at      timestamptz
);
