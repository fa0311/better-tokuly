-- Whether a mention reaches the person it names (the reach policy,
-- tokuly_social::reach::Action::Mention): they are told, and it is among their
-- mentions. It links either way. Until now a mention that did not reach was not
-- stored, so every stored one did.
ALTER TABLE note_mentions ADD COLUMN reached boolean NOT NULL DEFAULT true;
