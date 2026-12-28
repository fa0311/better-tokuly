// What was played is not kept for another visit; then the friend throws one more, live.
function call(method, body, token) {
  const headers = { "content-type": "application/json", authorization: `Bearer ${token}` };
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

const INTERACTIONS = "tokuly.social.v1.InteractionService";
const left = call(`${INTERACTIONS}/ListPendingMapReactions`, {}, ME_TOKEN).reactions || [];
if (left.length > 0) throw new Error(`${left.length} reactions were not acknowledged`);
if (SEND === "yes")
  call(
    `${INTERACTIONS}/SendMapReaction`,
    { userIds: [ME_ID], kind: "MAP_REACTION_KIND_HEARTS", intensity: 5 },
    FRIEND_TOKEN,
  );
