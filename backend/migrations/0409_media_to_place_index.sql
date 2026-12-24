-- no-transaction
-- Assets whose objects are not where they belong, now that a timed asset (0408) is put away like a withdrawn one.
-- Takes the place of `media_assets_to_move`, which 0410 drops.
CREATE INDEX CONCURRENTLY IF NOT EXISTS media_assets_to_place ON media_assets (id)
    WHERE objects_held <> (held_at IS NOT NULL OR withdrawn_at IS NOT NULL OR timed) AND purged_at IS NULL;
