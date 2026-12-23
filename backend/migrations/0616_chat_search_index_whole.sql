-- A build of 0615 that was stopped in the middle leaves an index that is never read, and running 0615
-- again takes it for the finished one. It is built here then (writes wait for it), before 0617 drops the
-- index it replaces. Otherwise this does nothing.
DO $$
BEGIN
    IF NOT (SELECT indisvalid FROM pg_index WHERE indexrelid = 'chat_messages_search'::regclass) THEN
        REINDEX INDEX chat_messages_search;
    END IF;
END $$;
