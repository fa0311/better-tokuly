-- Searching the messages of one member's conversations (`tokuly_chat`'s `search.rs`): what a text is
-- looked up by.
--
-- A key is a pair of neighbouring characters, in lower case, as ILIKE compares. Pairs, because Japanese has
-- no spaces and two characters are a whole word, which trigrams cannot look up. The index (0615) holds them
-- beside the conversation, in one GIN index: a lookup in a conversation goes through the messages of
-- that conversation and skips everybody else's, however common the word is there. (With the conversation inside
-- the key every short conversation has entries of its own for nearly every pair it holds: five times the size.)
--
-- With `singles`, also the characters that are a word by themselves: everything but ASCII, kana and
-- Japanese or full-width punctuation. The index holds them; a query needs them only when it is one character long.
--
-- Two different pairs may share a key: whoever reads by it compares the text too. The cost is what the function
-- takes: without it the planner may read a conversation row by row and work out the pairs of each.
CREATE EXTENSION IF NOT EXISTS btree_gin;

CREATE FUNCTION chat_search_pairs(body text, singles boolean) RETURNS integer[]
    LANGUAGE plpgsql IMMUTABLE STRICT PARALLEL SAFE COST 1000 AS
$$
DECLARE
    letters text[]    := string_to_array(lower(body), NULL);
    keys    integer[] := '{}';
    code    integer;
BEGIN
    FOR i IN 1 .. COALESCE(array_length(letters, 1), 0) LOOP
        IF singles THEN
            code := ascii(letters[i]);
            IF code > 127 AND code NOT BETWEEN 12288 AND 12543 AND code NOT BETWEEN 65280 AND 65519 THEN
                keys := keys || hashtext(letters[i]);
            END IF;
        END IF;
        IF i < array_length(letters, 1) THEN
            keys := keys || hashtext(letters[i] || letters[i + 1]);
        END IF;
    END LOOP;
    RETURN keys;
END
$$;
