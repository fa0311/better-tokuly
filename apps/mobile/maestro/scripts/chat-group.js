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

function befriend(me, other) {
  const sent = call(
    "tokuly.social.v1.FriendService/SendFriendRequest",
    { userId: me.id, source: "FRIEND_SOURCE_HANDLE" },
    other.token,
  );
  call(
    "tokuly.social.v1.FriendService/RespondFriendRequest",
    { requestId: sent.request.id, accept: true },
    me.token,
  );
}

// `me` (who the app signs in as) owns a group with two friends, `aoi` and `ren`; a third
// friend, `mio`, is not in it yet.
const me = signUp("me");
const aoi = signUp("ao");
const ren = signUp("re");
const mio = signUp("mi");
befriend(me, aoi);
befriend(me, ren);
befriend(me, mio);
const group = call(
  "tokuly.chat.v1.ConversationService/CreateGroup",
  { name: "houkago", memberIds: [aoi.id, ren.id] },
  me.token,
);
output.me = me.handle;
output.ren = ren.handle;
output.renToken = ren.token;
output.mio = mio.handle;
output.group = group.conversation.id;
