-- How many accounts elsewhere follow each account here, how many it follows there, and how many of the asked have not
-- answered. An account without a row has none. Kept by 2621.
CREATE TABLE federation_follow_counts (
    user_id           uuid PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
    followers         bigint NOT NULL DEFAULT 0,
    following         bigint NOT NULL DEFAULT 0,
    following_pending bigint NOT NULL DEFAULT 0
);

-- Whether the follower's account says that it moved (`federation_remote_actors.moved_at`): then it is no follower.
ALTER TABLE federation_followers ADD COLUMN moved boolean NOT NULL DEFAULT false;
