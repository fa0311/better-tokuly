-- no-transaction
-- An inbox leaves out what is kept from its owner by what it was made from (a short from a clip): each read asks which
-- entries are about such content.
CREATE INDEX CONCURRENTLY IF NOT EXISTS notifications_subject_type ON notifications (user_id, subject_type, subject_id) WHERE subject_id IS NOT NULL;
