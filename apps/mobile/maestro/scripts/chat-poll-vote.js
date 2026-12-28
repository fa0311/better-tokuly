// `ren` votes for the second choice of the newest poll in the group of `chat-group.js`.
function call(method, body, token) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

const { messages } = call(
  "tokuly.chat.v1.MessageService/ListMessages",
  { conversationId: output.group, limit: 20 },
  output.renToken,
);
const asked = messages.filter((message) => message.poll);
call(
  "tokuly.chat.v1.MessageService/VotePoll",
  { messageId: asked[0].id, choices: [1] },
  output.renToken,
);
