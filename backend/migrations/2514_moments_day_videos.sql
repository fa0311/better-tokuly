-- A day's vlogs as one video, made when its owner asks (crates/moments/src/day_video.rs). The file is
-- `vlog-days/<id>.mp4` in the private bucket and goes with its row a day after it was asked for.
CREATE TABLE moment_day_videos (
    id         uuid        PRIMARY KEY DEFAULT uuidv7(),
    user_id    uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    date       date        NOT NULL,
    -- The vlogs it is made of, in order: a day that has others since is made again.
    vlog_ids   uuid[]      NOT NULL,
    -- tokuly.moments.v1.VlogDayVideoStatus as its number.
    status     smallint    NOT NULL DEFAULT 1,
    size_bytes bigint      NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX moment_day_videos_latest ON moment_day_videos (user_id, date, created_at DESC);
CREATE INDEX moment_day_videos_age ON moment_day_videos (created_at);
