-- Who may receive what someone asks Tokuly Bot (chat.v1.AssistRecipient): a row per recipient they
-- agreed to; none until they do. Nobody was asked before this table, so nobody has a row: the bot
-- asks each account before it sends anything again.
CREATE TABLE chat_bot_agreements (
    user_id   uuid        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    -- chat.v1.AiProvider
    provider  smallint    NOT NULL,
    -- The company, or the host the text goes to.
    name      text        NOT NULL,
    -- Sent with the account's own API key.
    own_key   boolean     NOT NULL,
    -- Which wording of the question they said yes to (`BOT_AGREEMENT_WORDING`).
    wording   smallint    NOT NULL,
    agreed_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, provider, name, own_key)
);
