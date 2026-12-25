-- Keeps the numbers of 2622 what the rows say, whatever writes them; per statement, because a server that is suspended
-- takes all its accounts along at once.

-- In this file, so that none changes in between: this keeps writers out until the transaction ends. Reading goes on.
LOCK TABLE federation_remote_actors, federation_followers, federation_following, federation_interactions
    IN SHARE ROW EXCLUSIVE MODE;

INSERT INTO federation_instance_counts (host, accounts, followers, following, interactions)
SELECT a.host, count(*), COALESCE(sum(f.n), 0), COALESCE(sum(g.n), 0), COALESCE(sum(x.n), 0)
FROM federation_remote_actors a
LEFT JOIN (SELECT actor_uri, count(*) AS n FROM federation_followers WHERE NOT moved GROUP BY actor_uri) f ON f.actor_uri = a.uri
LEFT JOIN (SELECT actor_uri, count(*) AS n FROM federation_following GROUP BY actor_uri) g ON g.actor_uri = a.uri
LEFT JOIN (SELECT actor_uri, count(*) AS n FROM federation_interactions GROUP BY actor_uri) x ON x.actor_uri = a.uri
GROUP BY a.host;

CREATE FUNCTION federation_instance_accounts_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO federation_instance_counts (host, accounts) SELECT host, count(*) FROM now_there GROUP BY host;
    ELSE
        INSERT INTO federation_instance_counts (host, accounts) SELECT host, -count(*) FROM before GROUP BY host;
    END IF;
    RETURN NULL;
END
$$;

-- What hangs on an account is taken off its server before it goes: the cascade deletes that after the account, when the
-- functions below no longer find its server and add nothing. It is locked first, so that what another transaction is
-- deleting is counted by one of the two; no more than the cascade locks anyway. The counts of 2620 are locked with it, all
-- in the order of the IDs: the cascade changes those of the followers and then those of the followed, and two accounts
-- that go at once with the same people the other way round waited for each other in a circle.
CREATE FUNCTION federation_actor_going() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM 1 FROM federation_followers WHERE actor_uri = OLD.uri FOR UPDATE;
    PERFORM 1 FROM federation_following WHERE actor_uri = OLD.uri FOR UPDATE;
    PERFORM 1 FROM federation_interactions WHERE actor_uri = OLD.uri FOR UPDATE;
    PERFORM 1 FROM federation_follow_counts
    WHERE user_id IN (SELECT user_id FROM federation_followers WHERE actor_uri = OLD.uri
                      UNION ALL
                      SELECT user_id FROM federation_following WHERE actor_uri = OLD.uri)
    ORDER BY user_id FOR UPDATE;
    INSERT INTO federation_instance_counts (host, followers, following, interactions)
    SELECT OLD.host, -f.n, -g.n, -x.n
    FROM (SELECT count(*) AS n FROM federation_followers WHERE actor_uri = OLD.uri AND NOT moved) f,
         (SELECT count(*) AS n FROM federation_following WHERE actor_uri = OLD.uri) g,
         (SELECT count(*) AS n FROM federation_interactions WHERE actor_uri = OLD.uri) x
    WHERE f.n + g.n + x.n > 0;
    RETURN OLD;
END
$$;

CREATE FUNCTION federation_instance_followers_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO federation_instance_counts (host, followers)
        SELECT a.host, count(*) FROM now_there f JOIN federation_remote_actors a ON a.uri = f.actor_uri
        WHERE NOT f.moved GROUP BY a.host;
    ELSIF TG_OP = 'DELETE' THEN
        INSERT INTO federation_instance_counts (host, followers)
        SELECT a.host, -count(*) FROM before f JOIN federation_remote_actors a ON a.uri = f.actor_uri
        WHERE NOT f.moved GROUP BY a.host;
    ELSE
        INSERT INTO federation_instance_counts (host, followers)
        SELECT a.host, sum(f.way)
        FROM (SELECT actor_uri, 1 AS way FROM now_there WHERE NOT moved
              UNION ALL
              SELECT actor_uri, -1 FROM before WHERE NOT moved) f
        JOIN federation_remote_actors a ON a.uri = f.actor_uri
        GROUP BY a.host HAVING sum(f.way) <> 0;
    END IF;
    RETURN NULL;
END
$$;

CREATE FUNCTION federation_instance_following_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO federation_instance_counts (host, following)
        SELECT a.host, count(*) FROM now_there f JOIN federation_remote_actors a ON a.uri = f.actor_uri GROUP BY a.host;
    ELSE
        INSERT INTO federation_instance_counts (host, following)
        SELECT a.host, -count(*) FROM before f JOIN federation_remote_actors a ON a.uri = f.actor_uri GROUP BY a.host;
    END IF;
    RETURN NULL;
END
$$;

CREATE FUNCTION federation_instance_interactions_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    IF TG_OP = 'INSERT' THEN
        INSERT INTO federation_instance_counts (host, interactions)
        SELECT a.host, count(*) FROM now_there x JOIN federation_remote_actors a ON a.uri = x.actor_uri GROUP BY a.host;
    ELSE
        INSERT INTO federation_instance_counts (host, interactions)
        SELECT a.host, -count(*) FROM before x JOIN federation_remote_actors a ON a.uri = x.actor_uri GROUP BY a.host;
    END IF;
    RETURN NULL;
END
$$;

-- No trigger for a change of `host`: it is part of the account's address, the key.
CREATE TRIGGER federation_remote_actors_added AFTER INSERT ON federation_remote_actors
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_accounts_count();
CREATE TRIGGER federation_remote_actors_going BEFORE DELETE ON federation_remote_actors
    FOR EACH ROW EXECUTE FUNCTION federation_actor_going();
CREATE TRIGGER federation_remote_actors_gone AFTER DELETE ON federation_remote_actors
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_accounts_count();
CREATE TRIGGER federation_followers_instance_added AFTER INSERT ON federation_followers
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_followers_count();
CREATE TRIGGER federation_followers_instance_changed AFTER UPDATE ON federation_followers
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_followers_count();
CREATE TRIGGER federation_followers_instance_gone AFTER DELETE ON federation_followers
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_followers_count();
CREATE TRIGGER federation_following_instance_added AFTER INSERT ON federation_following
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_following_count();
CREATE TRIGGER federation_following_instance_gone AFTER DELETE ON federation_following
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_following_count();
CREATE TRIGGER federation_interactions_instance_added AFTER INSERT ON federation_interactions
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_interactions_count();
CREATE TRIGGER federation_interactions_instance_gone AFTER DELETE ON federation_interactions
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION federation_instance_interactions_count();
