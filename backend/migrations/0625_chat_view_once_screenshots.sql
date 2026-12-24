-- When the person first took a screenshot of what they opened, as their device told: everyone in the conversation is told
-- once (crates/chat/src/view_once.rs).
ALTER TABLE chat_view_once_recipients
    ADD COLUMN screenshot_at timestamptz,
    ADD CHECK (screenshot_at IS NULL OR opened_at IS NOT NULL);
