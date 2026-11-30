// What the friend sees once `me` said they are free: `me`'s status with its note, on the
// friend's own list, and the "あそぼ！" `me` sent. SERVER comes from the command line;
// FRIEND_TOKEN, ME and NOTE from the flow.
function call(method, body, token) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

const board = call(
  "tokuly.plans.v1.FreeService/ListFreeFriends",
  { page: { limit: 50 } },
  FRIEND_TOKEN,
);
const mine = (board.statuses || []).find((status) => status.user.handle === ME);
if (!mine) throw new Error(`${ME} is not free on the friend's list`);
if (mine.note !== NOTE) throw new Error(`the friend sees "${mine.note}", not "${NOTE}"`);
const answers = call(
  "tokuly.plans.v1.FreeService/ListFreeAnswers",
  { page: { limit: 50 } },
  FRIEND_TOKEN,
);
if (!(answers.answers || []).some((answer) => answer.user.handle === ME))
  throw new Error(`the friend got no あそぼ！ from ${ME}`);
