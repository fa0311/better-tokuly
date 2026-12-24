-- The uploads of messages that disappear, sent before a hold said until when it shows them (0408): media then keeps
-- them out of the public bucket and serves them until that moment (crates/media/src/timed.rs). Its sweep moves what this
-- concerns. A process from before this version may add a few more while it still runs; those go with the job, as before.
--
-- The uploads first and in ID order, like everything that changes a hold.
DO
$$
BEGIN
    PERFORM a.id FROM media_assets a
    WHERE a.id IN (SELECT m.asset_id FROM chat_message_assets m JOIN chat_messages x ON x.id = m.message_id
                   WHERE x.expires_at IS NOT NULL AND x.expired_at IS NULL)
    ORDER BY a.id FOR UPDATE;
END
$$;
UPDATE media_asset_holders h SET ends_at = x.expires_at
FROM chat_messages x
WHERE x.expires_at IS NOT NULL AND x.expired_at IS NULL AND h.holder = 'chat:message:' || x.id AND NOT h.keeps
  AND h.ends_at IS NULL;
