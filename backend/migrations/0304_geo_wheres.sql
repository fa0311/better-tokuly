-- Where things happened: the one store of positions and places that things
-- of every domain carry (tokuly.common.v1.Where). The other domains keep
-- only the ID; who may see a row is decided when it is read
-- (`crates/geo/src/wheres.rs`).
CREATE TABLE geo_wheres (
    id               uuid PRIMARY KEY          DEFAULT uuidv7(),
    owner_id         uuid             NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- WhereSource: 1 the owner's own position, 2 a place they named.
    source           smallint         NOT NULL CHECK (source IN (1, 2)),
    -- What it belongs to (SubjectType number and ID), when that is one thing
    -- of the owner's. Several activity entries may be about one subject, each
    -- with its own row.
    subject_type     integer,
    subject_id       uuid,
    -- Of a route, where it began.
    lat              double precision NOT NULL CHECK (lat BETWEEN -90 AND 90),
    lng              double precision NOT NULL CHECK (lng BETWEEN -180 AND 180),
    -- `place_name` keeps the name as it was told.
    place_id         uuid REFERENCES geo_places (id) ON DELETE SET NULL,
    place_name       text             NOT NULL DEFAULT '',
    -- For the owner's position: the friends who saw their precise location
    -- when it was recorded (visibility::Audience, as on geo_visits), of a
    -- route all along it. Nobody else is shown it later either, nor who
    -- became a friend since.
    audience         smallint         NOT NULL DEFAULT 0 CHECK (audience BETWEEN 0 AND 2),
    audience_ids     uuid[]           NOT NULL DEFAULT '{}',
    -- The trip it happened on; the link goes with the trip.
    trip_id          uuid REFERENCES geo_trips (id) ON DELETE SET NULL,
    -- The recap of `trip_id`: deleted with the trip (Geo::forget_recaps).
    recap            boolean          NOT NULL DEFAULT false,
    -- Lasts until its domain says it is over (a live stream).
    ongoing          boolean          NOT NULL DEFAULT false,
    -- The simplified way as [[lat, lng], ...], its time span and its extent.
    route            jsonb,
    route_started_at timestamptz,
    route_ended_at   timestamptz,
    south            double precision NOT NULL,
    west             double precision NOT NULL,
    north            double precision NOT NULL,
    east             double precision NOT NULL,
    at               timestamptz      NOT NULL DEFAULT now(),
    CHECK ((subject_type IS NULL) = (subject_id IS NULL)),
    CHECK ((route IS NULL) = (route_started_at IS NULL) AND (route IS NULL) = (route_ended_at IS NULL))
);

-- What some people did lately, newest first: the map's read. (The viewport
-- narrows down a few people's few days; it needs no index of its own.)
CREATE INDEX geo_wheres_owner_time ON geo_wheres (owner_id, at DESC, id DESC);
CREATE INDEX geo_wheres_subject ON geo_wheres (subject_id) WHERE subject_id IS NOT NULL;
CREATE INDEX geo_wheres_trip ON geo_wheres (trip_id) WHERE trip_id IS NOT NULL;
CREATE INDEX geo_wheres_place ON geo_wheres (place_id) WHERE place_id IS NOT NULL;

-- The way of a trip while it runs, for its recap: deleted when it ends.
CREATE TABLE geo_trip_points (
    trip_id uuid             NOT NULL REFERENCES geo_trips (id) ON DELETE CASCADE,
    at      timestamptz      NOT NULL,
    lat     double precision NOT NULL,
    lng     double precision NOT NULL,
    -- Who saw the traveller precisely at this point (visibility::Audience).
    -- The way is later shown to those who saw them at all of its points.
    audience     smallint     NOT NULL CHECK (audience BETWEEN 0 AND 2),
    audience_ids uuid[]       NOT NULL,
    PRIMARY KEY (trip_id, at)
);
