-- Which of two copies of an account's `UserSummary` is newer (`UserSummary.version`): one more with each change of
-- anything the summary shows. It starts anywhere, so that it tells nobody whether the account was ever changed, and
-- never at 0, which says that a summary has no version.
ALTER TABLE users
    ADD COLUMN version          bigint NOT NULL DEFAULT 1 + floor(random() * 1073741824)::bigint,
    -- How often `verified` changed: a channel shows the mark of its owner, so its version is raised by this one too.
    -- `version` itself would not do: a channel does not say whose it is, and both rising together would.
    ADD COLUMN verified_changes bigint NOT NULL DEFAULT 0;

CREATE FUNCTION raise_user_version() RETURNS trigger
    LANGUAGE plpgsql AS
$$
BEGIN
    NEW.version := OLD.version + 1;
    IF NEW.verified <> OLD.verified THEN
        NEW.verified_changes := OLD.verified_changes + 1;
    END IF;
    RETURN NEW;
END
$$;

-- Here and not in the statements that change an account: none of them can forget it. The columns are those
-- `SummaryRow` (crates/identity/src/users.rs) reads; a handle that changes only its case is another one to read.
CREATE TRIGGER users_version
    BEFORE UPDATE OF handle, display_name, avatar, avatar_video_url, verified, bot, deleted_at ON users
    FOR EACH ROW
    WHEN ((OLD.handle::text, OLD.display_name, OLD.avatar, OLD.avatar_video_url, OLD.verified, OLD.bot,
           OLD.deleted_at IS NULL)
        IS DISTINCT FROM
          (NEW.handle::text, NEW.display_name, NEW.avatar, NEW.avatar_video_url, NEW.verified, NEW.bot,
           NEW.deleted_at IS NULL))
EXECUTE FUNCTION raise_user_version();
