-- A mention tells whoever it names, whoever wrote it: nothing decides that per mention any more.
ALTER TABLE note_mentions DROP COLUMN reached;
