-- How many videos are on the page of a channel, and how many of those are for adults only: the header shows them on
-- every request. Kept by 0814.
ALTER TABLE channels
    ADD COLUMN video_count             bigint NOT NULL DEFAULT 0,
    ADD COLUMN adults_only_video_count bigint NOT NULL DEFAULT 0;
