-- no-transaction
-- Names are found by `users_plain_display_name_trgm`; nothing compares them as written any more.
DROP INDEX CONCURRENTLY IF EXISTS users_display_name_trgm;
