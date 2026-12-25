-- Between whom a picture was sent without a name (#2655), written down when it is sent: neither may learn from a case
-- about the picture who the other is, and the question or response may be gone when the case is opened.
CREATE TABLE ask_unnamed_uploads (
    asset_id   uuid        NOT NULL,
    -- The question or the prompt response. No reference: it may be gone.
    item_id    uuid        NOT NULL,
    -- Who sent it and who got it, without those whose account is erased.
    people     uuid[]      NOT NULL,
    -- A case was asked about the picture: the row stays as long as the case does. Otherwise it goes with the picture.
    asked      boolean     NOT NULL DEFAULT false,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (asset_id, item_id)
);

INSERT INTO ask_unnamed_uploads (asset_id, item_id, people)
SELECT image_asset_id, id, array_remove(ARRAY[sender_id, owner_id], NULL)
FROM ask_questions WHERE image_asset_id IS NOT NULL AND NOT signed
UNION ALL
SELECT r.image_asset_id, r.id, array_remove(ARRAY[r.sender_id, p.owner_id], NULL)
FROM ask_prompt_responses r JOIN ask_prompts p ON p.id = r.prompt_id
WHERE r.image_asset_id IS NOT NULL AND NOT r.signed;

-- Those with a case. (Tests build this domain without admin.)
DO $$
BEGIN
    IF to_regclass('moderation_cases') IS NOT NULL THEN
        UPDATE ask_unnamed_uploads k SET asked = true
        FROM moderation_cases m WHERE m.subject_type = 31 AND m.subject_id = k.asset_id;
    END IF;
END $$;
