-- A mini app's card a message is (`common.v1.MiniAppCard`): its words, where it opens and its buttons. `text` has the
-- words and the link too, for search, notifications and whatever else reads text; older cards are such texts alone and
-- stay as they are.
ALTER TABLE chat_messages ADD COLUMN mini_app_card jsonb;

-- A view has the columns its table had when it was made.
CREATE OR REPLACE VIEW chat_live_messages AS
SELECT * FROM chat_messages WHERE expired_at IS NULL AND (expires_at IS NULL OR expires_at > now());
