-- The row says which key a server has. Where the server is reached is where the account is known there
-- (`federation_known_to`), often at more than one address. No release had this column.
ALTER TABLE federation_key_handovers DROP COLUMN inbox;
