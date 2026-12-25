-- Which anonymous group showed an upload or a stamp somebody made themselves is written down when it is sent, not when
-- its case is opened (#2655): by then the message may be unsent, and nothing would say any more who was there.
COMMENT ON COLUMN chat_moderated.author_id IS
    'NULL for an upload and a stamp (media and stamp know whose it is), and once the account is erased.';
COMMENT ON COLUMN chat_moderated.there IS
    'Everybody who had a persona in the group; empty while the group exists, whose personas count.';

-- The uploads and stamps a case was asked about, sent to such a group before or after. Where they were shown is known for
-- as long as the case, which has no end; where any other was shown is forgotten once the upload or the stamp is gone.
CREATE TABLE chat_moderated_asked (
    subject_type integer NOT NULL,
    subject_id   uuid    NOT NULL,
    PRIMARY KEY (subject_type, subject_id)
);

-- 14 is a stamp, 31 an upload. (Tests build this domain without admin.)
DO $$
BEGIN
    IF to_regclass('moderation_cases') IS NOT NULL THEN
        INSERT INTO chat_moderated_asked (subject_type, subject_id)
        SELECT DISTINCT subject_type, subject_id FROM moderation_cases WHERE subject_type IN (14, 31)
        ON CONFLICT DO NOTHING;
    END IF;
END $$;

INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, there)
SELECT 31, shown.asset_id, shown.conversation_id, '{}'
FROM (
    SELECT a.asset_id, a.conversation_id
    FROM chat_message_assets a JOIN chat_conversations c ON c.id = a.conversation_id WHERE c.kind = 4
    UNION
    SELECT c.icon_asset_id, c.id FROM chat_conversations c WHERE c.kind = 4 AND c.icon_asset_id IS NOT NULL
    UNION
    SELECT s.asset_id, x.conversation_id
    FROM chat_messages x JOIN chat_conversations c ON c.id = x.conversation_id
    JOIN stamps s ON s.id = x.stamp_id AND s.owner_id = x.sender_id
    WHERE c.kind = 4 AND s.asset_id IS NOT NULL
) shown
ON CONFLICT DO NOTHING;

INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, there)
SELECT DISTINCT 14, s.id, x.conversation_id, '{}'::uuid[]
FROM chat_messages x JOIN chat_conversations c ON c.id = x.conversation_id
JOIN stamps s ON s.id = x.stamp_id AND s.owner_id = x.sender_id
WHERE c.kind = 4
ON CONFLICT DO NOTHING;

-- 0635 marks the uploads of these groups after 0424 has looked, where both are new.
UPDATE media_assets a SET shown_unnamed = true
FROM chat_moderated k WHERE k.subject_type = 31 AND k.subject_id = a.id AND NOT a.shown_unnamed;
