-- A case opened, or a post moderated, after an account was erased wrote the account down again (#2865).
UPDATE community_moderated SET author_id = existing_account(author_id), there = existing_accounts(there)
WHERE EXISTS (SELECT 1 FROM users u
              WHERE u.deleted_at IS NOT NULL
                AND (u.id = community_moderated.author_id OR u.id = ANY(community_moderated.there)));

-- An entry about an anonymous post keeps the key of its pseudonym, as the post does.
UPDATE community_moderation_log SET target_user_id = NULL
WHERE NOT target_anonymous AND target_user_id IN (SELECT id FROM users WHERE deleted_at IS NOT NULL);

-- A report counted while its reporter was erased kept their ID; as their erasure does (`cleanup.rs`).
UPDATE community_reports SET reporter_id = uuidv7()
WHERE reporter_id IN (SELECT id FROM users WHERE deleted_at IS NOT NULL);

-- An upload (31) that an anonymous post showed before screening says so itself: 0424 looked before 2302 marked its
-- holders.
UPDATE media_assets a SET shown_unnamed = true
FROM community_moderated k WHERE k.subject_type = 31 AND a.id = k.subject_id AND NOT a.shown_unnamed;
