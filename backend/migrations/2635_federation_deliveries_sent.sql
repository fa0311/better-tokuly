ALTER TABLE federation_deliveries
    ADD COLUMN sent_at timestamptz,
    ADD COLUMN once_more boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN federation_deliveries.sent_at IS 'When it last went out and may have been taken: answered with 2xx, with an error of the server, or not at all. NULL: never, or before this was kept.';
COMMENT ON COLUMN federation_deliveries.once_more IS 'A Delete of a note that was taken while the server may not have been done with the note: it goes a second time.';

-- Asked for the last few minutes only.
UPDATE federation_deliveries SET sent_at = completed_at
WHERE status = 'delivered' AND completed_at > now() - interval '1 hour';
