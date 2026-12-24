-- An account elsewhere is `@name@host` with the host's one spelling, without the
-- root's trailing dot (2613 does the same for the federation domain's tables).
UPDATE note_remote_authors SET address = regexp_replace(address, '\.(:\d+)?$', '\1')
WHERE address ~ '\.(:\d+)?$';
