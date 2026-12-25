-- How many active accounts follow each account, and how many of them it follows: every profile shows both. An account
-- without a row has none and is active. `active` is whether the account itself counts for others (neither suspended nor
-- deleted), as this domain last heard; a new follow takes it from here. Kept by 0204.
CREATE TABLE follow_counts (
    user_id   uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    followers bigint  NOT NULL DEFAULT 0,
    following bigint  NOT NULL DEFAULT 0,
    active    boolean NOT NULL DEFAULT true
);

-- Whether the follow is counted: for the followee while its follower is active, for the follower while its followee is.
ALTER TABLE follows
    ADD COLUMN follower_active boolean NOT NULL DEFAULT true,
    ADD COLUMN followee_active boolean NOT NULL DEFAULT true;
