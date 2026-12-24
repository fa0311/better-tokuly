-- The filter and drawing an uploaded video is made with (`VideoLook`, crates/media/src/process/look.rs), read each time
-- something is made from the upload. In a table of its own: a drawing has thousands of points, and every list of
-- uploads reads the rows of `media_assets`.
CREATE TABLE media_looks (
    asset_id uuid  PRIMARY KEY REFERENCES media_assets (id) ON DELETE CASCADE,
    look     jsonb NOT NULL
);
