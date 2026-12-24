-- Which epoch of a secret talk's group each device's own state is at, as the device says. The commits before the
-- lowest of a talk are needed by nobody and are deleted. Rules: docs/domains/chat.md#secret-talk.
CREATE TABLE chat_mls_positions (
    conversation_id uuid   NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    device_id       uuid   NOT NULL REFERENCES chat_mls_devices (id) ON DELETE CASCADE,
    epoch           bigint NOT NULL,
    PRIMARY KEY (conversation_id, device_id)
);

CREATE INDEX chat_mls_positions_device ON chat_mls_positions (device_id);

-- Devices from before this table may be anywhere: they keep every commit until they have said where they are.
INSERT INTO chat_mls_positions (conversation_id, device_id, epoch)
SELECT g.conversation_id, d.id, 0
FROM chat_mls_groups g
JOIN chat_members m ON m.conversation_id = g.conversation_id
JOIN chat_mls_devices d ON d.user_id = m.user_id
WHERE g.epoch > 0;
