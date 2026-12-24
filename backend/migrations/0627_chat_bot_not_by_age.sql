-- Tokuly Bot starts switched on for everybody. Whether the stored value was
-- chosen only mattered to a default that went by the age; what is stored stays.
ALTER TABLE chat_ai_user_settings DROP COLUMN bot_chosen;
