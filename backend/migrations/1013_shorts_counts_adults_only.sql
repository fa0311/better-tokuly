-- How many of the public shorts set to a sound, and of the public remixes of a short, are for adults only: with
-- them the count somebody sees who may not see those is read from the row, without every short behind it.
ALTER TABLE short_sounds ADD COLUMN adults_only_count bigint NOT NULL DEFAULT 0;
ALTER TABLE shorts ADD COLUMN adults_only_remix_count bigint NOT NULL DEFAULT 0;
