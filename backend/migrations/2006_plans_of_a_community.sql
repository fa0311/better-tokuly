-- A plan's circle is friends its host names, or a community (docs/domains/plans.md): the events of communities are
-- plans, with what only an event had. 2318 moves the events here.
ALTER TABLE plans
    -- The community whose plan it is; NULL: friends. No foreign key: communities are a later domain, which says when
    -- one is gone (Plans::forget_community).
    ADD COLUMN community_id      uuid,
    -- Online, at online_url; an online plan has no place.
    ADD COLUMN online            boolean NOT NULL DEFAULT false,
    ADD COLUMN online_url        text    NOT NULL DEFAULT '',
    ADD COLUMN cover             jsonb,
    ADD COLUMN cover_asset_id    uuid,
    ADD COLUMN like_count        bigint  NOT NULL DEFAULT 0,
    -- A community's plan that was removed is emptied when its retention is over: from then on only the row is left.
    ADD COLUMN purged_at         timestamptz,
    -- The answers of accounts that were erased after a community's plan was over: they are counted, and nobody's.
    ADD COLUMN erased_going      integer NOT NULL DEFAULT 0,
    ADD COLUMN erased_waitlisted integer NOT NULL DEFAULT 0,
    ADD COLUMN erased_interested integer NOT NULL DEFAULT 0,
    ADD COLUMN erased_maybe      integer NOT NULL DEFAULT 0,
    ADD COLUMN erased_attended   integer NOT NULL DEFAULT 0;

ALTER TABLE plan_participants
    ADD COLUMN checked_in_at timestamptz,
    -- Who checked them in by hand; NULL when they did it with the code.
    ADD COLUMN checked_in_by uuid;

-- The calendar of a community: what is ahead, and what is over.
CREATE INDEX plans_community_calendar ON plans (community_id, sort_at, id)
    WHERE community_id IS NOT NULL AND removed_at IS NULL;
CREATE INDEX plans_community_over ON plans (community_id, over_at DESC, id DESC)
    WHERE community_id IS NOT NULL AND removed_at IS NULL;
CREATE INDEX plans_community_removed ON plans (removed_at)
    WHERE community_id IS NOT NULL AND removed_at IS NOT NULL AND purged_at IS NULL;
CREATE INDEX plans_cover_asset ON plans (cover_asset_id) WHERE cover_asset_id IS NOT NULL;
-- Who gave an answer, in the order they are listed.
CREATE INDEX plan_participants_answers
    ON plan_participants (plan_id, rsvp, (COALESCE(waitlisted_at, responded_at, created_at)), user_id);

-- Likes of a plan were counted by the engagement domain and not here.
DO
$$
BEGIN
    IF to_regclass('subject_stats') IS NOT NULL THEN
        UPDATE plans p SET like_count = s.like_count
        FROM subject_stats s WHERE s.subject_type = 19 AND s.subject_id = p.id AND s.like_count > 0;
    END IF;
END
$$;
