-- A follow request to a locked account that an age limit kept from its owner was stored as declined at the moment it
-- was made. The limit is gone: those the owner's `followsFrom` admits wait for their answer like any other. Whom that
-- setting leaves out stays declined, as does what the owner declined themselves.
UPDATE follow_requests r
SET declined_at = NULL
FROM users u
WHERE u.id = r.followee_id
  AND r.declined_at = r.created_at
  AND CASE COALESCE(u.privacy ->> 'followsFrom', 'AUDIENCE_EVERYONE')
          WHEN 'AUDIENCE_EVERYONE' THEN true
          WHEN 'AUDIENCE_FRIENDS_OF_FRIENDS' THEN EXISTS (
              SELECT 1 FROM friendships f WHERE f.user_id = r.follower_id AND f.friend_id = r.followee_id
          ) OR EXISTS (
              SELECT 1 FROM friendships x JOIN friendships y ON y.friend_id = x.friend_id
              WHERE x.user_id = r.follower_id AND y.user_id = r.followee_id
          )
          WHEN 'AUDIENCE_FRIENDS' THEN EXISTS (
              SELECT 1 FROM friendships f WHERE f.user_id = r.follower_id AND f.friend_id = r.followee_id
          )
          ELSE false
      END;
