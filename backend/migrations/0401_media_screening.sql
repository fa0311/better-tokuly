-- Screening of uploads (crates/media/src/screening): every stored picture and
-- sampled video frame is compared with the operator's list of known-bad hashes
-- and scored by a classifier before a person has to report it.
--
-- Objects of a held asset are moved from the media bucket to the private one,
-- under `held/` and their former key, and back when it is released.

ALTER TABLE media_assets
    -- When the recipe stored its results. A PROCESSING asset that has them
    -- waits for its screening, or for a moderator, and no longer for a worker.
    ADD COLUMN processed_at        timestamptz,
    -- Waiting to be screened since; NULL once screened, and for what is not.
    ADD COLUMN screening_since     timestamptz,
    -- When its screening was last queued (the janitor queues it again).
    ADD COLUMN screening_queued_at timestamptz,
    -- Times reading its pictures was begun and did not end: a file that brings
    -- the process down is given up on, not tried for ever.
    ADD COLUMN screening_attempts  int NOT NULL DEFAULT 0,
    -- Withheld from everyone but the owner and moderators since.
    ADD COLUMN held_at             timestamptz,
    -- Where the objects are: true once they are under `held/`.
    ADD COLUMN objects_held        boolean NOT NULL DEFAULT false;

CREATE INDEX media_assets_screening ON media_assets (screening_since) WHERE screening_since IS NOT NULL AND deleted_at IS NULL;
CREATE INDEX media_assets_misplaced ON media_assets (id) WHERE objects_held <> (held_at IS NOT NULL) AND purged_at IS NULL;

-- Who a holder shows the asset to (tokuly_media::assets::Shown), which decides
-- whether a classifier hit is a case. NULL on holds from before screening.
ALTER TABLE media_asset_holders
    -- To people who did not choose to see this person's content.
    ADD COLUMN open    boolean,
    -- Without saying who uploaded it (an anonymous channel or question).
    ADD COLUMN unnamed boolean NOT NULL DEFAULT false;

-- What screening found, one row per screened asset.
CREATE TABLE media_screenings (
    asset_id       uuid PRIMARY KEY REFERENCES media_assets (id) ON DELETE CASCADE,
    screened_at    timestamptz NOT NULL DEFAULT now(),
    -- The classifier's name and version; '' when a hash matched and nothing was classified.
    model          text        NOT NULL DEFAULT '',
    -- 0 to 1 per category; NULL when nothing was classified.
    sexual         real,
    violence       real,
    -- PDQ hashes (32 bytes each) of the picture or the sampled frames.
    hashes         bytea[]     NOT NULL DEFAULT '{}',
    matched        boolean     NOT NULL DEFAULT false,
    -- What the scores ask for: 0 nothing, 1 a case, 2 a case and a hold.
    verdict        smallint    NOT NULL DEFAULT 0 CHECK (verdict BETWEEN 0 AND 2),
    -- When screening asked for a case. From then on only its decision changes the hold.
    case_opened_at timestamptz,
    decided_at     timestamptz
);

-- The operator's list of known-bad hashes, replaced as a whole
-- (`tokuly screening load`). No API reads it.
CREATE TABLE media_known_hashes (
    hash bytea PRIMARY KEY CHECK (octet_length(hash) = 32)
);

CREATE TABLE media_known_hash_list (
    only_row  boolean PRIMARY KEY DEFAULT true CHECK (only_row),
    loaded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
    hashes    bigint      NOT NULL
);

-- What each holder from before shows its asset to, where that never varies.
-- Notes, videos, shorts, streams, clips, questions and community
-- posts have an audience of their own, which their domain's migration tells.
UPDATE media_asset_holders SET open = false
WHERE holder LIKE ANY (ARRAY[
    'chat:%', 'moments:%', 'notes:story:%', 'notes:draft:%', 'geo:day-memo:%', 'geo.import:%', 'emoji:import:%',
    'video:retired:%', 'admin:case:%', 'ask:response:%'
]);
UPDATE media_asset_holders SET open = true
WHERE holder LIKE ANY (ARRAY[
    'identity:%', 'engagement:comment:%', 'notes:channel:%', 'video:channel-%', 'community:icon:%', 'community:banner:%',
    'community:event:%', 'stamp:%', 'dev:%'
]) OR (holder LIKE 'emoji:%' AND holder NOT LIKE 'emoji:import:%');

-- Places are numbered before this file, so theirs cannot follow it. (Tests
-- build the media domain without them.)
DO $$
BEGIN
    IF to_regclass('geo_places') IS NOT NULL THEN
        UPDATE media_asset_holders h SET open = p.visibility NOT IN (4, 5, 7, 8)
        FROM geo_places p WHERE h.open IS NULL AND h.holder = 'geo:place:' || p.id;
    END IF;
END
$$;
