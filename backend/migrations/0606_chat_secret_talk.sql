-- Secret talk (シークレットトーク): end-to-end encrypted conversations of two
-- friends on MLS (RFC 9420). The server is the MLS delivery and
-- authentication service only: it keeps each device's public signature key
-- and KeyPackages, orders the handshake messages of every group, and stores
-- ciphertext it cannot read. Rules: docs/domains/chat.md#secret-talk.

-- A secret talk is a conversation of its own kind (3), between the same pair
-- columns as a direct conversation.
ALTER TABLE chat_conversations DROP CONSTRAINT IF EXISTS chat_conversations_check;
ALTER TABLE chat_conversations ADD CONSTRAINT chat_conversations_kind_check CHECK (
    (kind IN (1, 3) AND user_lo IS NOT NULL AND user_hi IS NOT NULL AND user_lo < user_hi)
    OR (kind = 2 AND user_lo IS NULL AND user_hi IS NULL)
) NOT VALID;
ALTER TABLE chat_conversations VALIDATE CONSTRAINT chat_conversations_kind_check;

-- MESSAGE_KIND_ENCRYPTED (9): an MLS PrivateMessage of the group at
-- `mls_epoch`, from the device `mls_device_id`. `mls_control` marks content
-- that changes another message (a reaction, an edit): it moves no unread
-- counter and notifies nobody.
ALTER TABLE chat_messages
    ADD COLUMN mls_epoch      bigint,
    ADD COLUMN mls_device_id  uuid,
    ADD COLUMN mls_ciphertext bytea,
    ADD COLUMN mls_control    boolean NOT NULL DEFAULT false;

-- A device is one signed-in install of an account: one per session, gone
-- with the session (sign-out, revocation, expiry).
CREATE TABLE chat_mls_devices (
    id            uuid PRIMARY KEY     DEFAULT uuidv7(),
    user_id       uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    session_id    uuid        NOT NULL UNIQUE REFERENCES sessions (id) ON DELETE CASCADE,
    -- The public key the device signs its MLS leaf with; other members'
    -- clients accept a leaf only when it carries this key.
    signature_key bytea       NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX chat_mls_devices_user ON chat_mls_devices (user_id, created_at);

-- KeyPackages a device published for being added to groups. The last one of
-- a device is handed out without being used up (a last-resort package), so
-- nobody can leave a device without any.
CREATE TABLE chat_mls_key_packages (
    id         uuid PRIMARY KEY     DEFAULT uuidv7(),
    device_id  uuid        NOT NULL REFERENCES chat_mls_devices (id) ON DELETE CASCADE,
    data       bytea       NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX chat_mls_key_packages_device ON chat_mls_key_packages (device_id, id);

-- The MLS group of a secret talk: its current epoch. A commit is accepted
-- only from the current epoch, which is what orders the handshakes.
CREATE TABLE chat_mls_groups (
    conversation_id uuid PRIMARY KEY REFERENCES chat_conversations (id) ON DELETE CASCADE,
    epoch           bigint      NOT NULL DEFAULT 0,
    updated_at      timestamptz NOT NULL DEFAULT now()
);

-- Accepted commits, in order: the one made in `epoch` moves the group to
-- `epoch + 1`. Devices that were offline catch up from here.
CREATE TABLE chat_mls_commits (
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    epoch           bigint      NOT NULL,
    device_id       uuid,
    data            bytea       NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (conversation_id, epoch)
);

-- Welcomes waiting for the device they add; a later one replaces an earlier.
CREATE TABLE chat_mls_welcomes (
    device_id       uuid        NOT NULL REFERENCES chat_mls_devices (id) ON DELETE CASCADE,
    conversation_id uuid        NOT NULL REFERENCES chat_conversations (id) ON DELETE CASCADE,
    -- The epoch the welcome joins the group at.
    epoch           bigint      NOT NULL,
    -- The KeyPackage of the device it was made for.
    key_package_id  uuid        NOT NULL,
    data            bytea       NOT NULL,
    created_at      timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (device_id, conversation_id)
);

CREATE INDEX chat_mls_welcomes_conversation ON chat_mls_welcomes (conversation_id);
