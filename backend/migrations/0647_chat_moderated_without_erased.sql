-- A case opened after an account was erased wrote the account down again (#2865).
UPDATE chat_moderated SET author_id = existing_account(author_id), there = existing_accounts(there)
WHERE EXISTS (SELECT 1 FROM users u
              WHERE u.deleted_at IS NOT NULL AND (u.id = chat_moderated.author_id OR u.id = ANY(chat_moderated.there)));
