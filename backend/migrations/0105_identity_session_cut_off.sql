-- `tokuly sessions revoke-all`: every session made at or before this instant
-- is revoked, from the moment it is written and before the command has walked
-- the sessions one by one. One row, none until the command first runs.
CREATE TABLE session_cut_off (
    singleton   boolean     PRIMARY KEY DEFAULT true CHECK (singleton),
    made_before timestamptz NOT NULL
);
