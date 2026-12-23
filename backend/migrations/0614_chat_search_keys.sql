-- Searching the messages of one member's conversations (`tokuly_chat`'s `search.rs`): what a text is
-- looked up by.
--
-- A key is a pair of neighbouring characters (lower case, as ILIKE compares) together with the
-- conversation. Pairs, because Japanese has no spaces and two characters are a whole word, which
-- trigrams cannot look up. The conversation, because a lookup then reads the postings of the
-- conversations it may read and no others: what it costs follows from the member's own messages, not
-- from everybody's. It is the upper half of the key, so the keys of a conversation lie together.
--
-- With `singles`, also the characters that are a word by themselves: everything but ASCII, kana and
-- Japanese or full-width punctuation. The index holds them; a query needs them only when it is one character long.
--
-- A pair is one of 4096 within its conversation. The rare ones, most of them, then share an entry instead
-- of each having its own, which is what makes the index small; and as a conversation's messages are few, only
-- a few of them are found that do not hold the pair. Whoever reads by a key compares the text and the
-- conversation too.
CREATE FUNCTION chat_search_keys(conversation uuid, body text, singles boolean) RETURNS bigint[]
    LANGUAGE plpgsql IMMUTABLE STRICT PARALLEL SAFE AS
$$
DECLARE
    letters text[]   := string_to_array(lower(body), NULL);
    upper_half bigint := uuid_hash(conversation)::bigint << 32;
    keys    bigint[] := '{}';
    code    integer;
BEGIN
    FOR i IN 1 .. COALESCE(array_length(letters, 1), 0) LOOP
        IF singles THEN
            code := ascii(letters[i]);
            IF code > 127 AND code NOT BETWEEN 12288 AND 12543 AND code NOT BETWEEN 65280 AND 65519 THEN
                keys := keys || (upper_half | (hashtext(letters[i]) & 4095));
            END IF;
        END IF;
        IF i < array_length(letters, 1) THEN
            keys := keys || (upper_half | (hashtext(letters[i] || letters[i + 1]) & 4095));
        END IF;
    END LOOP;
    RETURN keys;
END
$$;
