-- Whether the author's account is suspended, as this domain has applied it: their public notes are not `listed`
-- then, like those of a locked account. The job `notes.author_standing` finds the accounts suspended before this.
ALTER TABLE note_authors ADD COLUMN suspended boolean NOT NULL DEFAULT false;
