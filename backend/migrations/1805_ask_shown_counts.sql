-- The numbers everyone is shown are stored: how many answers a Q&A page has, and how many responses a prompt's.

-- One row for each audience of an owner's answers; who looks is told the sum of those they are in.
CREATE TABLE ask_answer_counts (
    owner_id uuid     NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- tokuly.ask.v1.AnswerAudience
    audience smallint NOT NULL,
    answers  bigint   NOT NULL DEFAULT 0,
    PRIMARY KEY (owner_id, audience)
);

ALTER TABLE ask_prompts ADD COLUMN published_count bigint NOT NULL DEFAULT 0;

-- The sender of a signed item is suspended, as this domain has heard: such an item is not counted. (What a list shows
-- asks the account itself. Of an anonymous item nothing is kept here: its sender's account shows on nothing.)
ALTER TABLE ask_questions ADD COLUMN sender_suspended boolean NOT NULL DEFAULT false;
ALTER TABLE ask_prompt_responses ADD COLUMN sender_suspended boolean NOT NULL DEFAULT false;
