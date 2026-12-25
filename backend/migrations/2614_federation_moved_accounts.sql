-- Since when an account elsewhere is known to say that it moved (`movedTo` in its actor document, FEP-7628), NULL
-- if it does not: it is inactive and sent nothing new, only what becomes of the notes it was sent before. An account
-- known from before counts as not moved until its document is read again (`federation.reread_followers`, those
-- longest unread first).
ALTER TABLE federation_remote_actors ADD COLUMN moved_at timestamptz;
-- When its document was last asked for because it follows someone here, whatever came of it.
ALTER TABLE federation_remote_actors ADD COLUMN reread_at timestamptz;

-- The followers elsewhere: who is sent new posts, counted and listed. The follow of an account that moved stays in the
-- table, because its own server still has it: it is a follower again if it stops saying that it moved.
CREATE VIEW federation_current_followers AS
SELECT f.id, f.user_id, f.actor_uri, f.created_at
FROM federation_followers f JOIN federation_remote_actors a ON a.uri = f.actor_uri
WHERE a.moved_at IS NULL;
