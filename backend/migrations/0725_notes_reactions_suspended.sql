-- Whether who liked or boosted a note is suspended, as this domain has applied it: nobody is shown them among those who
-- did then, and the note's number leaves them out. Kept with the other copies of a suspension (`authors::sync_author`).
ALTER TABLE note_likes ADD COLUMN suspended boolean NOT NULL DEFAULT false;
ALTER TABLE note_renotes ADD COLUMN suspended boolean NOT NULL DEFAULT false;
