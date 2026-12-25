-- Whether a public note reaches only the ties of its locked author, as this domain has applied it and told other
-- domains. `listed` alone cannot say it: a suspended author's notes are not listed either.
ALTER TABLE notes ADD COLUMN author_locked boolean NOT NULL DEFAULT false;
UPDATE notes AS n SET author_locked = true
FROM note_authors AS a WHERE a.user_id = n.author_id AND a.locked AND n.visibility = 1;

-- Whether every public note of the author is as `locked` and `suspended` say. The job `notes.author_standing` goes
-- over the accounts where it is not, those among them whose notes two passes at once left the wrong way round.
ALTER TABLE note_authors ADD COLUMN settled boolean NOT NULL DEFAULT true;
UPDATE note_authors AS a SET settled = false
WHERE EXISTS (SELECT 1 FROM notes AS n
              WHERE n.author_id = a.user_id AND n.visibility = 1 AND n.listed = (a.locked OR a.suspended));
