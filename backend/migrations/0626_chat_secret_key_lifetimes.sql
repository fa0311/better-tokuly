-- How long a secret talk's KeyPackages may be used, and whose key a device's was after the device is gone. Rules:
-- docs/domains/chat.md#secret-talk.

-- A KeyPackage names in its MLS leaf until when it may be used; the server cannot read that, so its device says it.
ALTER TABLE chat_mls_key_packages ADD COLUMN expires_at timestamptz;
-- Those from before were all made with the client library's default, 1314000 seconds, and handed in at once.
UPDATE chat_mls_key_packages SET expires_at = created_at + interval '1314000 seconds';
ALTER TABLE chat_mls_key_packages ALTER COLUMN expires_at SET NOT NULL;

-- The signature key of every device there is or was. A device goes with its session, but commits and groups go on
-- naming it for a while, and who reads those has to know that the leaf was that person's.
CREATE TABLE chat_mls_device_keys (
    device_id     uuid        PRIMARY KEY,
    user_id       uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- The public key the device signs its MLS leaf with, the same for its whole life.
    signature_key bytea       NOT NULL,
    created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX chat_mls_device_keys_user ON chat_mls_device_keys (user_id);

INSERT INTO chat_mls_device_keys (device_id, user_id, signature_key, created_at)
SELECT id, user_id, signature_key, created_at FROM chat_mls_devices;

ALTER TABLE chat_mls_devices
    ADD CONSTRAINT chat_mls_devices_key_fkey FOREIGN KEY (id) REFERENCES chat_mls_device_keys (device_id) ON DELETE CASCADE,
    DROP COLUMN signature_key;
