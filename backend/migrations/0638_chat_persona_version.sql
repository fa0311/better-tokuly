-- Which of two copies of a persona is newer (`Persona.version`): one more with each change of its look. It starts
-- anywhere, so that it tells nobody whether the persona was ever changed, or who has been in the group for longer.
ALTER TABLE chat_personas
    ADD COLUMN version integer NOT NULL DEFAULT floor(random() * 1073741824)::integer;
