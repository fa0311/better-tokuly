-- Whose notes `hashtag_trends.recent_note_count` counts, and how many of each. A reader is told the number without the
-- notes of who was locked or suspended since the ranking was made or is in a block with them: which notes were counted
-- cannot be told from the notes afterwards, since those say what they are now. Rewritten with the ranking, every few
-- minutes; the ranking there is when this is applied has none until its next run. Not logged for that reason: it is the
-- one large part of a run, and what a crash takes the next run writes again.
CREATE UNLOGGED TABLE hashtag_trend_authors (
    language   text   NOT NULL,
    hashtag_id uuid   NOT NULL,
    author_id  uuid   NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    notes      bigint NOT NULL,
    PRIMARY KEY (language, hashtag_id, author_id),
    FOREIGN KEY (language, hashtag_id) REFERENCES hashtag_trends (language, hashtag_id) ON DELETE CASCADE
);
