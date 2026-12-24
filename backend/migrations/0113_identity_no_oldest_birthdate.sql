-- The earlier of two birthdates in question told who was a minor to other minors. No rule asks that any more; what
-- the limits go by (`birthdate`) and what is shown (`birthdate_shown`) stay.
ALTER TABLE users DROP COLUMN birthdate_oldest;
