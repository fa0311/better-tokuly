-- The uploads of content that was taken down, while its owner can appeal
-- (crates/media/src/takedown.rs): withheld instead of deleted.
ALTER TABLE media_assets
    -- The takedown (moderation_actions.id) that withholds it; such an asset is
    -- held (held_at) and only the end of the takedown gives it back or deletes it.
    ADD COLUMN taken_down_by uuid,
    -- It was held before that already, until a moderator decides its case.
    ADD COLUMN held_before_takedown boolean NOT NULL DEFAULT false;

-- Who used an asset when what showed it was taken down: an entry comes back
-- with the content.
CREATE TABLE media_takedown_holders (
    action_id uuid    NOT NULL,
    asset_id  uuid    NOT NULL REFERENCES media_assets (id) ON DELETE CASCADE,
    holder    text    NOT NULL,
    open      boolean,
    unnamed   boolean NOT NULL,
    ends_at   timestamptz,
    PRIMARY KEY (action_id, asset_id, holder)
);

CREATE INDEX media_takedown_holders_asset ON media_takedown_holders (asset_id);
