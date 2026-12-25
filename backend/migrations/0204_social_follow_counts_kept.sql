-- The follows from before, in this file so that none changes in between: this keeps writers of `follows` out until the
-- transaction ends. Reading goes on.
LOCK TABLE follows IN SHARE ROW EXCLUSIVE MODE;

INSERT INTO follow_counts (user_id, active)
SELECT id, false FROM users WHERE banned_at IS NOT NULL OR deleted_at IS NOT NULL;

UPDATE follows f SET follower_active = NOT EXISTS (SELECT 1 FROM follow_counts c WHERE c.user_id = f.follower_id),
                     followee_active = NOT EXISTS (SELECT 1 FROM follow_counts c WHERE c.user_id = f.followee_id)
WHERE EXISTS (SELECT 1 FROM follow_counts c WHERE c.user_id = f.follower_id)
   OR EXISTS (SELECT 1 FROM follow_counts c WHERE c.user_id = f.followee_id);

INSERT INTO follow_counts AS c (user_id, followers, following)
SELECT user_id, sum(follower), sum(followee)
FROM (SELECT followee_id AS user_id, follower_active::int AS follower, 0 AS followee FROM follows
      UNION ALL
      SELECT follower_id, 0, followee_active::int FROM follows) counted
GROUP BY user_id
ON CONFLICT (user_id) DO UPDATE SET followers = EXCLUDED.followers, following = EXCLUDED.following;

-- Keeps the counts of 0203 what the rows of `follows` say, whatever writes them. An account suspended or restored
-- changes `follower_active` and `followee_active` of its rows (`Social::settle_follows_of`), and so the counts: said
-- twice, it changes nothing. Per statement: an account deleted or suspended changes all its follows at once.
CREATE FUNCTION follows_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
DECLARE
    users_moved uuid[];
    followers_by bigint[];
    following_by bigint[];
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- In the order of the IDs, here and below, so that two that move the same counts do not wait in a circle.
        INSERT INTO follow_counts AS c (user_id, followers, following)
        SELECT user_id, sum(follower), sum(followee)
        FROM (SELECT followee_id AS user_id, follower_active::int AS follower, 0 AS followee FROM now_there
              UNION ALL
              SELECT follower_id, 0, followee_active::int FROM now_there) moved
        GROUP BY user_id ORDER BY user_id
        ON CONFLICT (user_id) DO UPDATE SET followers = c.followers + EXCLUDED.followers,
                                            following = c.following + EXCLUDED.following;
        -- Both rows are locked now: `active` is what it stays until this commits. An account that is not active is
        -- rarely followed, so this finds nothing, and what it changes is counted below.
        IF EXISTS (SELECT 1 FROM now_there n JOIN follow_counts c ON c.user_id IN (n.follower_id, n.followee_id)
                   WHERE NOT c.active) THEN
            UPDATE follows f SET follower_active = follower.active, followee_active = followee.active
            FROM now_there n
            JOIN follow_counts follower ON follower.user_id = n.follower_id
            JOIN follow_counts followee ON followee.user_id = n.followee_id
            WHERE f.follower_id = n.follower_id AND f.followee_id = n.followee_id;
        END IF;
        RETURN NULL;
    END IF;

    IF TG_OP = 'DELETE' THEN
        SELECT array_agg(user_id ORDER BY user_id), array_agg(follower ORDER BY user_id), array_agg(followee ORDER BY user_id)
        INTO users_moved, followers_by, following_by
        FROM (SELECT user_id, sum(follower) AS follower, sum(followee) AS followee
              FROM (SELECT followee_id AS user_id, -follower_active::int AS follower, 0 AS followee FROM before
                    UNION ALL
                    SELECT follower_id, 0, -followee_active::int FROM before) moved
              GROUP BY user_id) d
        WHERE follower <> 0 OR followee <> 0;
    ELSE
        SELECT array_agg(user_id ORDER BY user_id), array_agg(follower ORDER BY user_id), array_agg(followee ORDER BY user_id)
        INTO users_moved, followers_by, following_by
        FROM (SELECT user_id, sum(follower) AS follower, sum(followee) AS followee
              FROM (SELECT followee_id AS user_id, follower_active::int AS follower, 0 AS followee FROM now_there
                    UNION ALL
                    SELECT follower_id, 0, followee_active::int FROM now_there
                    UNION ALL
                    SELECT followee_id, -follower_active::int, 0 FROM before
                    UNION ALL
                    SELECT follower_id, 0, -followee_active::int FROM before) moved
              GROUP BY user_id) d
        WHERE follower <> 0 OR followee <> 0;
    END IF;
    IF users_moved IS NOT NULL THEN
        PERFORM 1 FROM follow_counts WHERE user_id = ANY (users_moved) ORDER BY user_id FOR UPDATE;
        UPDATE follow_counts c SET followers = c.followers + d.follower, following = c.following + d.followee
        FROM unnest(users_moved, followers_by, following_by) AS d(user_id, follower, followee)
        WHERE c.user_id = d.user_id;
    END IF;
    RETURN NULL;
END
$$;

-- A trigger with transition tables is for one kind of statement, and cannot name columns.
CREATE TRIGGER follows_added AFTER INSERT ON follows
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION follows_count();
CREATE TRIGGER follows_changed AFTER UPDATE ON follows
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION follows_count();
CREATE TRIGGER follows_gone AFTER DELETE ON follows
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION follows_count();

-- Accounts suspended or restored between this and the start of the workers that listen for it.
SELECT enqueue_jobs('social.follow_states', ARRAY ['{}'::jsonb], ARRAY ['social.follow_states:all'], NULL, 12);
