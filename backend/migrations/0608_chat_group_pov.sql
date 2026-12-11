-- POV requests in groups. A group request asks every other member: its row
-- names the requester as `target_id` too (nobody asks themselves otherwise),
-- and each member's answer is a row of its own under it (`parent_id`), in
-- state 2 (answered), carrying the answer's lifetime like a direct request.
ALTER TABLE chat_pov_requests
    ADD COLUMN parent_id uuid REFERENCES chat_pov_requests (id) ON DELETE CASCADE;
