// The server has each of WORDS (after a comma), and each picture sent before, once: as the friend of the
// ordinary talk (`secret-talk.js`) is shown them.
const response = http.post(`${SERVER}/api/tokuly.chat.v1.MessageService/ListMessages`, {
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${output.friendToken}`,
  },
  body: JSON.stringify({ conversationId: output.direct }),
});
if (!response.ok) throw new Error(`ListMessages: ${response.status} ${response.body}`);
const { messages } = json(response.body);
for (const words of WORDS.split(",")) {
  const found = messages.filter(({ text }) => text === words).length;
  if (found !== 1) throw new Error(`"${words}" is there ${found} times`);
}
const pictures = messages.filter(({ attachments }) => (attachments || []).length > 0).length;
if (pictures !== 1) throw new Error(`${pictures} messages have a picture`);
