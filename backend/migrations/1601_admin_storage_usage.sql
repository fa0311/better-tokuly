-- What the object store holds, by kind of key, measured by the worker and
-- kept once per day (UTC): the dashboard's storage numbers and their growth
-- per day. Rows older than a quarter are removed by the same worker.
CREATE TABLE admin_storage_usage (
    day         date        NOT NULL,
    -- 'media' (the public bucket) | 'private'
    bucket      text        NOT NULL,
    -- The first segment of the keys: 'originals', 'video', 'img', ...
    kind        text        NOT NULL,
    bytes       bigint      NOT NULL,
    objects     bigint      NOT NULL,
    measured_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (day, bucket, kind)
);
