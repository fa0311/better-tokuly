-- Secret talks of groups (#1251). Rules: docs/domains/chat.md#secret-talk.

ALTER TABLE chat_conversations DROP CONSTRAINT chat_conversations_kind_check;
ALTER TABLE chat_conversations
    -- tokuly.chat.v1.ConversationKind: 5 = a secret talk of a group.
    ADD CONSTRAINT chat_conversations_kind_check CHECK (
        (kind IN (1, 3) AND user_lo IS NOT NULL AND user_hi IS NOT NULL AND user_lo < user_hi)
        OR (kind IN (2, 4, 5) AND user_lo IS NULL AND user_hi IS NULL)
    ) NOT VALID;
ALTER TABLE chat_conversations VALIDATE CONSTRAINT chat_conversations_kind_check;

-- What a commit does to the group stood in front of its bytes, in an envelope only the clients read. The server goes by
-- it from now on: nothing is sent while the group holds a device that is gone.
ALTER TABLE chat_mls_commits
    -- The devices the group has after the commit.
    ADD COLUMN device_ids uuid[],
    -- The group started over: there is no MLS commit, the others join by the welcome.
    ADD COLUMN restart    boolean NOT NULL DEFAULT false;

-- The envelope: version (1), kind (1 = started over), who made it (16 bytes), how many devices (1 byte), the devices
-- (16 bytes each), the commit.
UPDATE chat_mls_commits SET
    restart = get_byte(data, 1) = 1,
    device_ids = ARRAY(SELECT encode(substring(data FROM 20 + 16 * i FOR 16), 'hex')::uuid
                       FROM generate_series(0, get_byte(data, 18) - 1) AS i ORDER BY i),
    data = substring(data FROM 20 + 16 * get_byte(data, 18))
WHERE octet_length(data) >= 19 AND get_byte(data, 0) = 1 AND octet_length(data) >= 19 + 16 * get_byte(data, 18);
-- Not one of our clients made it, so none could read it: who comes across it starts the group over, as before.
UPDATE chat_mls_commits SET restart = true, device_ids = '{}', data = '' WHERE device_ids IS NULL;
ALTER TABLE chat_mls_commits ALTER COLUMN device_ids SET NOT NULL;

-- Whose device a commit names is known for as long as the commit is kept.
CREATE INDEX chat_mls_commits_devices ON chat_mls_commits USING gin (device_ids);

-- One welcome is for every device a commit adds, and holds the whole group: it is kept once.
CREATE TABLE chat_mls_welcome_messages (
    conversation_id uuid   NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    -- The epoch it joins the group at.
    epoch           bigint NOT NULL,
    data            bytea  NOT NULL,
    PRIMARY KEY (conversation_id, epoch)
);
INSERT INTO chat_mls_welcome_messages (conversation_id, epoch, data)
SELECT DISTINCT ON (conversation_id, epoch) conversation_id, epoch, data FROM chat_mls_welcomes
ORDER BY conversation_id, epoch;
DROP INDEX chat_mls_welcomes_conversation;
ALTER TABLE chat_mls_welcomes
    DROP COLUMN data,
    ADD CONSTRAINT chat_mls_welcomes_message_fkey FOREIGN KEY (conversation_id, epoch)
        REFERENCES chat_mls_welcome_messages (conversation_id, epoch) ON DELETE CASCADE;
CREATE INDEX chat_mls_welcomes_message ON chat_mls_welcomes (conversation_id, epoch);
