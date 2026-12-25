-- What a moderation case is about in an anonymous channel (#2655): in which thread it stands, who wrote it, and who is
-- involved and must therefore not be told. It outlives the post and the community, as the case does (chat_moderated is
-- the same for anonymous groups). An upload is written down when it is posted.
CREATE TABLE community_moderated (
    -- tokuly.common.v1.SubjectType: a thread, a reply, or an upload that one of them showed.
    subject_type integer     NOT NULL,
    subject_id   uuid        NOT NULL,
    -- The thread or reply: `subject_id` itself, or what showed the upload. No reference: it may be gone.
    post_id      uuid        NOT NULL,
    thread_id    uuid        NOT NULL,
    -- NULL once the account is erased.
    author_id    uuid,
    -- Who was involved when something of the thread was purged; what is still there counts too.
    there        uuid[]      NOT NULL DEFAULT '{}',
    -- A case was asked about it: the row stays as long as the case does. Otherwise it goes with the upload.
    asked        boolean     NOT NULL,
    created_at   timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (subject_type, subject_id, post_id)
);

CREATE INDEX community_moderated_thread ON community_moderated (thread_id);

INSERT INTO community_moderated (subject_type, subject_id, post_id, thread_id, author_id, asked)
SELECT 31, asset_id, p.id, p.id, p.author_id, false
FROM community_threads p, unnest(p.asset_ids) AS asset_id WHERE p.anonymous
UNION
SELECT 31, asset_id, p.id, p.thread_id, p.author_id, false
FROM community_replies p, unnest(p.asset_ids) AS asset_id WHERE p.anonymous;

-- Those with a case. (Tests build this domain without admin.) 22 is a thread, 23 a reply.
DO $$
BEGIN
    IF to_regclass('moderation_cases') IS NOT NULL THEN
        UPDATE community_moderated k SET asked = true
        FROM moderation_cases m WHERE m.subject_type = 31 AND k.subject_type = 31 AND m.subject_id = k.subject_id;
        INSERT INTO community_moderated (subject_type, subject_id, post_id, thread_id, author_id, asked)
        SELECT m.subject_type, p.id, p.id, p.id, p.author_id, true
        FROM moderation_cases m JOIN community_threads p ON p.id = m.subject_id
        WHERE m.subject_type = 22 AND p.anonymous
        UNION
        SELECT m.subject_type, p.id, p.id, p.thread_id, p.author_id, true
        FROM moderation_cases m JOIN community_replies p ON p.id = m.subject_id
        WHERE m.subject_type = 23 AND p.anonymous
        ON CONFLICT DO NOTHING;
    END IF;
END $$;
