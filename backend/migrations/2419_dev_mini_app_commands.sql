-- The commands of a mini app (`/name` typed in a chat opens it): part of the manifest, so they are reviewed with it.
-- Each is a `MiniAppCommand` as proto JSON. No mini app has one yet.
ALTER TABLE dev_mini_apps
    ADD COLUMN commands      jsonb NOT NULL DEFAULT '[]',
    ADD COLUMN live_commands jsonb NOT NULL DEFAULT '[]';
