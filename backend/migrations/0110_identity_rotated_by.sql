-- Which client a rotation answered. The refresh token before it is taken again for a short while
-- (an answer that got lost, two tabs at once), but only from that client.
ALTER TABLE sessions ADD COLUMN rotated_by text;

COMMENT ON COLUMN sessions.rotated_by IS
    'The client whose request made the last rotation (web or app, and its user agent); NULL: rotated before this was kept, or never.';
