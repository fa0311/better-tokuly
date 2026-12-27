-- A moderator took the response off the prompt's page: who asked keeps it, and cannot put it up again. A response is
-- what somebody else wrote and does not change, so putting it up again would undo the decision.
ALTER TABLE ask_prompt_responses ADD COLUMN kept_off_page boolean NOT NULL DEFAULT false;
