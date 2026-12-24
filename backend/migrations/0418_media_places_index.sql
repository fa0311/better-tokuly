-- no-transaction
-- Assets that were narrowed and are not at their new place, or have left files at an old one.
CREATE INDEX CONCURRENTLY IF NOT EXISTS media_assets_to_readdress ON media_assets (id)
    WHERE ((next_place IS NOT NULL AND held_at IS NULL AND withdrawn_at IS NULL) OR strays_at IS NOT NULL)
      AND purged_at IS NULL;
