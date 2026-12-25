-- Keeps the numbers of 1805 what the questions and responses say, whatever writes them. What is counted is what the
-- lists show (`in_box!` and `response_in_box!` in crates/ask), with what this domain has heard of a suspended sender.

-- Those from before, in this file so that none changes in between: this keeps writers out until the transaction ends.
-- Reading goes on.
LOCK TABLE ask_questions, ask_prompt_responses IN SHARE ROW EXCLUSIVE MODE;

UPDATE ask_questions q SET sender_suspended = true
FROM users u WHERE u.id = q.sender_id AND u.banned_at IS NOT NULL AND q.signed;
UPDATE ask_prompt_responses r SET sender_suspended = true
FROM users u WHERE u.id = r.sender_id AND u.banned_at IS NOT NULL AND r.signed;

CREATE FUNCTION ask_answer_counted(q ask_questions) RETURNS boolean
    LANGUAGE sql IMMUTABLE AS
$$ SELECT q.folder = 2 AND q.delivered_at IS NOT NULL AND q.removed_at IS NULL
      AND NOT (q.signed AND q.sender_id IS NOT NULL AND q.sender_suspended) $$;

CREATE FUNCTION ask_response_counted(r ask_prompt_responses) RETURNS boolean
    LANGUAGE sql IMMUTABLE AS
$$ SELECT r.published_at IS NOT NULL AND NOT r.held AND r.delivered_at IS NOT NULL AND r.removed_at IS NULL
      AND NOT (r.signed AND r.sender_id IS NOT NULL AND r.sender_suspended) $$;

INSERT INTO ask_answer_counts (owner_id, audience, answers)
SELECT q.owner_id, q.answer_audience, count(*) FROM ask_questions q WHERE ask_answer_counted(q) GROUP BY 1, 2;
UPDATE ask_prompts p SET published_count = c.published
FROM (SELECT r.prompt_id, count(*) AS published FROM ask_prompt_responses r WHERE ask_response_counted(r) GROUP BY 1) c
WHERE p.id = c.prompt_id;

-- Rows are changed in the order of their key, so that two statements about several people do not wait in a circle.
CREATE FUNCTION ask_move_answers(owners uuid[], audiences smallint[], ways int[]) RETURNS void
    LANGUAGE sql AS
$$
    INSERT INTO ask_answer_counts AS c (owner_id, audience, answers)
    SELECT m.owner_id, m.audience, sum(m.way)
    FROM unnest(owners, audiences, ways) AS m(owner_id, audience, way)
    -- The answers of an account that is erased as a whole go with it.
    WHERE EXISTS (SELECT 1 FROM users u WHERE u.id = m.owner_id)
    GROUP BY m.owner_id, m.audience HAVING sum(m.way) <> 0
    ORDER BY m.owner_id, m.audience
    ON CONFLICT (owner_id, audience) DO UPDATE SET answers = c.answers + EXCLUDED.answers
$$;

CREATE FUNCTION ask_move_published(prompts uuid[], ways int[]) RETURNS void
    LANGUAGE sql AS
$$
    WITH moved AS (
        SELECT m.prompt_id, sum(m.way) AS way FROM unnest(prompts, ways) AS m(prompt_id, way)
        GROUP BY m.prompt_id HAVING sum(m.way) <> 0
    ), locked AS (
        SELECT p.id FROM ask_prompts p JOIN moved ON moved.prompt_id = p.id ORDER BY p.id FOR NO KEY UPDATE OF p
    )
    UPDATE ask_prompts p SET published_count = p.published_count + moved.way
    FROM moved JOIN locked ON locked.id = moved.prompt_id WHERE p.id = moved.prompt_id
$$;

CREATE FUNCTION ask_questions_added_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM ask_move_answers(array_agg(x.owner_id), array_agg(x.answer_audience), array_agg(x.way)) FROM (
        SELECT owner_id, answer_audience, 1 AS way FROM now_there t WHERE ask_answer_counted(t)
    ) x HAVING count(*) > 0;
    RETURN NULL;
END
$$;
CREATE TRIGGER ask_questions_added AFTER INSERT ON ask_questions
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION ask_questions_added_count();

CREATE FUNCTION ask_questions_gone_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM ask_move_answers(array_agg(x.owner_id), array_agg(x.answer_audience), array_agg(x.way)) FROM (
        SELECT owner_id, answer_audience, -1 AS way FROM before t WHERE ask_answer_counted(t)
    ) x HAVING count(*) > 0;
    RETURN NULL;
END
$$;
CREATE TRIGGER ask_questions_gone AFTER DELETE ON ask_questions
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION ask_questions_gone_count();

CREATE FUNCTION ask_questions_changed_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM ask_move_answers(array_agg(x.owner_id), array_agg(x.answer_audience), array_agg(x.way)) FROM (
        SELECT owner_id, answer_audience, -1 AS way FROM before t WHERE ask_answer_counted(t)
        UNION ALL
        SELECT owner_id, answer_audience, 1 AS way FROM now_there t WHERE ask_answer_counted(t)
    ) x HAVING count(*) > 0;
    RETURN NULL;
END
$$;
CREATE TRIGGER ask_questions_changed AFTER UPDATE ON ask_questions
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION ask_questions_changed_count();

CREATE FUNCTION ask_prompt_responses_added_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM ask_move_published(array_agg(x.prompt_id), array_agg(x.way)) FROM (
        SELECT prompt_id, 1 AS way FROM now_there t WHERE ask_response_counted(t)
    ) x HAVING count(*) > 0;
    RETURN NULL;
END
$$;
CREATE TRIGGER ask_prompt_responses_added AFTER INSERT ON ask_prompt_responses
    REFERENCING NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION ask_prompt_responses_added_count();

CREATE FUNCTION ask_prompt_responses_gone_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM ask_move_published(array_agg(x.prompt_id), array_agg(x.way)) FROM (
        SELECT prompt_id, -1 AS way FROM before t WHERE ask_response_counted(t)
    ) x HAVING count(*) > 0;
    RETURN NULL;
END
$$;
CREATE TRIGGER ask_prompt_responses_gone AFTER DELETE ON ask_prompt_responses
    REFERENCING OLD TABLE AS before FOR EACH STATEMENT EXECUTE FUNCTION ask_prompt_responses_gone_count();

CREATE FUNCTION ask_prompt_responses_changed_count() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    PERFORM ask_move_published(array_agg(x.prompt_id), array_agg(x.way)) FROM (
        SELECT prompt_id, -1 AS way FROM before t WHERE ask_response_counted(t)
        UNION ALL
        SELECT prompt_id, 1 AS way FROM now_there t WHERE ask_response_counted(t)
    ) x HAVING count(*) > 0;
    RETURN NULL;
END
$$;
CREATE TRIGGER ask_prompt_responses_changed AFTER UPDATE ON ask_prompt_responses
    REFERENCING OLD TABLE AS before NEW TABLE AS now_there FOR EACH STATEMENT EXECUTE FUNCTION ask_prompt_responses_changed_count();
