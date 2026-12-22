-- A default for everyone the server stored by the age group (an account that
-- is a minor on the day its birthdate is known starts with friends seeing
-- nothing, FROZEN without a position), not a rule the person chose. Choosing
-- any default for everyone replaces it. Existing rules were all chosen.
ALTER TABLE geo_ghost_rules ADD COLUMN by_default boolean NOT NULL DEFAULT false;
