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

const CONVERSATIONS = "tokuly.chat.v1.ConversationService";

/** A friend of `me`; the list names them `fr <last four of the handle>`. */
function friendOf(me) {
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
  return friend;
}

// `me` (who the app signs in as) with three friends: two for a secret group I make, one who comes later.
const me = signUp("me");
if (!call(`${CONVERSATIONS}/GetCapabilities`, {}, me.token).capabilities.secretTalkEnabled)
  throw new Error("This server has secret talks off: start it with TOKULY_CHAT_E2EE_ENABLED=true.");
output.me = me.handle;
output.first = friendOf(me).handle;
output.second = friendOf(me).handle;
output.later = friendOf(me).handle;
