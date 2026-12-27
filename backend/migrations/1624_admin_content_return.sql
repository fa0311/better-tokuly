-- What a granted appeal came to for the content is one of three, not a yes or no: it is shown again (1), it waits
-- because another takedown of it stands (2), or it cannot be brought back (3): tokuly.admin.v1.ContentReturn.
ALTER TABLE moderation_appeals
    -- NULL while unanswered, when the decision stays, and when no content was removed.
    ADD COLUMN content_return   integer CHECK (content_return IN (1, 2, 3)),
    -- 2 only: the takedown, or the part of one, that has the content now. It is reversed: the content is shown again.
    -- It ends for good, however that comes about: this is emptied, and the content cannot be brought back.
    ADD COLUMN content_waits_on uuid REFERENCES content_takedowns (action_id) ON DELETE SET NULL;

UPDATE moderation_appeals p SET content_return = CASE WHEN p.content_lost THEN 3 ELSE 1 END
FROM moderation_actions a
WHERE a.id = p.action_id AND p.outcome IN (2, 3) AND a.kind = 2;

ALTER TABLE moderation_appeals
    DROP COLUMN content_lost,
    ADD CHECK (content_return IS NULL OR answered_at IS NOT NULL),
    ADD CHECK (content_waits_on IS NULL OR content_return = 2);

CREATE INDEX moderation_appeals_waiting ON moderation_appeals (content_waits_on) WHERE content_waits_on IS NOT NULL;
