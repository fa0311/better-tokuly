-- Every entry of a clip has its owner since 0735: checked without keeping anybody from writing.
ALTER TABLE note_clip_items VALIDATE CONSTRAINT note_clip_items_owner_id_not_null;
