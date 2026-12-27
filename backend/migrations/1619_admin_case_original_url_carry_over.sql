-- A post of another server was published at its own address there, and a case about it has that address as the path of
-- its subject. An address outside is no page of ours: it moves to the column for it (1618). The case has no path then;
-- the page it would have today, its author's, is not in what the case kept.
UPDATE moderation_cases SET original_url = subject_path, subject_path = ''
WHERE subject_path ~ '^https?://' AND original_url = '';
