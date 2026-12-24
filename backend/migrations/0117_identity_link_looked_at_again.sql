-- A profile link whose page could not be asked keeps its mark for about a day, and is looked at again soon.
ALTER TABLE profile_links ADD COLUMN failing_since timestamptz, ADD COLUMN look_again_at timestamptz;

COMMENT ON COLUMN profile_links.failing_since IS
    'Since when the page gave no answer (a failure that may pass); NULL: the last look at it had one.';
COMMENT ON COLUMN profile_links.look_again_at IS 'When a page that gave no answer is looked at again.';
