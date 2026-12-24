-- Disappearing messages (`tokuly_chat`'s `disappearing.rs`). A conversation has a time, or none (0), and every
-- message sent while it has one carries when it goes. A later change of the conversation's time touches no message.
ALTER TABLE chat_conversations
    ADD COLUMN disappear_after_seconds integer NOT NULL DEFAULT 0 CHECK (disappear_after_seconds >= 0),
    -- Who turned it on: whoever joins later is somebody they could have turned it on with, or it goes off.
    ADD COLUMN disappear_set_by        uuid REFERENCES users (id) ON DELETE SET NULL;

-- `expires_at`: from then on nobody reads the message. `expired_at`: the job has taken it out of the counters, the
-- notifications and what hangs on it; the row stays a few minutes more, for a report that is being written.
ALTER TABLE chat_messages
    ADD COLUMN expires_at timestamptz,
    ADD COLUMN expired_at timestamptz;

-- The messages that are there to be read. Every query that shows, counts or passes on messages reads this, never
-- the table (a test in `disappearing.rs` lists the exceptions). It has the columns of today: one added to the table
-- later is added here too (`CREATE OR REPLACE VIEW`). `expired_at`: what was taken away does not come back when the
-- clock is set back.
CREATE VIEW chat_live_messages AS
SELECT * FROM chat_messages WHERE expired_at IS NULL AND (expires_at IS NULL OR expires_at > now());

-- A member's unread count (`stored`, of all messages or of those that mention them) without the messages whose time
-- is over and which the job has not taken out of it yet. The job stores what this says.
CREATE FUNCTION chat_unread_now(conversation uuid, member uuid, floor_seq bigint, stored integer, mentioning boolean)
    RETURNS integer LANGUAGE sql STABLE AS
$$
SELECT CASE
    WHEN stored = 0 OR NOT EXISTS (
        SELECT 1 FROM chat_messages x
        WHERE x.expires_at <= now() AND x.expired_at IS NULL AND x.conversation_id = conversation AND x.seq > floor_seq
    ) THEN stored
    ELSE LEAST(stored, (
        SELECT count(*)::integer FROM chat_live_messages x
        WHERE x.conversation_id = conversation AND x.seq > floor_seq
          AND x.sender_id IS NOT NULL AND x.sender_id <> member
          AND x.kind <> 6 AND x.deleted_at IS NULL AND NOT x.mls_control
          AND (NOT mentioning OR x.mention_all
               OR x.mentions @> jsonb_build_array(jsonb_build_object('user_id', member::text)))
    ))
END
$$;
