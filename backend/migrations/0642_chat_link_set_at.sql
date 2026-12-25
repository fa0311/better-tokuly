-- When the link of a message was written: what waits for its lookup is counted from then, not from when the message was
-- sent, or the new link of an old message would be given up on at once (`tokuly_media::text_links`).
ALTER TABLE chat_messages ADD COLUMN link_set_at timestamptz NOT NULL DEFAULT now();

-- A view has the columns its table had when it was made.
CREATE OR REPLACE VIEW chat_live_messages AS
SELECT * FROM chat_messages WHERE expired_at IS NULL AND (expires_at IS NULL OR expires_at > now());

-- The lookups are jobs of the media domain now (`media.text_link`), which finds what still waits by its row.
DELETE FROM graphile_worker._private_jobs j USING graphile_worker._private_tasks t
WHERE t.id = j.task_id AND t.identifier IN ('chat.link_preview', 'chat.links') AND j.locked_at IS NULL;
