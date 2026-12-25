// The owner reads what was written with the request and lets them in; the other member says hello.
// (Maestro scripts cannot import each other: the helper is anonymous-group.js's.)
function call(method, body, token) {
  const response = http.post(`${SERVER}/api/${method}`, {
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

const INVITES = "tokuly.chat.v1.GroupInviteService";
const conversationId = output.groupId;
const waiting = call(`${INVITES}/ListGroupJoinRequests`, { conversationId }, output.ownerToken);
const request = waiting.requests[0];
if (request.message !== "from class one") throw new Error(`the owner reads: ${request.message}`);
if (JSON.stringify(waiting).includes(output.me)) throw new Error("the owner is told the handle");
call(
  `${INVITES}/RespondToGroupJoinRequest`,
  { conversationId, userId: request.user.personaId, approve: true },
  output.ownerToken,
);
call(
  "tokuly.chat.v1.MessageService/SendMessage",
  { conversationId, clientId: `maestro-${Date.now()}`, text: "Hello everyone" },
  output.memberToken,
);
