-- An application was published at `/apps/<id>`, a page that never existed. What a person reports is a mini app
-- (only its pages offer the report), and that has a page: `/miniapps/<id>`.
-- Here: what a report kept of where its subject was.
UPDATE reports
SET subject_path = '/miniapps/' || substr(subject_path, 7)
WHERE subject_path ~ '^/apps/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$';
