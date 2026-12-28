// The conversation the friend of space-friends.js calls `me` in (friend-call.js), opened through the
// API (Connect RPC with JSON).
const response = http.post(`${SERVER}/api/tokuly.chat.v1.ConversationService/OpenDirect`, {
  headers: { "content-type": "application/json", authorization: `Bearer ${output.friendToken}` },
  body: JSON.stringify({ userId: output.meId }),
});
if (!response.ok) throw new Error(`OpenDirect: ${response.status} ${response.body}`);
output.conversation = json(response.body).conversation.id;
