-- An answer somebody gave under a wrong age is not their answer any more once a moderator corrected
-- that age: kept apart from the birthdate, because correcting it again must not bring one back.
ALTER TABLE users ADD COLUMN answers_void_before timestamptz;

COMMENT ON COLUMN users.answers_void_before IS
    'Answers and consents given before this were given while too young by a birthdate since corrected; NULL: none were. Read through Identity::answers_of.';
