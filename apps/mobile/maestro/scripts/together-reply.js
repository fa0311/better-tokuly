// The stranger answers in the thread `me` follows (both of together-world.js).
const response = http.post(`${SERVER}/api/tokuly.community.v1.CommunityBoardService/CreateReply`, {
  headers: {
    "content-type": "application/json",
    authorization: `Bearer ${output.hostToken}`,
  },
  body: JSON.stringify({ threadId: output.threadId, body: "Fried noodles!" }),
});
if (!response.ok) throw new Error(`CreateReply: ${response.status} ${response.body}`);
