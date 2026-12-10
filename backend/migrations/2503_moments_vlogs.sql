-- 2-second vlogs: any number per person, stacked by the hour they were
-- posted in (by the owner's clock). The owner keeps them day by day;
-- everyone else sees one for 24 hours.
CREATE TABLE moment_vlogs (
    id             uuid        PRIMARY KEY DEFAULT uuidv7(),
    user_id        uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    asset_id       uuid        NOT NULL,
    -- tokuly.media.v1.VideoInfo as proto JSON, copied from the media asset.
    video          jsonb       NOT NULL,
    caption        text        NOT NULL DEFAULT '',
    lat            double precision,
    lng            double precision,
    -- tokuly.moments.v1.VlogAudience as its number; `circle_id` with 3.
    audience       smallint    NOT NULL,
    circle_id      uuid,
    -- The owner's date and hour (0-23) when it was posted.
    date           date        NOT NULL,
    hour           smallint    NOT NULL,
    posted_at      timestamptz NOT NULL DEFAULT now(),
    -- A deleted vlog is kept (for reports) until the evidence period is
    -- over, counted from here.
    deleted_at     timestamptz,
    delete_reason  text,
    attrs          jsonb       NOT NULL DEFAULT '{}',
    CHECK ((lat IS NULL) = (lng IS NULL)),
    CHECK ((audience = 3) = (circle_id IS NOT NULL)),
    CHECK (hour BETWEEN 0 AND 23)
);
-- One vlog per upload: two posts of the same upload at once make one.
CREATE UNIQUE INDEX moment_vlogs_asset ON moment_vlogs (asset_id);
CREATE INDEX moment_vlogs_recent ON moment_vlogs (posted_at DESC, id DESC) WHERE deleted_at IS NULL;
CREATE INDEX moment_vlogs_day ON moment_vlogs (user_id, date, posted_at) WHERE deleted_at IS NULL;
CREATE INDEX moment_vlogs_deleted ON moment_vlogs (deleted_at) WHERE deleted_at IS NOT NULL;

-- Who a vlog was shown to (other than its owner): they can still report it
-- after it is gone or its 24 hours are over.
CREATE TABLE moment_vlog_deliveries (
    vlog_id     uuid        NOT NULL REFERENCES moment_vlogs (id) ON DELETE CASCADE,
    user_id     uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    created_at  timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (vlog_id, user_id)
);
CREATE INDEX moment_vlog_deliveries_user ON moment_vlog_deliveries (user_id);
