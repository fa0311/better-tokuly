-- no-transaction
-- What some people wrote on a subject, without reading what everybody else did: a reader's own number of comments is
-- everybody's less those (engagement `comments::counts`).
CREATE INDEX CONCURRENTLY comments_apart ON comments (subject_id, author_id);
