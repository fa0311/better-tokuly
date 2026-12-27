-- Reads the table without keeping anybody from writing to it.
ALTER TABLE chat_bot_replies VALIDATE CONSTRAINT chat_bot_replies_question;
