-- Whether a lookup failed for a reason that may pass (no answer in time, a server in trouble): its
-- result is remembered for a minute, not for as long as one that says something about the page.
ALTER TABLE link_previews ADD COLUMN passing boolean NOT NULL DEFAULT false;
