-- no-transaction
-- Assets whose objects are not where they belong, now that a withdrawn asset (0404) is put away like a held one.
-- Takes the place of `media_assets_misplaced`, which 0407 drops.
CREATE INDEX CONCURRENTLY IF NOT EXISTS media_assets_to_move ON media_assets (id)
    WHERE objects_held <> (held_at IS NOT NULL OR withdrawn_at IS NOT NULL) AND purged_at IS NULL;
