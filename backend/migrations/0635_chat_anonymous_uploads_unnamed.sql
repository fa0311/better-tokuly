-- The uploads anonymous groups showed before a case about one stopped naming their owner (#2630): messages and pictures
-- of such groups hold theirs `unnamed` from now on (media_asset_holders.unnamed, tokuly_media::assets::Shown).
UPDATE media_asset_holders h SET unnamed = true
FROM chat_message_assets a JOIN chat_conversations c ON c.id = a.conversation_id
WHERE c.kind = 4 AND h.asset_id = a.asset_id AND h.holder = 'chat:message:' || a.message_id AND NOT h.unnamed;

UPDATE media_asset_holders h SET unnamed = true
FROM chat_conversations c
WHERE c.kind = 4 AND h.asset_id = c.icon_asset_id AND h.holder = 'chat:icon:' || c.id AND NOT h.unnamed;
