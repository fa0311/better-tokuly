-- Cases about anonymous groups in chat, from before their author was hidden (#2630): marked as every such case is from
-- now on, with what chat keeps for them (chat_moderated, 0633). Here and not in chat's range because the cases are
-- admin's and come later. A message that is gone is found by the conversation in the case's path; where the group is
-- gone too, nothing tells any more that it was an anonymous one. A stamp somebody made themselves names its owner to
-- nobody, wherever they sent it, so every case about one is marked. (Tests build this domain without chat.)
DO $$
BEGIN
    IF to_regclass('chat_moderated') IS NULL THEN
        RETURN;
    END IF;

    -- 11 is a message, 31 an upload, 14 a stamp (tokuly.common.v1.SubjectType).
    CREATE TEMPORARY TABLE hidden_from_now_on ON COMMIT DROP AS
    SELECT m.id AS case_id, m.subject_type, m.subject_id, c.id AS conversation_id, m.subject_owner_id AS author_id
    FROM moderation_cases m
    LEFT JOIN chat_messages x ON x.id = m.subject_id
    JOIN chat_conversations c ON c.id = COALESCE(
        x.conversation_id, substring(m.subject_path FROM '^/chat/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})')::uuid)
    WHERE m.subject_type = 11 AND c.kind = 4
    UNION
    SELECT m.id, m.subject_type, m.subject_id, c.id, NULL
    FROM moderation_cases m
    JOIN chat_message_assets a ON a.asset_id = m.subject_id
    JOIN chat_conversations c ON c.id = a.conversation_id
    WHERE m.subject_type = 31 AND c.kind = 4
    UNION
    SELECT m.id, m.subject_type, m.subject_id, c.id, NULL
    FROM moderation_cases m JOIN chat_conversations c ON c.icon_asset_id = m.subject_id
    WHERE m.subject_type = 31 AND c.kind = 4
    UNION
    -- A stamp of a pack has the pack's page for its path. Without a group where its owner sent it: no conversation.
    SELECT m.id, m.subject_type, m.subject_id, sent.conversation_id, NULL
    FROM moderation_cases m
    LEFT JOIN LATERAL (
        SELECT x.conversation_id FROM chat_messages x JOIN chat_conversations c ON c.id = x.conversation_id
        WHERE x.sender_id = m.subject_owner_id AND x.stamp_id = m.subject_id AND c.kind = 4
    ) sent ON true
    WHERE m.subject_type = 14 AND m.subject_path = '/stamps' AND m.subject_owner_id IS NOT NULL;

    INSERT INTO chat_moderated (subject_type, subject_id, conversation_id, author_id, there)
    SELECT DISTINCT ON (o.subject_type, o.subject_id, o.conversation_id)
           o.subject_type, o.subject_id, o.conversation_id, o.author_id,
           ARRAY(SELECT p.user_id FROM chat_personas p WHERE p.conversation_id = o.conversation_id)
    FROM hidden_from_now_on o
    WHERE o.conversation_id IS NOT NULL
    ORDER BY o.subject_type, o.subject_id, o.conversation_id, o.author_id NULLS LAST
    ON CONFLICT DO NOTHING;

    UPDATE moderation_cases SET owner_hidden = true
    WHERE id IN (SELECT case_id FROM hidden_from_now_on) AND NOT owner_hidden;

    -- The uploads held for such a case were copied with the mark they had (0635 sets it on the group's own).
    UPDATE media_asset_holders h SET unnamed = true
    FROM hidden_from_now_on o
    WHERE o.conversation_id IS NOT NULL AND o.subject_type <> 14
      AND h.holder = 'admin:case:' || o.case_id AND NOT h.unnamed;

    -- What was decided about them, with or without the case, and the appeals against it.
    CREATE TEMPORARY TABLE decided_there ON COMMIT DROP AS
    SELECT DISTINCT a.id, a.target_user_id, a.created_at, o.subject_type, o.subject_id
    FROM moderation_actions a JOIN hidden_from_now_on o
        ON a.case_id = o.case_id OR (a.subject_type = o.subject_type AND a.subject_id = o.subject_id);

    UPDATE moderation_actions a SET target_hidden = true, subject_type = d.subject_type, subject_id = d.subject_id
    FROM decided_there d WHERE a.id = d.id AND NOT a.target_hidden;

    -- The log's entries about the case, its subject and the appeals; and those a decision wrote about the account, which
    -- are of the decision's transaction and so of its time.
    UPDATE admin_audit_log l SET target_hidden = true, subject_type = e.subject_type, subject_id = e.subject_id
    FROM (
        SELECT l.id, o.subject_type, o.subject_id
        FROM admin_audit_log l JOIN hidden_from_now_on o
            ON (l.target_type = 'case' AND l.target_id = o.case_id::text)
            OR (l.target_type = 'subject' AND l.target_id = o.subject_type || ':' || o.subject_id)
        UNION
        SELECT l.id, d.subject_type, d.subject_id
        FROM decided_there d
        JOIN moderation_appeals p ON p.action_id = d.id
        JOIN admin_audit_log l ON l.target_type = 'appeal' AND l.target_id = p.id::text
        UNION
        SELECT l.id, d.subject_type, d.subject_id
        FROM decided_there d JOIN admin_audit_log l
            ON l.target_type = 'user' AND l.target_user_id = d.target_user_id AND l.created_at = d.created_at
    ) e
    WHERE l.id = e.id AND NOT l.target_hidden;
END
$$;
