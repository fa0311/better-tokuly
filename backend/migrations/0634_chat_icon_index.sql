-- no-transaction
-- Which group has an upload for its picture (`chat/src/moderated.rs`).
CREATE INDEX CONCURRENTLY IF NOT EXISTS chat_conversations_icon ON chat_conversations (icon_asset_id)
    WHERE icon_asset_id IS NOT NULL;
