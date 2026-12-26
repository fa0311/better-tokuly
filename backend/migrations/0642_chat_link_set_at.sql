-- When the link of a message was written: what waits for its lookup is counted from then, not from when the message was
-- sent, or the new link of an old message would be given up on at once (`tokuly_media::text_links`).
ALTER TABLE chat_messages ADD COLUMN link_set_at timestamptz NOT NULL DEFAULT now();

-- A view has the columns its table had when it was made.
CREATE OR REPLACE VIEW chat_live_messages AS
SELECT * FROM chat_messages WHERE expired_at IS NULL AND (expires_at IS NULL OR expires_at > now());

-- The lookups are jobs of the media domain now (`media.text_link`). Those that wait go on as such, each at its time: a
-- later look at a site that could not be asked is known by its job alone, since the message has its plain card by then.
INSERT INTO graphile_worker._private_tasks (identifier) VALUES ('media.text_link') ON CONFLICT DO NOTHING;
UPDATE graphile_worker._private_jobs j SET
    task_id = new.id,
    key = 'media.text_link:chat_messages:' || substr(j.key, length('chat.link_preview:') + 1),
    payload = (j.payload::jsonb - 'message_id' || jsonb_build_object('table', 'chat_messages', 'id', j.payload->'message_id'))::json
FROM graphile_worker._private_tasks old, graphile_worker._private_tasks new
WHERE j.task_id = old.id AND old.identifier = 'chat.link_preview' AND new.identifier = 'media.text_link' AND j.locked_at IS NULL;

-- The timer that queued lost ones again is the media domain's too.
DELETE FROM graphile_worker._private_jobs j USING graphile_worker._private_tasks t
WHERE t.id = j.task_id AND t.identifier = 'chat.links' AND j.locked_at IS NULL;
