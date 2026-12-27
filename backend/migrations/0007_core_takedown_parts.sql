-- What cannot stand without the content a moderator took down (the answer to a question) goes and comes back with it
-- (crates/core/src/takedown.rs). It is a takedown of its own in here, a part of the one that was decided: its rows and
-- its uploads have its ID, so what else took the same content down can hand it over, or be handed it.
ALTER TABLE content_takedowns
    -- The takedown it went with; NULL for the one somebody decided, whose `action_id` is moderation_actions.id.
    ADD COLUMN part_of uuid REFERENCES content_takedowns (action_id) ON DELETE CASCADE,
    -- Which of the things that one row holds one after another (the answers to a question) this one took.
    ADD COLUMN version text;

CREATE INDEX content_takedowns_part ON content_takedowns (part_of) WHERE part_of IS NOT NULL;
