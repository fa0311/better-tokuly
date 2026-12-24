-- A mini app for adults only. Its developer says so in the manifest, which is
-- reviewed; staff can say so of any, whatever the manifest says.
ALTER TABLE dev_mini_apps
    ADD COLUMN adults_only        boolean NOT NULL DEFAULT false,
    ADD COLUMN live_adults_only   boolean NOT NULL DEFAULT false,
    ADD COLUMN marked_adults_only boolean NOT NULL DEFAULT false;
