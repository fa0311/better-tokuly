// Arranges state through the API (Connect RPC with JSON), the way the web's browser tests
// do. SERVER comes from the command line, PASSWORD from the flow. (Maestro scripts cannot
// import each other, so each one carries these two helpers.)
function call(method, body, token) {
  const headers = { "content-type": "application/json" };
  if (token) headers.authorization = `Bearer ${token}`;
  const response = http.post(`${SERVER}/api/${method}`, { headers, body: JSON.stringify(body) });
  if (!response.ok) throw new Error(`${method}: ${response.status} ${response.body}`);
  return json(response.body);
}

function signUp(prefix) {
  const handle = `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  const response = call("tokuly.identity.v1.AuthService/SignUp", {
    email: `${handle}@e2e.tokuly.test`,
    password: PASSWORD,
    handle,
    displayName: `${prefix} ${handle.slice(-4)}`,
    birthdate: "2007-05-05",
    acceptTerms: true,
    client: { deviceId: `maestro-${handle}` },
  });
  return { handle, token: response.accessToken, id: response.me.user.id };
}

// `me` (who the app signs in as) is the host of a room that is on, with a friend in it who raised a
// hand, of one planned for tomorrow, and of one that is over with the friend having been there.
const SPACES = "tokuly.spaces.v1.SpaceService";
const me = signUp("me");
const friend = signUp("fr");
const sent = call(
  "tokuly.social.v1.FriendService/SendFriendRequest",
  { userId: me.id, source: "FRIEND_SOURCE_HANDLE" },
  friend.token,
);
call(
  "tokuly.social.v1.FriendService/RespondFriendRequest",
  { requestId: sent.request.id, accept: true },
  me.token,
);
const audience = "SPACE_AUDIENCE_FRIENDS";
const over = call(`${SPACES}/CreateSpace`, { title: "e2e over", audience }, me.token).space.id;
call(`${SPACES}/JoinSpace`, { spaceId: over }, friend.token);
call(`${SPACES}/EndSpace`, { spaceId: over }, me.token);
output.planned = call(
  `${SPACES}/ScheduleSpace`,
  {
    title: "e2e planned",
    audience,
    scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
  },
  me.token,
).space.id;
output.over = over;
output.me = me.handle;
output.meToken = me.token;
output.friend = friend.handle;
output.friendToken = friend.token;
