-- A member's own unread mark on a conversation, part of their read state: whatever moves the read cursor
-- takes it back. `state_version` orders the copies of a member's state that answers and events carry:
-- it grows with every change of what the member is shown of it, whoever writes the row.
ALTER TABLE chat_members
    ADD COLUMN marked_unread boolean NOT NULL DEFAULT false,
    ADD COLUMN state_version bigint  NOT NULL DEFAULT 0;

-- From the clock (microseconds), so that somebody who leaves a group and comes back starts above what
-- their devices still hold.
ALTER TABLE chat_members
    ALTER COLUMN state_version SET DEFAULT (extract(epoch FROM clock_timestamp()) * 1000000)::bigint;

CREATE FUNCTION chat_members_next_version() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    NEW.state_version = GREATEST(OLD.state_version + 1, (extract(epoch FROM clock_timestamp()) * 1000000)::bigint);
    RETURN NEW;
END
$$;

-- What the member does not see change (an AI left their messages out, see `ai_left_out_at`) must not show here.
CREATE TRIGGER chat_members_state_version
    BEFORE UPDATE ON chat_members
    FOR EACH ROW
    WHEN ((OLD.role, OLD.request_state, OLD.read_seq, OLD.unread_count, OLD.unread_mention_count, OLD.marked_unread,
           OLD.history_from_seq, OLD.pinned_at, OLD.muted, OLD.muted_until, OLD.archived_at, OLD.hidden_at)
        IS DISTINCT FROM
          (NEW.role, NEW.request_state, NEW.read_seq, NEW.unread_count, NEW.unread_mention_count, NEW.marked_unread,
           NEW.history_from_seq, NEW.pinned_at, NEW.muted, NEW.muted_until, NEW.archived_at, NEW.hidden_at))
EXECUTE FUNCTION chat_members_next_version();
