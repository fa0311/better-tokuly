-- Between whom something was sent without saying who sent it (a question, a response to a prompt, a 🔥), for site
-- moderation (#2742): the sender is the hidden owner of a case about it, and neither of the two people is told
-- anything of the case or the log that names the other. Written down when a case is opened about the item and when
-- staff look up its sender, since the item may be gone while the case and the entry stay.
CREATE TABLE ask_moderated (
    -- The question, the response or the 🔥. No reference: it may be gone.
    item_id      uuid        PRIMARY KEY,
    -- Without those whose account is erased.
    sender_id    uuid,
    recipient_id uuid,
    -- A case was opened about it while it was not on its recipient's page: the sender answers for it.
    asked        boolean     NOT NULL DEFAULT false,
    -- A 🔥: no case is about one.
    vote         boolean     NOT NULL DEFAULT false,
    created_at   timestamptz NOT NULL DEFAULT now()
);

-- What was there before: the cases, the decisions and the looks about such items get what every one gets from now on.
-- A case or a decision about the recipient (what they put on their page) stays as it is. 18 is a question
-- (tokuly.common.v1.SubjectType), under which responses are reported too. (Tests build this domain without admin.)
DO $$
BEGIN
    IF to_regclass('moderation_cases') IS NULL THEN
        RETURN;
    END IF;

    INSERT INTO ask_moderated (item_id, sender_id, recipient_id, asked, vote)
    SELECT i.id, i.sender_id, i.recipient_id, bool_or(o.asked), i.vote
    FROM (
        SELECT m.subject_id AS item_id, m.subject_owner_id AS about, true AS asked
        FROM moderation_cases m WHERE m.subject_type = 18
        UNION ALL
        SELECT a.subject_id, a.target_user_id, true
        FROM moderation_actions a WHERE a.subject_type = 18 AND a.subject_id IS NOT NULL
        UNION ALL
        SELECT l.target_id::uuid, NULL, false
        FROM admin_audit_log l
        WHERE l.action = 'ask.sender_revealed' AND l.target_id ~ '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
    ) o
    JOIN LATERAL (
        SELECT q.id, q.sender_id, q.owner_id AS recipient_id, false AS vote FROM ask_questions q WHERE q.id = o.item_id
        UNION ALL
        SELECT r.id, r.sender_id, r.owner_id, false FROM ask_prompt_responses r WHERE r.id = o.item_id
        UNION ALL
        SELECT f.id, f.sender_id, f.receiver_id, true FROM ask_flames f WHERE f.id = o.item_id
    ) i ON true
    WHERE NOT o.asked OR (NOT i.vote AND o.about IS DISTINCT FROM i.recipient_id)
    GROUP BY i.id, i.sender_id, i.recipient_id, i.vote;

    CREATE TEMPORARY TABLE hidden_from_now_on ON COMMIT DROP AS
    SELECT m.id AS case_id, k.item_id, k.sender_id
    FROM ask_moderated k JOIN moderation_cases m ON m.subject_type = 18 AND m.subject_id = k.item_id
    WHERE k.asked AND m.subject_owner_id IS DISTINCT FROM k.recipient_id;

    -- A case opened by the report of who was asked had no owner: nobody could be warned from it.
    UPDATE moderation_cases m SET owner_hidden = true, subject_owner_id = o.sender_id
    FROM hidden_from_now_on o
    WHERE m.id = o.case_id AND o.sender_id IS NOT NULL;

    -- The uploads held for such a case were copied with the mark they had.
    IF to_regclass('media_asset_holders') IS NOT NULL THEN
        UPDATE media_asset_holders h SET unnamed = true
        FROM hidden_from_now_on o
        WHERE h.holder = 'admin:case:' || o.case_id AND NOT h.unnamed;
    END IF;

    -- What was decided about them, with or without the case, and the appeals against it.
    CREATE TEMPORARY TABLE decided_there ON COMMIT DROP AS
    SELECT DISTINCT a.id, a.target_user_id, a.created_at, k.item_id
    FROM ask_moderated k
    JOIN moderation_actions a
        ON (a.subject_type = 18 AND a.subject_id = k.item_id)
        OR a.case_id IN (SELECT o.case_id FROM hidden_from_now_on o WHERE o.item_id = k.item_id)
    WHERE k.asked AND a.target_user_id IS DISTINCT FROM k.recipient_id;

    UPDATE moderation_actions a SET target_hidden = true, subject_type = 18, subject_id = d.item_id
    FROM decided_there d WHERE a.id = d.id AND NOT a.target_hidden;

    -- The log's entries about the case, its subject and the appeals; those a decision wrote about the account, which
    -- are of the decision's transaction and so of its time; and the looks at who sent it, which hid the account
    -- already and now say what hides it, so that their day is untold to the two people.
    UPDATE admin_audit_log l SET target_hidden = true, subject_type = 18, subject_id = e.item_id
    FROM (
        SELECT l.id, o.item_id
        FROM admin_audit_log l JOIN hidden_from_now_on o ON l.target_type = 'case' AND l.target_id = o.case_id::text
        UNION
        SELECT l.id, k.item_id
        FROM admin_audit_log l JOIN ask_moderated k
            ON l.target_type = 'subject' AND l.target_id = '18:' || k.item_id
        WHERE k.asked AND l.target_user_id IS DISTINCT FROM k.recipient_id
        UNION
        SELECT l.id, d.item_id
        FROM decided_there d
        JOIN moderation_appeals p ON p.action_id = d.id
        JOIN admin_audit_log l ON l.target_type = 'appeal' AND l.target_id = p.id::text
        UNION
        SELECT l.id, d.item_id
        FROM decided_there d JOIN admin_audit_log l
            ON l.target_type = 'user' AND l.target_user_id = d.target_user_id AND l.created_at = d.created_at
        UNION
        SELECT l.id, k.item_id
        FROM admin_audit_log l JOIN ask_moderated k
            ON l.action = 'ask.sender_revealed' AND l.target_id = k.item_id::text
    ) e
    WHERE l.id = e.id AND (NOT l.target_hidden OR l.subject_id IS NULL);
END
$$;
