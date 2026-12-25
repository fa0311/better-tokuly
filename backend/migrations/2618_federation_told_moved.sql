-- Where the followed account moved to when its follower here was told that the follow could not go along (the actor of
-- the new account): a move that is sent or worked through again tells nobody twice. NULL: not told of any.
ALTER TABLE federation_following ADD COLUMN told_moved_to text;
