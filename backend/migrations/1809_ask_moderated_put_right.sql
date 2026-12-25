-- What was written wrong about hidden senders before #2753, where the rows say so for certain.

-- An account erased during a look of staff stayed written down.
UPDATE ask_moderated k SET
    sender_id    = (SELECT id FROM users WHERE id = k.sender_id AND deleted_at IS NULL),
    recipient_id = (SELECT id FROM users WHERE id = k.recipient_id AND deleted_at IS NULL)
WHERE EXISTS (SELECT 1 FROM users u WHERE u.id IN (k.sender_id, k.recipient_id) AND u.deleted_at IS NOT NULL);

-- An open case about who sent something turned to who got it when they put it on their page and somebody else reported
-- it there, and went on hiding its owner. A case that hides its owner is never about the recipient: theirs names them.
-- What is decided already stays as it was decided. 18 is a question (tokuly.common.v1.SubjectType), under which
-- responses are reported too. (Tests build this domain without admin.)
DO $$
BEGIN
    IF to_regclass('moderation_cases') IS NOT NULL THEN
        UPDATE moderation_cases m SET subject_owner_id = k.sender_id
        FROM ask_moderated k
        WHERE m.subject_type = 18 AND m.subject_id = k.item_id AND m.status = 'open'
          AND m.owner_hidden AND k.asked AND m.subject_owner_id = k.recipient_id;
    END IF;
END
$$;
