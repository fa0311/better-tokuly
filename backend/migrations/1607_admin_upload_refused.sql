-- An upload that chosen people see, and that its owner tried to show to
-- everyone: that is refused until the case is decided, and nothing is withheld
-- from those who see it (crates/media/src/gate.rs). Its owner was told so and
-- is told the outcome.
ALTER TABLE moderation_cases ADD COLUMN upload_refused boolean NOT NULL DEFAULT false;
