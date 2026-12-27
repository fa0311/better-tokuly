-- A question as its recipient got it is a subject of its own (#2753): 35, SUBJECT_TYPE_RECEIVED_QUESTION of
-- tokuly.common.v1.SubjectType, always its hidden sender's. 18, SUBJECT_TYPE_QUESTION, is left with what the recipient
-- answered or put on their page, always theirs by name. Until now both were 18, and a case, a decision or an entry of
-- the log said by its mark which it was. (Tests build this domain without the others.)
DO $$
BEGIN
    IF to_regclass('moderation_cases') IS NOT NULL THEN
        -- Who asked is hidden, or erased: then nobody is named, and who was asked is known (as in 1808).
        CREATE TEMPORARY TABLE received_cases ON COMMIT DROP AS
        SELECT m.id
        FROM moderation_cases m LEFT JOIN ask_moderated k ON k.item_id = m.subject_id
        WHERE m.subject_type = 18
          AND (m.owner_hidden OR (m.subject_owner_id IS NULL AND k.asked AND k.recipient_id IS NOT NULL));
        ANALYZE received_cases;

        UPDATE moderation_cases m SET subject_type = 35 FROM received_cases r WHERE m.id = r.id;

        UPDATE moderation_actions a SET subject_type = 35
        WHERE a.subject_type = 18 AND (a.target_hidden OR a.case_id IN (SELECT id FROM received_cases));

        -- The log says what hides an account, and names a takedown's subject by type and ID.
        UPDATE admin_audit_log SET
            subject_type = 35,
            target_id    = CASE WHEN target_type = 'subject' THEN regexp_replace(target_id, '^18:', '35:') ELSE target_id END
        WHERE target_hidden AND subject_type = 18;

        UPDATE content_takedowns t SET subject_type = 35
        FROM moderation_actions a
        WHERE a.id = t.action_id AND a.subject_type = 35 AND t.subject_type = 18;
    END IF;

    -- Nobody could report their own page: what somebody reported of their own box is what they got.
    IF to_regclass('reports') IS NOT NULL THEN
        UPDATE reports r SET subject_type = 35
        WHERE r.subject_type = 18 AND r.subject_owner_id IS NULL
          AND (EXISTS (SELECT 1 FROM ask_moderated k WHERE k.item_id = r.subject_id AND k.recipient_id = r.reporter_id)
               OR EXISTS (SELECT 1 FROM ask_questions q WHERE q.id = r.subject_id AND q.owner_id = r.reporter_id)
               OR EXISTS (SELECT 1 FROM ask_prompt_responses p WHERE p.id = r.subject_id AND p.owner_id = r.reporter_id));

        -- One whose case is not opened yet says so too, or the case would be about nobody.
        UPDATE outbox o SET data = jsonb_set(o.data, '{subject_type}', '35')
        FROM reports r
        WHERE o.topic = 'engagement.report.created' AND o.data ->> 'subject_type' = '18'
          AND r.id = (o.data ->> 'report_id')::uuid AND r.subject_type = 35;
    END IF;
END
$$;

-- The type of the case says it now.
ALTER TABLE ask_moderated DROP COLUMN asked;
