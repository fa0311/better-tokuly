-- End-to-end encryption (Signal protocol) for direct conversations: the
-- public key material devices publish, and the opaque ciphertext envelope
-- encrypted messages carry instead of text.

-- One row per device of a user that published its Signal key bundle. Only
-- public keys are stored; private keys never leave the device.
CREATE TABLE chat_e2ee_devices (
    user_id            uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- The device's own id, chosen by the client.
    device_id          text        NOT NULL,
    -- 32-byte X25519 public key for key agreement (the identity key).
    identity_key       bytea       NOT NULL,
    -- 32-byte Ed25519 public key that signs the signed prekey.
    identity_sign_key  bytea       NOT NULL,
    registration_id    integer     NOT NULL,
    signed_prekey_id   integer     NOT NULL,
    -- 32-byte X25519 public key of the signed prekey.
    signed_prekey_key  bytea       NOT NULL,
    -- 64-byte Ed25519 signature of signed_prekey_key by identity_sign_key.
    signed_prekey_sig  bytea       NOT NULL,
    created_at         timestamptz NOT NULL DEFAULT now(),
    updated_at         timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, device_id),
    CHECK (octet_length(identity_key) = 32
        AND octet_length(identity_sign_key) = 32
        AND octet_length(signed_prekey_key) = 32
        AND octet_length(signed_prekey_sig) = 64)
);

CREATE TRIGGER chat_e2ee_devices_updated_at
    BEFORE UPDATE ON chat_e2ee_devices
    FOR EACH ROW
EXECUTE FUNCTION set_updated_at();

-- One-time prekeys of a device; each opens exactly one ratchet session.
-- `consumed_at` marks the one a GetKeyBundle handed out (consumed
-- atomically, so two fetches never get the same key).
CREATE TABLE chat_e2ee_one_time_prekeys (
    user_id     uuid        NOT NULL,
    device_id   text        NOT NULL,
    prekey_id   integer     NOT NULL,
    -- 32-byte X25519 public key.
    prekey_key  bytea       NOT NULL,
    consumed_at timestamptz,
    created_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, device_id, prekey_id),
    FOREIGN KEY (user_id, device_id)
        REFERENCES chat_e2ee_devices (user_id, device_id) ON DELETE CASCADE,
    CHECK (octet_length(prekey_key) = 32)
);

-- The next unconsumed prekey of a device, for the atomic consume.
CREATE INDEX chat_e2ee_prekeys_unconsumed
    ON chat_e2ee_one_time_prekeys (user_id, device_id, prekey_id)
    WHERE consumed_at IS NULL;

-- Direct conversations whose members chose end-to-end encryption. Once on
-- it stays on; `SendMessage` then requires the opaque envelope.
ALTER TABLE chat_conversations
    ADD COLUMN e2ee_enabled boolean NOT NULL DEFAULT false;

-- The envelope of an encrypted message (tokuly.chat.v1.E2eeEnvelope as
-- proto JSON: version, sender_device_id, ciphertexts of opaque bytes in
-- base64). `text` stays empty, so nothing server-side (search, link
-- previews, the assistant, notifications' wording) ever sees plaintext.
ALTER TABLE chat_messages
    ADD COLUMN e2ee jsonb;
