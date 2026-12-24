-- Pushes start by showing the text for everybody. Whether the stored value was
-- chosen only mattered to a default that went by the age; what is stored stays.
ALTER TABLE notify_settings DROP COLUMN push_preview_chosen;
