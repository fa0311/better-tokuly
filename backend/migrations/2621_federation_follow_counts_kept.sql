-- Keeps the counts of 2620 what the rows of `federation_followers` and `federation_following` say, whatever writes
-- them; per statement, because a server that is suspended takes all its accounts along at once.

-- In this file, so that none changes in between: this keeps writers out until the transaction ends. Reading goes on.
LOCK TABLE federation_remote_actors, federation_followers, federation_following IN SHARE ROW EXCLUSIVE MODE;

UPDATE federation_followers f SET moved = true
FROM federation_remote_actors a WHERE a.uri = f.actor_uri AND a.moved_at IS NOT NULL;

INSERT INTO federation_follow_counts (user_id, followers, following, following_pending)
SELECT user_id, sum(follower), sum(followee), sum(asked)
FROM (SELECT user_id, (NOT moved)::int AS follower, 0 AS followee, 0 AS asked FROM federation_followers
      UNION ALL
      SELECT user_id, 0, (state = 'accepted')::int, (state = 'pending')::int FROM federation_following) counted
GROUP BY user_id;

CREATE OR REPLACE VIEW federation_current_followers AS
SELECT id, user_id, actor_uri, created_at FROM federation_followers WHERE NOT moved;

-- A follower is what its account is. The account is locked: it does not move until the follow is there to be told.
CREATE FUNCTION federation_follower_moved() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    SELECT moved_at IS NOT NULL INTO NEW.moved FROM federation_remote_actors WHERE uri = NEW.actor_uri FOR SHARE;
    NEW.moved := COALESCE(NEW.moved, false);
    RETURN NEW;
END
$$;
CREATE TRIGGER federation_followers_moved BEFORE INSERT ON federation_followers
    FOR EACH ROW EXECUTE FUNCTION federation_follower_moved();

CREATE FUNCTION federation_actor_moved() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    UPDATE federation_followers SET moved = NEW.moved_at IS NOT NULL
    WHERE actor_uri = NEW.uri AND moved <> (NEW.moved_at IS NOT NULL);
    RETURN NULL;
END
$$;
CREATE TRIGGER federation_remote_actors_moved AFTER UPDATE OF moved_at ON federation_remote_actors
    FOR EACH ROW WHEN ((OLD.moved_at IS NULL) <> (NEW.moved_at IS NULL)) EXECUTE FUNCTION federation_actor_moved();

-- Adds to the counts of `ids[i]`, which are locked in the order of the IDs, so that two that move the same counts do
-- not wait in a circle. An account that is being deleted has no row any more, and gets none.
CREATE FUNCTION federation_follow_counts_add(
    ids uuid[], followers_by bigint[], following_by bigint[], pending_by bigint[]
) RETURNS void
    LANGUAGE plpgsql AS
$$
BEGIN
    INSERT INTO federation_follow_counts (user_id)
    SELECT id FROM users WHERE id = ANY (ids) ORDER BY id ON CONFLICT DO NOTHING;
    PERFORM 1 FROM federation_follow_counts WHERE user_id = ANY (ids) ORDER BY user_id FOR UPDATE;
    UPDATE federation_follow_counts c
    SET followers = c.followers + d.follower, following = c.following + d.followee,
        following_pending = c.following_pending + d.asked
    FROM unnest(ids, followers_by, following_by, pending_by) AS d(user_id, follower, followee, asked)
    WHERE c.user_id = d.user_id;
END
$$;

CREATE FUNCTION federation_followers_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
DECLARE
    ids uuid[];
    followers_by bigint[];
BEGIN
    IF TG_OP = 'INSERT' THEN
        SELECT array_agg(user_id), array_agg(n) INTO ids, followers_by
        FROM (SELECT user_id, count(*) AS n FROM now_there WHERE NOT moved GROUP BY user_id) d;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT array_agg(user_id), array_agg(n) INTO ids, followers_by
        FROM (SELECT user_id, -count(*) AS n FROM before WHERE NOT moved GROUP BY user_id) d;
    ELSE
        SELECT array_agg(user_id), array_agg(n) INTO ids, followers_by
        FROM (SELECT user_id, sum(way) AS n
              FROM (SELECT user_id, 1 AS way FROM now_there WHERE NOT moved
                    UNION ALL
                    SELECT user_id, -1 FROM before WHERE NOT moved) both_ways
              GROUP BY user_id HAVING sum(way) <> 0) d;
    END IF;
    IF ids IS NOT NULL THEN
        PERFORM federation_follow_counts_add(ids, followers_by, array_fill(0::bigint, ARRAY [cardinality(ids)]),
                                             array_fill(0::bigint, ARRAY [cardinality(ids)]));
    END IF;
    RETURN NULL;
END
$$;

CREATE FUNCTION federation_following_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
DECLARE
    ids uuid[];
    accepted_by bigint[];
    pending_by bigint[];
BEGIN
    IF TG_OP = 'INSERT' THEN
        SELECT array_agg(user_id), array_agg(accepted), array_agg(pending) INTO ids, accepted_by, pending_by
        FROM (SELECT user_id, count(*) FILTER (WHERE state = 'accepted') AS accepted,
                     count(*) FILTER (WHERE state = 'pending') AS pending FROM now_there GROUP BY user_id) d;
    ELSIF TG_OP = 'DELETE' THEN
        SELECT array_agg(user_id), array_agg(accepted), array_agg(pending) INTO ids, accepted_by, pending_by
        FROM (SELECT user_id, -count(*) FILTER (WHERE state = 'accepted') AS accepted,
                     -count(*) FILTER (WHERE state = 'pending') AS pending FROM before GROUP BY user_id) d;
    ELSE
        SELECT array_agg(user_id), array_agg(accepted), array_agg(pending) INTO ids, accepted_by, pending_by
        FROM (SELECT user_id, COALESCE(sum(way) FILTER (WHERE state = 'accepted'), 0) AS accepted,
                     COALESCE(sum(way) FILTER (WHERE state = 'pending'), 0) AS pending
              FROM (SELECT user_id, state, 1 AS way FROM now_there
                    UNION ALL
                    SELECT user_id, state, -1 FROM before) both_ways
              GROUP BY user_id) d
        WHERE accepted <> 0 OR pending <> 0;
    END IF;
    IF ids IS NOT NULL THEN
        PERFORM federation_follow_counts_add(ids, array_fill(0::bigint, ARRAY [cardinality(ids)]), accepted_by, pending_by);
    END IF;
    RETURN NULL;
END
$$;

-- A trigger with transition tables is for one kind of statement, and cannot name columns.
CREATE TRIGGER federation_followers_added AFTER INSERT ON federation_followers
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_followers_count();
CREATE TRIGGER federation_followers_changed AFTER UPDATE ON federation_followers
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_followers_count();
CREATE TRIGGER federation_followers_gone AFTER DELETE ON federation_followers
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION federation_followers_count();
CREATE TRIGGER federation_following_added AFTER INSERT ON federation_following
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_following_count();
CREATE TRIGGER federation_following_changed AFTER UPDATE ON federation_following
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_following_count();
CREATE TRIGGER federation_following_gone AFTER DELETE ON federation_following
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION federation_following_count();
