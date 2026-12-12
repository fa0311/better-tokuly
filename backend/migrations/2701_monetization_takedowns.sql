-- Content taken down (a moderator's removal, or an upload deleted by force).
-- Its pending impressions are closed without payout when the takedown
-- arrives, and a view event of it that the consumer reads only afterwards is
-- not admitted. Rows hold no personal data and are forgotten after 30 days,
-- long after any view event of the content could still be delivered.
CREATE TABLE monetization_takedowns (
    content_type  text        NOT NULL CHECK (content_type IN ('note', 'short', 'video', 'live')),
    content_id    uuid        NOT NULL,
    taken_down_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (content_type, content_id)
);

CREATE INDEX monetization_takedowns_age ON monetization_takedowns (taken_down_at);

-- Closing one piece of content's pending impressions.
CREATE INDEX monetization_impressions_content
    ON monetization_impressions (content_type, content_id)
    WHERE settled_at IS NULL AND settlement_id IS NULL;
