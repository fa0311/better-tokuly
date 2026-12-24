-- A notification that says where somebody was (a check-in's) is shown in full
-- only while its recipient may have that `Where` (`tokuly_core::wheres`);
-- otherwise these take the place of its title and path. (The entries stored so
-- far get them in 1309, once the check-ins have their visits.)
ALTER TABLE notifications
    ADD COLUMN where_id         uuid,
    ADD COLUMN without_where_ja text,
    ADD COLUMN without_where_en text,
    ADD COLUMN without_where_path text;

COMMENT ON COLUMN notifications.without_where_ja IS
    'The title for a recipient who may not have `where_id`; NULL when the text says nobody''s position.';
