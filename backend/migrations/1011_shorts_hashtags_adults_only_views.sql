-- How many of the views of a hashtag (`view_count`) are of its shorts for adults only: with it, a page of the
-- hashtag tells whoever may not see those the views of the others without reading every short that carries it.
ALTER TABLE short_hashtags ADD COLUMN adults_only_view_count bigint NOT NULL DEFAULT 0;
