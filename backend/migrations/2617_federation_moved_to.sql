-- Where an account elsewhere says it moved to (`movedTo` in its actor document, FEP-7628): the actor of the new
-- account. NULL while it did not move, and beside a `moved_at` when it names no address that may be asked (one of this
-- server's, say) or its document was last read before this column was here.
ALTER TABLE federation_remote_actors ADD COLUMN moved_to text;
-- The other accounts its own document says it is (`alsoKnownAs`): an account that moved leads to the new one only while
-- that one names it here.
ALTER TABLE federation_remote_actors ADD COLUMN also_known_as text[] NOT NULL DEFAULT '{}';
