-- Who the uploads that questions and answers use are shown to
-- (media_asset_holders.open, tokuly_media::assets::Shown), for those from
-- before 0401_media_screening.sql.
-- Shown to everyone once answered publicly (tokuly.ask.v1.AnswerAudience 1).
UPDATE media_asset_holders h SET open = q.answered_at IS NOT NULL AND q.answer_audience = 1, unnamed = NOT q.signed
FROM ask_questions q WHERE h.open IS NULL AND h.holder = 'ask:question:' || q.id;

UPDATE media_asset_holders h SET open = q.answer_audience = 1
FROM ask_questions q WHERE h.open IS NULL AND h.holder = 'ask:answer:' || q.id;

UPDATE media_asset_holders h SET unnamed = true
FROM ask_prompt_responses r WHERE NOT r.signed AND h.holder = 'ask:response:' || r.id;
