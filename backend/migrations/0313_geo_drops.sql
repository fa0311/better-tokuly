-- Drops: something left at a place for friends, which opens only there
-- (`crates/geo/src/drops.rs`). Where one lies is its row in `geo_wheres`
-- (subject SUBJECT_TYPE_DROP), like that of anything else on the map. Nothing
-- here says anything of who came near one: only who opened it.
CREATE TABLE geo_drops (
    id                uuid        PRIMARY KEY DEFAULT uuidv7(),
    user_id           uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    text              text        NOT NULL DEFAULT '',
    -- tokuly.common.v1.Image as proto JSON, copied from the uploads of the same order.
    pictures          jsonb       NOT NULL DEFAULT '[]',
    picture_asset_ids uuid[]      NOT NULL DEFAULT '{}',
    stamp_id          uuid,
    -- tokuly.geo.v1.DropAudience as its number; `circle_id` with 3, `people` with 4
    -- (without those whose account was erased since).
    audience          smallint    NOT NULL CHECK (audience BETWEEN 1 AND 4),
    circle_id         uuid,
    people            uuid[]      NOT NULL DEFAULT '{}',
    -- Openings so far, those of accounts erased since among them.
    opened_count      integer     NOT NULL DEFAULT 0,
    placed_at         timestamptz NOT NULL DEFAULT now(),
    ends_at           timestamptz NOT NULL,
    -- One that ended is shown to nobody and kept (for reports) until the
    -- evidence period is over, counted from here.
    ended_at          timestamptz,
    -- expired, owner, moderation, media_deleted
    end_reason        text        NOT NULL DEFAULT '',
    CHECK ((audience = 3) = (circle_id IS NOT NULL)),
    CHECK (audience = 4 OR cardinality(people) = 0),
    CHECK (jsonb_array_length(pictures) = cardinality(picture_asset_ids))
);
CREATE INDEX geo_drops_author ON geo_drops (user_id, placed_at DESC);
CREATE INDEX geo_drops_due ON geo_drops (ends_at) WHERE ended_at IS NULL;
CREATE INDEX geo_drops_ended ON geo_drops (ended_at) WHERE ended_at IS NOT NULL;
CREATE INDEX geo_drops_pictures ON geo_drops USING gin (picture_asset_ids);

CREATE TABLE geo_drop_openings (
    drop_id   uuid        NOT NULL REFERENCES geo_drops (id) ON DELETE CASCADE,
    user_id   uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- 1 for the first who opened it: the first two found it together.
    nth       integer     NOT NULL,
    opened_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (drop_id, user_id),
    UNIQUE (drop_id, nth)
);
CREATE INDEX geo_drop_openings_user ON geo_drop_openings (user_id);
