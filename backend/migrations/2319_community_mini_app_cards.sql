-- A mini app's card a thread or a reply has in place of a body (`common.v1.MiniAppCard`); `body` has its words and the
-- link too, as a chat message's text does (0652).
ALTER TABLE community_threads ADD COLUMN mini_app_card jsonb;
ALTER TABLE community_replies ADD COLUMN mini_app_card jsonb;
