-- An author elsewhere whose own server suspended them: their posts are shown to nobody until that ends.
ALTER TABLE note_remote_authors ADD COLUMN suspended boolean NOT NULL DEFAULT false;
