-- Pictures and videos of other servers (crates/media/src/remote) are assets like
-- uploads, so that they are screened, withheld and removed the same way. They
-- are nobody's here: no account owns them.
ALTER TABLE media_assets ALTER COLUMN owner_id DROP NOT NULL;
-- 29: ASSET_PURPOSE_REMOTE. Not checked against what is there, which all has an owner.
ALTER TABLE media_assets ADD CONSTRAINT media_assets_owned CHECK (owner_id IS NOT NULL OR purpose = 29) NOT VALID;

-- Which asset stands for an address on another server.
CREATE TABLE media_remote_files (
    -- `<kind>/<hex SHA-256 of url>`
    key         text PRIMARY KEY,
    asset_id    uuid        NOT NULL UNIQUE REFERENCES media_assets (id) ON DELETE CASCADE,
    -- 'image', 'icon' or 'video'
    kind        text        NOT NULL,
    url         text        NOT NULL,
    -- The length of the video that was looked at: another one is another video.
    total_bytes bigint,
    -- Whether the file of the video is in the private bucket, for the moderators.
    file_kept   boolean     NOT NULL DEFAULT false,
    taken_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX media_remote_files_taken_at ON media_remote_files (taken_at);
CREATE INDEX media_remote_files_kept ON media_remote_files (asset_id) WHERE file_kept;
